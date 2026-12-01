/*
  Configuração da landing page — Erick Magalhães Advocacia
  Tudo que depende de confirmação do escritório fica aqui.
  Campos vazios ("") simplesmente não aparecem na página.
*/
window.SITE = {
  whatsapp: "5521997292973",
  // Supabase "ADS BR CLIENTES" — tabelas multi-LP lp_visits / lp_leads (coluna "site")
  site: "erick-magalhaes",
  supabaseUrl: "https://qxhnjzyhtllmtdrcyygi.supabase.co",
  // Chave pública (anon). Só permite INSERIR visitas e leads; a leitura exige login (RLS).
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF4aG5qenlodGxsbXRkcmN5eWdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIyMzczNjgsImV4cCI6MjA5NzgxMzM2OH0.DWf4I_x9F--H7ZZHUt_n4V3B__Nlsf1jNZdUV0vNBLU",
  redirectPath: "/redirect",

  // Dados institucionais — preencher somente após confirmação do escritório
  advogado: {
    nomeCompleto: "",     // ex.: nome profissional completo
    oab: "",              // ex.: "OAB/RJ 000.000"
    formacao: "",
    especializacoes: "",
    informacoes: "",
    endereco: "",
    email: ""
  },

  // Rastreamento — deixar vazio enquanto não houver ID.
  // Se o GTM for usado, configure Pixel e GA4 DENTRO do GTM e deixe os dois abaixo vazios
  // (evita evento duplicado).
  tracking: {
    gtmId: "",            // ex.: "GTM-XXXXXXX"
    metaPixelId: "",      // ex.: "1234567890"
    ga4Id: "",            // ex.: "G-XXXXXXXXXX"
    googleAdsId: "",      // ex.: "AW-XXXXXXXXX" (futuro)
    googleAdsLeadLabel: ""
  }
};
