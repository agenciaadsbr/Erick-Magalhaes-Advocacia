/* Interações, efeitos e formulários de lead */
(function () {
  var SITE = window.SITE || {};
  var EM = window.EM || { track: function () {}, attribution: function () { return {}; }, write: function () {} };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;

  EM.track("lp_view", {}, { once: true });

  /* Supabase: grava em lp_visits / lp_leads com a chave pública (somente inserção) */
  function sbInsert(table, row, signal) {
    return fetch(SITE.supabaseUrl + "/rest/v1/" + table, {
      method: "POST",
      headers: { apikey: SITE.supabaseAnonKey, Authorization: "Bearer " + SITE.supabaseAnonKey, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row), signal: signal, keepalive: true
    });
  }
  function origem() {
    var a = EM.attribution();
    var parts = [a.utm_source, a.utm_medium, a.utm_campaign].filter(Boolean);
    if (parts.length) return parts.join(" / ").slice(0, 200);
    if (a.fbclid) return "meta";
    if (a.gclid) return "google";
    var ref = (a.referrer || "").replace(/^https?:\/\//, "").split("/")[0];
    return ref && ref !== location.host ? ref.slice(0, 200) : "direto";
  }
  // Uma visita por carregamento de página
  try { sbInsert("lp_visits", { site: SITE.site, referrer: (document.referrer || "").slice(0, 500) || null, path: location.pathname }).catch(function () {}); } catch (e) {}
  var ano = $("#ano"); if (ano) ano.textContent = new Date().getFullYear();

  /* Dados institucionais confirmados (config.js) */
  var adv = SITE.advogado || {};
  var fatos = $("#fatos");
  if (fatos) {
    var algum = false;
    $$("[data-fato]", fatos).forEach(function (row) {
      var v = adv[row.getAttribute("data-fato")];
      if (v) { $("dd", row).textContent = v; row.hidden = false; algum = true; }
    });
    fatos.hidden = !algum;
  }
  [["#rodape-oab", adv.oab], ["#rodape-endereco", adv.endereco], ["#rodape-email", adv.email]].forEach(function (p) {
    var el = $(p[0]); if (el && p[1]) { el.textContent = p[1]; el.hidden = false; }
  });

  /* Revelação ao rolar */
  var revealEls = $$("[data-reveal], .skyline");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else { revealEls.forEach(function (el) { el.classList.add("is-in"); }); }

  /* Rolagem: cabeçalho, barra de progresso, parallax, trilho das etapas */
  var header = $("#header"), progress = $("#progress"), steps = $("#steps");
  var pxEls = $$("[data-parallax]"), pxImgs = $$("[data-parallax-img]");
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.pageYOffset, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    if (header) header.classList.toggle("is-solid", y > 24);
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
    if (!reduce) {
      pxEls.forEach(function (el) { if (y < vh * 1.3) el.style.transform = "translate3d(0," + (y * parseFloat(el.getAttribute("data-parallax"))).toFixed(1) + "px,0)"; });
      pxImgs.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var t = (r.top + r.height / 2 - vh / 2) * -parseFloat(el.getAttribute("data-parallax-img"));
        el.style.transform = "translate3d(0," + t.toFixed(1) + "px,0)";
      });
    }
    if (steps) {
      var r = steps.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (vh * 0.78 - r.top) / (r.height + vh * 0.2)));
      steps.style.setProperty("--p", p.toFixed(3));
      $$(".step", steps).forEach(function (s, i, all) { s.classList.toggle("is-on", p >= (i / all.length) + 0.06); });
    }
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* Brilho que segue o cursor e leve inclinação 3D nos cartões */
  if (fine && !reduce) {
    $$(".tile, [data-spot]").forEach(function (el) {
      var tilt = el.classList.contains("tile");
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty("--mx", x + "px"); el.style.setProperty("--my", y + "px");
        if (tilt) {
          el.style.setProperty("--ry", ((x / r.width - 0.5) * 5).toFixed(2) + "deg");
          el.style.setProperty("--rx", ((0.5 - y / r.height) * 5).toFixed(2) + "deg");
        }
      });
      el.addEventListener("pointerleave", function () { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
    });
  }

  /* Celular ilustrado sincronizado com os temas bancários */
  var phone = $("#phone"), topics = $$("#topics .topic");
  if (phone && topics.length) {
    var idx = 0, timer = null, paused = false;
    var setTopic = function (i) {
      idx = i;
      topics.forEach(function (t, k) { t.classList.toggle("is-active", k === i); t.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      phone.setAttribute("data-state", topics[i].getAttribute("data-state"));
    };
    var start = function () { if (reduce || timer) return; timer = setInterval(function () { if (!paused) setTopic((idx + 1) % topics.length); }, 4200); };
    topics.forEach(function (t, i) {
      t.addEventListener("click", function () { setTopic(i); paused = true; });
      t.addEventListener("mouseenter", function () { if (fine) { setTopic(i); paused = true; } });
      t.addEventListener("mouseleave", function () { paused = false; });
      t.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setTopic(i); paused = true; } });
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { if (en[0].isIntersecting) start(); else { clearInterval(timer); timer = null; } }, { threshold: 0.2 }).observe(phone);
    }
  }

  /* FAQ com abertura suave */
  $$(".faq__item").forEach(function (d) {
    var sum = $("summary", d), body = $(".faq__body", d);
    if (!sum || !body || reduce || !body.animate) return;
    sum.addEventListener("click", function (e) {
      e.preventDefault();
      if (d.open) {
        var a = body.animate({ height: [body.offsetHeight + "px", "0px"], opacity: [1, 0] }, { duration: 260, easing: "ease" });
        a.onfinish = function () { d.open = false; };
      } else {
        $$(".faq__item[open]").forEach(function (o) { if (o !== d) o.open = false; });
        d.open = true;
        body.animate({ height: ["0px", body.offsetHeight + "px"], opacity: [0, 1] }, { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" });
      }
    });
  });

  /* ---------- Formulários ---------- */
  var SERVICOS = {
    "golpe-pix": { nome: "Golpe do Pix ou fraude bancária", frase: "um golpe do Pix ou fraude bancária" },
    "conta-bloqueada": { nome: "Conta bancária bloqueada", frase: "uma conta bancária bloqueada" },
    "dinheiro-retido": { nome: "Dinheiro retido pelo banco", frase: "valores retidos pelo banco" },
    "financiamento-veiculo": { nome: "Revisão de financiamento de veículo", frase: "a revisão de um financiamento de veículo" },
    "financiamento-imobiliario": { nome: "Revisão de financiamento imobiliário", frase: "a revisão de um financiamento imobiliário" },
    "contrato-compra-venda": { nome: "Análise de contrato imobiliário", frase: "a análise de um contrato imobiliário" },
    "nao-informado": { nome: "Não informado", frase: "o meu caso" }
  };
  var servicoAtual = "nao-informado";
  var forms = $$(".lead-form");
  var started = false, sending = false;

  function setServico(slug) {
    servicoAtual = SERVICOS[slug] ? slug : "nao-informado";
    forms.forEach(function (f) {
      var chip = $("[data-subject]", f);
      if (!chip) return;
      chip.hidden = servicoAtual === "nao-informado";
      $("span", chip).textContent = "Assunto: " + SERVICOS[servicoAtual].nome;
    });
  }
  function digits(v) { return (v || "").replace(/\D/g, ""); }
  function phoneDigits(v) { var d = digits(v); if (d.length > 11 && d.indexOf("55") === 0) d = d.slice(2); return d; }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); });
  }
  function waLink(nome) {
    var msg = (nome ? "Olá, sou " + nome + ". " : "Olá. ") + "Preenchi o formulário pelo site e gostaria de conversar sobre " + SERVICOS[servicoAtual].frase + ".";
    return "https://wa.me/" + SITE.whatsapp + "?text=" + encodeURIComponent(msg);
  }

  forms.forEach(function (form) {
    var nomeEl = $('input[name="nome"]', form), waEl = $('input[name="whatsapp"]', form);
    var btn = $('button[type="submit"]', form), alertBox = $(".form__alert", form);
    var chipBtn = $("[data-subject] button", form);
    if (chipBtn) chipBtn.addEventListener("click", function () { setServico("nao-informado"); });

    form.addEventListener("input", function (e) {
      if (!started) { started = true; EM.track("form_start", { formulario: form.id }, { once: true }); }
      var f = e.target.closest(".field"); if (f) f.classList.remove("is-invalid");
    });
    waEl.addEventListener("input", function () {
      var d = phoneDigits(waEl.value).slice(0, 11), out = d;
      if (d.length > 2) out = "(" + d.slice(0, 2) + ") " + d.slice(2);
      if (d.length > 6) out = "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4);
      waEl.value = out;
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (sending) return;
      var nome = nomeEl.value.trim().replace(/\s+/g, " "), d = phoneDigits(waEl.value);
      var okNome = nome.length >= 5 && nome.indexOf(" ") > 0;
      var okFone = d.length >= 10 && d.length <= 11 && !/^0/.test(d);
      nomeEl.closest(".field").classList.toggle("is-invalid", !okNome);
      waEl.closest(".field").classList.toggle("is-invalid", !okFone);
      if (!okNome) { nomeEl.focus(); return; }
      if (!okFone) { waEl.focus(); return; }

      var eventId = uuid(), s = SERVICOS[servicoAtual];
      if ($('input[name="site"]', form).value) return; // honeypot: robôs não são gravados
      var row = { site: SITE.site, nome: nome, whatsapp: "55" + d, origem: origem(), servico: servicoAtual === "nao-informado" ? null : s.nome };
      sending = true; btn.disabled = true; $("span", btn).textContent = "Enviando…"; alertBox.hidden = true;
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);

      sbInsert("lp_leads", row, ctrl ? ctrl.signal : undefined)
        .then(function (r) { if (!r.ok) throw new Error("status " + r.status); return { ok: true }; })
        .then(function (j) {
          if (!j || !j.ok) throw new Error("resposta inválida");
          // Lead gravado: só agora segue para /redirect, onde a conversão é registrada.
          EM.write("em_lead", { event_id: eventId, nome: nome, servico: s.nome, servico_slug: servicoAtual, frase: s.frase, ts: Date.now() });
          location.assign(SITE.redirectPath + location.search);
        })
        .catch(function () {
          sending = false; btn.disabled = false; $("span", btn).textContent = "Enviar meus dados";
          alertBox.hidden = false; alertBox.innerHTML = "";
          alertBox.appendChild(document.createTextNode("Não foi possível registrar seus dados agora. Verifique sua conexão e envie novamente. Se o problema continuar, "));
          var a = document.createElement("a"); a.href = waLink(nome); a.target = "_blank"; a.rel = "noopener"; a.textContent = "fale direto com o escritório pelo WhatsApp";
          alertBox.appendChild(a); alertBox.appendChild(document.createTextNode("."));
        })
        .then(function () { clearTimeout(timer); });
    });
  });

  /* CTAs: todos levam ao formulário; os de cada situação já definem o assunto */
  document.addEventListener("click", function (e) {
    var cta = e.target.closest("[data-cta]");
    if (!cta) return;
    EM.track("cta_click", { cta_local: cta.getAttribute("data-cta") });
    var slug = cta.getAttribute("data-servico");
    if (slug) setServico(slug);
    if (slug || cta.getAttribute("href") === "#formulario") {
      e.preventDefault();
      var card = $("#form-final-card");
      var top = card.getBoundingClientRect().top + window.pageYOffset - 110;
      window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
      setTimeout(function () { var i = $('#form-final input[name="nome"]'); if (i && fine) i.focus({ preventScroll: true }); }, 700);
    }
  });

  /* Botão flutuante: aparece depois do hero e some quando o formulário final está na tela */
  var float = $("#float"), hero = $("#topo"), contact = $("#formulario");
  if (float && "IntersectionObserver" in window) {
    var heroOn = true, formOn = false;
    var upd = function () { float.classList.toggle("is-on", !heroOn && !formOn); };
    new IntersectionObserver(function (en) { heroOn = en[0].isIntersecting; upd(); }, { threshold: 0.1 }).observe(hero);
    new IntersectionObserver(function (en) { formOn = en[0].isIntersecting; upd(); }, { threshold: 0.05 }).observe(contact);
  }
})();
