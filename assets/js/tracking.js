/*
  Rastreamento e atribuição.
  - Guarda UTMs e identificadores de clique na primeira visita da sessão.
  - Publica todos os eventos em window.dataLayer (GTM) e, se configurado direto,
    em Meta Pixel / GA4 / Google Ads.
  - Eventos: lp_view, cta_click, form_start, form_step, lead_submit_success, whatsapp_redirect.
  - Conversão (Lead / generate_lead) só é disparada por lead_submit_success,
    que só acontece em /redirect depois da gravação confirmada do lead.
*/
(function () {
  var cfg = (window.SITE && window.SITE.tracking) || {};
  var ATTR_KEY = "em_attr";
  var ATTR_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id", "fbclid", "gclid", "gbraid", "wbraid"];

  function store(kind) {
    try { return window[kind]; } catch (e) { return null; }
  }
  function read(key) {
    var s = store("sessionStorage"), l = store("localStorage");
    try { return JSON.parse((s && s.getItem(key)) || (l && l.getItem(key)) || "null"); } catch (e) { return null; }
  }
  function write(key, value) {
    var json = JSON.stringify(value);
    try { store("sessionStorage").setItem(key, json); } catch (e) {}
    try { store("localStorage").setItem(key, json); } catch (e) {}
  }
  function cookie(name) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : "";
  }

  // Atribuição: parâmetros novos na URL substituem os guardados.
  var qs = new URLSearchParams(location.search);
  var fromUrl = {};
  ATTR_PARAMS.forEach(function (p) { if (qs.get(p)) fromUrl[p] = qs.get(p).slice(0, 300); });
  var attr = read(ATTR_KEY) || {};
  if (Object.keys(fromUrl).length) {
    attr = fromUrl;
    attr.landing_url = location.href.slice(0, 600);
    attr.referrer = (document.referrer || "").slice(0, 600);
    write(ATTR_KEY, attr);
  } else if (!attr.landing_url) {
    attr.landing_url = location.href.slice(0, 600);
    attr.referrer = (document.referrer || "").slice(0, 600);
    write(ATTR_KEY, attr);
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  // GTM
  if (cfg.gtmId) {
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    var g = document.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(cfg.gtmId);
    document.head.appendChild(g);
  }

  // GA4 / Google Ads direto (somente sem GTM)
  var gtagId = cfg.ga4Id || cfg.googleAdsId;
  if (!cfg.gtmId && gtagId) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gtagId);
    document.head.appendChild(s);
    gtag("js", new Date());
    if (cfg.ga4Id) gtag("config", cfg.ga4Id);
    if (cfg.googleAdsId) gtag("config", cfg.googleAdsId);
  }

  // Meta Pixel direto (somente sem GTM)
  var pixelOn = !cfg.gtmId && !!cfg.metaPixelId;
  if (pixelOn) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", cfg.metaPixelId);
    window.fbq("track", "PageView");
  }

  var fired = {};
  function track(name, params, opts) {
    params = params || {};
    opts = opts || {};
    if (opts.once) {
      var k = name + ":" + (opts.once === true ? "" : opts.once);
      if (fired[k]) return;
      fired[k] = true;
    }
    var payload = { event: name };
    Object.keys(params).forEach(function (p) { payload[p] = params[p]; });
    window.dataLayer.push(payload);

    if (pixelOn && window.fbq) {
      if (name === "lead_submit_success") {
        window.fbq("track", "Lead", { content_name: params.servico || "" }, params.event_id ? { eventID: params.event_id } : undefined);
      } else if (name === "whatsapp_redirect") {
        window.fbq("track", "Contact", { content_name: params.servico || "" });
      } else if (name !== "lp_view") {
        window.fbq("trackCustom", name, params);
      }
    }
    if (!cfg.gtmId && gtagId) {
      if (name === "lead_submit_success") {
        gtag("event", "generate_lead", { servico: params.servico || "" });
        if (cfg.googleAdsId && cfg.googleAdsLeadLabel) {
          gtag("event", "conversion", { send_to: cfg.googleAdsId + "/" + cfg.googleAdsLeadLabel });
        }
      } else if (name !== "lp_view") {
        gtag("event", name, params);
      }
    }
  }

  window.EM = {
    track: track,
    attribution: function () {
      var a = read(ATTR_KEY) || attr;
      var out = {};
      Object.keys(a).forEach(function (k) { out[k] = a[k]; });
      out.fbp = cookie("_fbp");
      out.fbc = cookie("_fbc") || (a.fbclid ? "fb.1." + Date.now() + "." + a.fbclid : "");
      return out;
    },
    read: read,
    write: write
  };
})();
