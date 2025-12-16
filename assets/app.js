const $ = (q) => document.querySelector(q);
const $$ = (q) => Array.from(document.querySelectorAll(q));

function buildWaLink(numberE164, text){
  const digits = (numberE164 || "").replace(/[^\d]/g,'');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text || "")}`;
}

function formatEuro(v){
  if (v === null || v === undefined) return "Sur devis";
  try { return new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(v); }
  catch { return `${v}€`; }
}

function stars(n){
  const full = "★★★★★".slice(0, Math.max(0, Math.min(5, n||0)));
  return full.padEnd(5, "☆");
}

function initCarousel(images){
  const track = $("#carouselTrack");
  const dots = $("#carouselDots");
  track.innerHTML = "";
  dots.innerHTML = "";

  images.forEach((im, idx) => {
    const s = document.createElement("div");
    s.className = "slide";
    s.innerHTML = `<img src="${im.src}" alt="${im.alt || `Photo ${idx+1}`}" loading="${idx===0?'eager':'lazy'}">`;
    track.appendChild(s);

    const d = document.createElement("div");
    d.className = "dot" + (idx===0 ? " active" : "");
    d.addEventListener("click", () => go(idx));
    dots.appendChild(d);
  });

  let current = 0;
  let timer = null;
  const total = images.length;

  function setActive(i){
    current = (i + total) % total;
    track.style.transform = `translateX(${-current*100}%)`;
    $$("#carouselDots .dot").forEach((el, k) => el.classList.toggle("active", k===current));
  }

  function go(i){ setActive(i); restart(); }
  function next(){ setActive(current+1); restart(); }
  function prev(){ setActive(current-1); restart(); }

  $("#nextBtn").addEventListener("click", next);
  $("#prevBtn").addEventListener("click", prev);

  // Touch swipe
  let startX = null;
  const frame = $("#carouselFrame");
  frame.addEventListener("touchstart", (e)=>{ startX = e.touches[0].clientX; }, {passive:true});
  frame.addEventListener("touchend", (e)=>{
    if(startX===null) return;
    const endX = (e.changedTouches[0]||{}).clientX;
    const dx = endX - startX;
    if (Math.abs(dx) > 40) (dx < 0 ? next() : prev());
    startX = null;
  }, {passive:true});

  function restart(){
    if(timer) clearInterval(timer);
    timer = setInterval(()=> setActive(current+1), 4500);
  }
  restart();
}

function getConfig(){
  return (window.SITE_CONFIG) ? window.SITE_CONFIG : null;
}

async function init(){
  const cfg = getConfig() || await fetch("./config.json", {cache:"no-store"}).then(r=>r.json());

  // Brand
  $$("[data-brand]").forEach(el => el.textContent = cfg.brand_name);
  $$("[data-tagline]").forEach(el => el.textContent = cfg.tagline);

  // Badges
  const b = $("#heroBadges");
  b.innerHTML = `
    <div class="badge">Déplacement gratuit ${cfg.service_area.free_radius_km} km</div>
    <div class="badge">+${cfg.service_area.extra_fee_eur}€ / ${cfg.service_area.extra_step_km} km au-delà</div>
    <div class="badge">Réservation WhatsApp</div>
  `;

  // WhatsApp general
  const waGeneral = buildWaLink(cfg.whatsapp_number_e164, cfg.whatsapp_prefill_template.replace("{service}", "une prestation"));
  $$("[data-wa]").forEach(a => a.href = waGeneral);

  // Carousel
  $("#carouselTitle").textContent = cfg.carousel.title || "Réalisations";
  initCarousel(cfg.carousel.images || []);

  // Services
  const grid = $("#servicesGrid");
  grid.innerHTML = "";
  (cfg.services || []).forEach(svc => {
    const isQuote = !!svc.is_quote || svc.price_eur === null || svc.price_eur === undefined;
    const waText = cfg.whatsapp_prefill_template.replace("{service}", svc.name);
    const waLink = buildWaLink(cfg.whatsapp_number_e164, waText);

    const primaryLink = isQuote ? waLink : (svc.payment_link || "#");
    const primaryTarget = isQuote ? "_blank" : "_self";

    const card = document.createElement("div");
    card.className = "card service";
    card.innerHTML = `
      <div class="name">${svc.name}</div>
      <div class="meta">Durée ~ ${svc.duration_min} min</div>
      <div class="price">${formatEuro(svc.price_eur)}</div>
      <div class="row">
        <a class="btn primary" href="${primaryLink}" target="${primaryTarget}" rel="noopener">Réserver & payer</a>
        <a class="btn ghost" href="${waLink}" target="_blank" rel="noopener">Réserver WhatsApp</a>
      </div>
      <div class="small" style="margin-top:10px;">
        ${isQuote ? "Devis rapide sur WhatsApp." : "Paiement Stripe à ajouter (si le lien est #, ça ne paiera pas)."}
      </div>
    `;
    grid.appendChild(card);
  });

  // Map
  $("#mapFrame").src = cfg.service_area.map_embed_url;

  // Reviews
  const rg = $("#reviewsGrid");
  rg.innerHTML = "";
  (cfg.reviews || []).forEach(r => {
    const c = document.createElement("div");
    c.className = "card review";
    c.innerHTML = `
      <div class="stars">${stars(r.rating)}</div>
      <div style="font-weight:800; margin-bottom:6px;">${r.name}</div>
      <div class="small" style="font-size:13px; color: rgba(245,245,247,.78)">${r.text}</div>
    `;
    rg.appendChild(c);
  });

  $("#year").textContent = new Date().getFullYear();
}

document.addEventListener("DOMContentLoaded", init);