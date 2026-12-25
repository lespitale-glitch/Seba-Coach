/* ===================================================
   main.js — Interactividad y Carga Dinámica Seguro
   Sebastián Zamperoni — SZ Tria Team
=================================================== */

// 1. Importaciones obligatorias desde el módulo seguro de datos
import { elementosATraducir } from './data.js';

/* ================================================
   INTRO SPLASH — se ejecuta antes de DOMContentLoaded
================================================ */
(function () {
  // La intro se muestra una sola vez por visita (pestaña). Si ya se vio, se saltea.
  let yaVista = false;
  try { yaVista = sessionStorage.getItem('sz-intro-vista') === '1'; } catch (e) {}
  if (yaVista) {
    console.log('[intro] Ya vista en esta visita, se saltea');
    document.addEventListener('DOMContentLoaded', () => document.body.classList.add('intro-done'));
    return;
  }
  try { sessionStorage.setItem('sz-intro-vista', '1'); } catch (e) {}
  const splash = document.createElement('div');
  splash.id = 'sz-intro';
  splash.innerHTML = `
    <div class="sz-intro__logo">
      <img class="sz-intro__svg" src="/img/sz-mark.webp" width="200" height="200" alt="SZ Tria Team" decoding="sync" />
      <div class="sz-intro__iconos" aria-hidden="true">
        <img class="sz-intro__icono sz-intro__icono--natacion" src="/img/icono-natacion.webp" width="300" height="234" alt="" decoding="sync" />
        <img class="sz-intro__icono sz-intro__icono--ciclismo" src="/img/icono-ciclismo.webp" width="300" height="276" alt="" decoding="sync" />
        <img class="sz-intro__icono sz-intro__icono--running" src="/img/icono-running.webp" width="248" height="300" alt="" decoding="sync" />
      </div>
      <img class="sz-intro__texto" src="/img/sz-texto-3l.webp" width="520" height="227" alt="Sebas Zampe Tria Team" decoding="sync" />
    </div>
    <div class="sz-intro__wipe"></div>
  `;
  document.documentElement.appendChild(splash);
})();

// === ANALYTICS ===
// Manda un evento a Google Analytics si está cargado (si un bloqueador lo frena, no pasa nada).
function medir(evento, datos = {}) {
  console.log('[analytics]', evento, datos);
  if (typeof window.gtag === 'function') window.gtag('event', evento, datos);
}

// === IDIOMA ===
// Siempre arranca en español (el HTML está en español y Google lo indexa así).
// El inglés se activa solo con el botón ES/EN.
// Antes se detectaba el idioma del navegador: Googlebot (en inglés) veía
// la página mezclada (hero en español, planes/testimonios/galería en inglés).
let idiomaActual = "ES";
console.log("[i18n] Idioma inicial:", idiomaActual);

document.addEventListener('DOMContentLoaded', () => {
  // Ajustamos el atributo lang del HTML para SEO de entrada
  document.documentElement.setAttribute('lang', idiomaActual.toLowerCase());

  /* ================================================
     SISTEMA COMPLETO DE TRADUCCIÓN INTERNA
  ================================================ */
  // El español es el texto original del HTML: lo guardamos la primera vez
  // y lo restauramos al volver a ES. data.js solo hace falta para el inglés.
  const originales = new Map();

  function textoPara(el, clave, idioma, tipo) {
    if (!originales.has(el)) {
      originales.set(el, {
        html: el.innerHTML,
        placeholder: el.getAttribute('placeholder'),
        alt: el.getAttribute('alt'),
        title: document.title
      });
    }
    if (idioma === 'ES') return originales.get(el)[tipo];
    const traducido = elementosATraducir[idioma] && elementosATraducir[idioma][clave];
    if (!traducido) console.warn(`[i18n] Falta traducción ${idioma}: "${clave}"`);
    return traducido || null;
  }

  function traducirPaginaEstatica(idioma) {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const clave = el.getAttribute('data-i18n');
      if (el.tagName === 'TITLE') {
        const t = textoPara(el, clave, idioma, 'title');
        if (t) document.title = t.trim();
      } else {
        const t = textoPara(el, clave, idioma, 'html');
        if (t !== null) el.innerHTML = t;
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(input => {
      const t = textoPara(input, input.getAttribute('data-i18n-placeholder'), idioma, 'placeholder');
      if (t) input.placeholder = t;
    });

    document.querySelectorAll('[data-i18n-alt]').forEach(img => {
      const t = textoPara(img, img.getAttribute('data-i18n-alt'), idioma, 'alt');
      if (t) img.alt = t;
    });
    console.log('[i18n] Página traducida a', idioma);
  }


  /* ================================================
      PLANES (están en el HTML): clic en "Consultar" preselecciona el plan
   ================================================ */
  const planesGrid = document.getElementById('planesGrid');
  if (planesGrid) {
    planesGrid.addEventListener('click', (e) => {
      const botonPlan = e.target.closest('.svc-card__btn, .btn');
      if (botonPlan && botonPlan.dataset.plan) {
        const planSeleccionado = botonPlan.dataset.plan;
        const selectorObjetivo = document.getElementById('objetivo');
        if (selectorObjetivo) selectorObjetivo.value = planSeleccionado;
      }
    });
  }

  /* ================================================
     INTRO: secuencia de animación
  ================================================ */
  const intro = document.getElementById('sz-intro');

  if (intro) {
    // Secuencia: SZ → natación, ciclismo, running → "SEBAS ZAMPE TRIA TEAM" → brillo en todo → salida
    const mostrar = (el, ms) => setTimeout(() => el && el.classList.add('is-visible'), ms);
    mostrar(intro.querySelector('.sz-intro__svg'), 120);
    intro.querySelectorAll('.sz-intro__icono').forEach((ico, i) => mostrar(ico, 480 + i * 170));
    mostrar(intro.querySelector('.sz-intro__texto'), 1050);
    setTimeout(() => { intro.classList.add('sz-intro--glow'); }, 1300);
    setTimeout(() => { intro.classList.add('sz-intro--exit'); }, 2100);
    setTimeout(() => { intro.remove(); document.body.classList.add('intro-done'); }, 2840);
  }

  /* ================================================
     NAVBAR: efecto de scroll
  ================================================ */
  const navbar = document.getElementById('navbar');
  const footer = document.querySelector('.footer');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    if (footer) {
      const footerTop = footer.getBoundingClientRect().top;
      navbar.style.opacity = footerTop < window.innerHeight ? '0' : '1';
      navbar.style.pointerEvents = footerTop < window.innerHeight ? 'none' : 'auto';
    }
  }, { passive: true });

  /* ================================================
     NAVBAR: menú hamburguesa móvil
  ================================================ */
  const toggleBtn = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (toggleBtn && navLinks) {
    function openMenu() {
      navLinks.classList.add('open');
      toggleBtn.innerHTML = '<i class="bi bi-x-lg"></i>';
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      document.body.dataset.scrollY = scrollY;
    }

    function closeMenu() {
      navLinks.classList.remove('open');
      toggleBtn.innerHTML = '<i class="bi bi-list"></i>';
      const scrollY = parseInt(document.body.dataset.scrollY || '0');
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, scrollY);
      document.documentElement.style.scrollBehavior = '';
    }
    toggleBtn.addEventListener('click', () => {
      navLinks.classList.contains('open') ? closeMenu() : openMenu();
    });
    navLinks.querySelectorAll('.navbar__link, .navbar__cta').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (link.getAttribute('href') === '#inicio') {
          event.preventDefault();

          if (navLinks.classList.contains('open')) {
            closeMenu();
          }
          setTimeout(() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }, 50);
          return;
        }

        closeMenu();
      });
    });
  }

  /* ================================================
     NAVBAR: observador de secciones activas
  ================================================ */
  const navItems = document.querySelectorAll('.navbar__link');
  const sections = document.querySelectorAll('section[id], header[id]');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navItems.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => sectionObserver.observe(s));

  /* ================================================
     CARRUSEL DE TESTIMONIOS
  ================================================ */
  const carousel = document.querySelector('.testi-carousel');
  const track = document.getElementById('testiTrack');
  const dotsWrap = document.querySelector('.testi-dots');
  const btnPrev = document.querySelector('.testi-btn--prev');
  const btnNext = document.querySelector('.testi-btn--next');
  const counter = document.querySelector('.testi-counter');

  let current = 0;
  let autoTimer = null;
  let isAnimating = false;
  let touchStartX = 0;

  if (carousel && track) {

    // Recalcula posición al cambiar de idioma (los textos cambian de largo)
    window.reajustarTestimonios = function () {
      buildDots();
      current = Math.min(current, totalSlides() - 1);
      goTo(current);
    };

    function getVisible() { return (window.innerWidth >= 1024) ? 2 : 1; }
    function totalSlides() { return track.querySelectorAll('.testi-card').length - getVisible() + 1; }

    function buildDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = '';
      for (let i = 0; i < totalSlides(); i++) {
        const d = document.createElement('button');
        d.className = 'testi-dot' + (i === 0 ? ' active' : '');
        d.setAttribute('aria-label', `Testimonio ${i + 1}`);
        d.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(d);
      }
    }

    function updateDots() {
      if (!dotsWrap) return;
      dotsWrap.querySelectorAll('.testi-dot').forEach((d, i) => { d.classList.toggle('active', i === current); });
    }

    function updateCounter() {
      if (!counter) return;
      counter.textContent = `${current + 1} / ${totalSlides()}`;
    }

    function updateButtons() {
      if (btnPrev) btnPrev.disabled = current === 0;
      if (btnNext) btnNext.disabled = current >= totalSlides() - 1;
    }

    function goTo(index) {
      const cards = track.querySelectorAll('.testi-card');
      if (!cards.length) return;

      const total = totalSlides();
      current = Math.max(0, Math.min(index, total - 1));

      // Solución recomendada dentro de goTo(index):
      const gap = parseFloat(window.getComputedStyle(track).gap) || 20;
      const cardW = cards[0].getBoundingClientRect().width;
      const shift = current * (cardW + gap);
      track.style.transform = `translateX(-${shift}px)`;

      updateDots();
      updateCounter();
      updateButtons();
      updateActiveCards(cards);
    }

    function updateActiveCards(cards) {
      const visible = getVisible();
      cards.forEach((card, i) => {
        const isActive = i >= current && i < current + visible;
        card.classList.toggle('testi-card--active', isActive);
      });
      carousel.classList.add('has-active');
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function startAuto() {
      stopAuto();
      autoTimer = setInterval(() => {
        if (current >= totalSlides() - 1) goTo(0);
        else next();
      }, 5000);
    }

    function stopAuto() { if (autoTimer) clearInterval(autoTimer); }

    if (btnPrev) btnPrev.addEventListener('click', () => { prev(); stopAuto(); startAuto(); });
    if (btnNext) btnNext.addEventListener('click', () => { next(); stopAuto(); startAuto(); });

    carousel.addEventListener('mouseenter', stopAuto);
    carousel.addEventListener('mouseleave', startAuto);
    carousel.addEventListener('touchstart', stopAuto, { passive: true });

    track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) { diff > 0 ? next() : prev(); stopAuto(); startAuto(); }
    });

    window.addEventListener('resize', () => {
      buildDots();
      current = Math.min(current, totalSlides() - 1);
      goTo(current);
    });

    buildDots();
    goTo(0);
    startAuto();
    console.log('[testimonios] Slider listo con', track.querySelectorAll('.testi-card').length, 'tarjetas');
  }

  /* ================================================
        GALERÍA (está en el HTML): lightbox al tocar una foto
     ================================================ */
  const galeriaGrid = document.getElementById('galeriaGrid');
  if (galeriaGrid) {
    const fotos = Array.from(galeriaGrid.querySelectorAll('.galeria__item img'));
    const flecha = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

    const abrirLightbox = (inicio) => {
      let actual = inicio;
      const overlay = document.createElement('div');
      overlay.className = 'lightbox-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-label', 'Galería de fotos');
      overlay.innerHTML = `
        <img class="lightbox__img" alt="">
        <button type="button" class="lightbox__nav lightbox__nav--prev" aria-label="Foto anterior">${flecha('M15 5l-7 7 7 7')}</button>
        <button type="button" class="lightbox__nav lightbox__nav--next" aria-label="Foto siguiente">${flecha('M9 5l7 7-7 7')}</button>
        <span class="lightbox__contador"></span>`;
      const bigImg = overlay.querySelector('.lightbox__img');
      const contador = overlay.querySelector('.lightbox__contador');

      const mostrar = (i) => {
        actual = (i + fotos.length) % fotos.length;        // da la vuelta al llegar al final
        const f = fotos[actual];
        bigImg.src = f.currentSrc || f.src;
        bigImg.alt = f.alt;
        contador.textContent = `${actual + 1} / ${fotos.length}`;
        // Precarga la siguiente para que el paso sea instantáneo
        const sig = fotos[(actual + 1) % fotos.length];
        new Image().src = sig.currentSrc || sig.src;
      };

      const cerrar = () => {
        document.removeEventListener('keydown', teclas);
        overlay.style.transition = 'opacity 0.2s ease';
        overlay.style.opacity = '0';
        setTimeout(() => { overlay.remove(); document.body.style.overflow = ''; }, 200);
      };
      const teclas = (ev) => {
        if (ev.key === 'Escape') cerrar();
        else if (ev.key === 'ArrowRight') mostrar(actual + 1);
        else if (ev.key === 'ArrowLeft') mostrar(actual - 1);
      };

      overlay.querySelector('.lightbox__nav--prev').addEventListener('click', (ev) => { ev.stopPropagation(); mostrar(actual - 1); });
      overlay.querySelector('.lightbox__nav--next').addEventListener('click', (ev) => { ev.stopPropagation(); mostrar(actual + 1); });

      // Deslizar con el dedo en celu/tablet
      let x0 = null, deslizo = false;
      overlay.addEventListener('touchstart', (ev) => { x0 = ev.touches[0].clientX; deslizo = false; }, { passive: true });
      overlay.addEventListener('touchend', (ev) => {
        if (x0 === null) return;
        const dx = ev.changedTouches[0].clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 45) { deslizo = true; mostrar(actual + (dx < 0 ? 1 : -1)); }
      });
      overlay.addEventListener('click', () => { if (deslizo) { deslizo = false; return; } cerrar(); });

      document.body.appendChild(overlay);
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', teclas);
      mostrar(inicio);
      console.log('[galeria] Carrete abierto en la foto', inicio + 1, 'de', fotos.length);
    };

    fotos.forEach((img, i) => {
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', (e) => { e.stopPropagation(); abrirLightbox(i); });
    });
  }

  /* ================================================
       FORMULARIO: envío a Apps Script con verificación Turnstile
    ================================================ */
  const form = document.getElementById('coachForm');
  // Dirección del script de Google (Apps Script) que recibe las consultas
  const cargaPagina = Date.now();
  if (form) {
    // La dirección del script viene en el HTML (data-endpoint), que se genera desde cliente.json
    const URL_CONSULTAS = form.dataset.endpoint;
    if (!URL_CONSULTAS) console.error('[form] ✘ Falta data-endpoint en el formulario');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('[type="submit"]');
      const orig = btn.innerHTML;
      const estadoBoton = (html, color) => { btn.innerHTML = html; btn.style.background = color; };
      const restaurar = () => setTimeout(() => { btn.innerHTML = orig; btn.style.background = ''; btn.disabled = false; }, 4000);

      const fd = new FormData(form);
      const token = fd.get('cf-turnstile-response');
      if (!token) {
        console.warn('[form] Falta la verificación anti-bots');
        estadoBoton('<i class="bi bi-shield-exclamation"></i> Esperá la verificación', '#b26a00');
        restaurar();
        return;
      }

      const datos = {
        nombre: fd.get('nombre'),
        telefono: (fd.get('pais') === 'otro' ? '' : '+' + fd.get('pais') + ' ') + fd.get('telefono'),
        pais: fd.get('pais'), numero: fd.get('telefono'), email: fd.get('email'),
        objetivo: fd.get('objetivo'), entrena: fd.get('entrena'), comentario: fd.get('comentario') || '',
        trampa: fd.get('campo_trampa') || '', tiempo: Date.now() - cargaPagina, token
      };

      btn.disabled = true;
      estadoBoton('<i class="bi bi-hourglass-split"></i> Enviando...', '#444');
      console.log('[form] Enviando consulta…');

      fetch(URL_CONSULTAS, { method: 'POST', body: JSON.stringify(datos) })   // text/plain: sin preflight CORS
        .then(r => r.json())
        .then(r => {
          if (!r.ok) throw new Error(r.error || 'rechazada');
          console.log('[form] ✔ Consulta recibida');
          medir('generate_lead', { metodo: 'formulario', plan: datos.objetivo || '' });
          estadoBoton('<i class="bi bi-check-circle-fill"></i> ¡Mensaje enviado!', '#2e7d32');
          form.reset();
        })
        .catch(err => {
          console.error('[form] ✘ No se pudo enviar:', err.message);
          estadoBoton('<i class="bi bi-exclamation-triangle-fill"></i> Error, probá por WhatsApp', '#d32f2f');
        })
        .finally(() => {
          if (window.turnstile) window.turnstile.reset();   // cada token sirve una sola vez
          restaurar();
        });
    });
  }

  /* ================================================
     SCROLL REVEAL
  ================================================ */
  const revealEls = document.querySelectorAll(
    '.svc-card, .galeria__item, .contacto__info, .contacto__form-wrap, .sobre__visual, .sobre__content, .tp-box, .testi-card, .faq__item'
  );

  revealEls.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = 'opacity 0.65s ease, transform 0.65s ease';
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Entrada escalonada en grillas (planes) y en la lista de preguntas
        const enLista = entry.target.closest('.cards-grid, .faq__list');
        const paso = entry.target.closest('.faq__list') ? 0.08 : 0.12;
        const delay = enLista
          ? Array.from(entry.target.parentElement.children).indexOf(entry.target) * paso
          : 0;
        const el = entry.target;
        setTimeout(() => {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
          // Al terminar, se limpian los estilos en línea para que vuelvan
          // los efectos del CSS (ej. la tarjeta que sube al pasar el mouse)
          setTimeout(() => {
            el.style.removeProperty('opacity');
            el.style.removeProperty('transform');
            el.style.removeProperty('transition');
          }, 700);
        }, delay * 1000);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ================================================
       ESCUCHADOR DEL BOTÓN SWITCH DE IDIOMAS (UNIFICADO AL FINAL)
    ================================================ */
  const langToggle = document.getElementById('langToggle');
  if (langToggle) {
    langToggle.addEventListener('click', () => {
      idiomaActual = (idiomaActual === "ES") ? "EN" : "ES";
      langToggle.setAttribute('data-lang', idiomaActual.toLowerCase());
      document.documentElement.setAttribute('lang', idiomaActual.toLowerCase());

      const label = document.getElementById('langLabel');
      if (label) label.textContent = (idiomaActual === "ES") ? "ES" : "EN";

      // Disparadores dinámicos en orden de carga
      traducirPaginaEstatica(idiomaActual);
      if (typeof window.reajustarTestimonios === 'function') window.reajustarTestimonios();
    });
  }

  /* ================================================
       CARTEL "VIEW IN ENGLISH?" (solo navegadores no hispanos)
       No cambia el idioma solo: Google sigue viendo la página en español.
    ================================================ */
  mostrarSugerenciaIngles();

  /* ================================================
       HERO: contadores animados (0 → número real)
    ================================================ */
  // WhatsApp: el mensaje prearmado se agrega recién al hacer clic,
  // así al pasar el mouse el navegador muestra solo wa.me/número
  document.querySelectorAll('a[data-wa-text]').forEach(a => {
    a.addEventListener('click', () => {
      a.href = a.href.split('?')[0] + '?text=' + a.dataset.waText;
    });
  });

  // Botón flotante de WhatsApp: cuando se ve la última franja del pie, sube por encima
  const botonWa = document.querySelector('.whatsapp-float');
  const piePagina = document.querySelector('.footer__bottom');
  if (botonWa && piePagina && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      document.documentElement.style.setProperty('--alto-pie', piePagina.offsetHeight + 'px');
      botonWa.classList.toggle('whatsapp-float--sobre-pie', e.isIntersecting);
    }).observe(piePagina);
  }

  // Año del pie de página: se actualiza solo cada 1° de enero
  const anioActual = document.getElementById('anioActual');
  if (anioActual) anioActual.textContent = new Date().getFullYear();

  const contadores = document.querySelectorAll('.hero__stat strong');
  const animarContador = (el) => {
    const original = el.textContent.trim();          // ej: "+32 años"
    const match = original.match(/^(\D*)(\d+)(.*)$/);
    if (!match) return;
    const [, antes, numero, despues] = match;
    const final = parseInt(numero, 10);
    const duracion = 1400;
    const inicio = performance.now();
    let ultimo = '';
    const paso = (ahora) => {
      if (ultimo && el.textContent !== ultimo) return;   // cambió el idioma: dejo el texto nuevo
      const t = Math.min((ahora - inicio) / duracion, 1);
      const valor = Math.round(final * (1 - Math.pow(1 - t, 3)));   // arranca rápido y frena al final
      ultimo = antes + valor + despues;
      el.textContent = ultimo;
      if (t < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };
  const arrancarContadores = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Arranca cuando el número se ve en pantalla (en celu están más abajo)
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        e.target.classList.remove('contador-pendiente');
        animarContador(e.target);
        console.log('[hero] Contador animado:', e.target.textContent);
      });
    }, { threshold: 0.3 });
    contadores.forEach((el) => { el.classList.add('contador-pendiente'); io.observe(el); });
  };
  if (contadores.length) {
    // Espera a que termine la intro animada (si se está mostrando)
    if (document.body.classList.contains('intro-done')) arrancarContadores();
    else {
      const obs = new MutationObserver(() => {
        if (document.body.classList.contains('intro-done')) { obs.disconnect(); arrancarContadores(); }
      });
      obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
  }

  /* ================================================
       HERO: parallax suave (el fondo baja más lento que el texto)
    ================================================ */
  const heroBg = document.querySelector('.hero__bg');
  const quiereMenosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Solo en compu (mouse + pantalla ancha). En celu/tablet el scroll táctil lo hace ver a saltos.
  const esCompu = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1025px)').matches;
  if (!esCompu) console.log('[hero] Parallax desactivado (celular/tablet)');
  if (heroBg && !quiereMenosMovimiento && esCompu) {
    let pendiente = false;
    const moverFondo = () => {
      pendiente = false;
      const y = window.scrollY;
      if (y > window.innerHeight * 1.2) return;           // fuera del hero: no hace falta
      heroBg.style.transform = `translate3d(0, ${y * 0.35}px, 0)`;
    };
    window.addEventListener('scroll', () => {
      if (!pendiente) { pendiente = true; requestAnimationFrame(moverFondo); }
    }, { passive: true });
    console.log('[hero] Parallax activo');
  }

  /* ================================================
       ANALYTICS: clics a WhatsApp (por plan o general)
    ================================================ */
  // Clics a "Dejá tu reseña" (Google)
  document.querySelectorAll('a[data-resena]').forEach(a => {
    a.addEventListener('click', () => medir('clic_resena', { ubicacion: a.closest('footer') ? 'footer' : 'testimonios' }));
  });

  document.querySelectorAll('a[href*="wa.me/"]:not(.les-firma)').forEach(a => {
    a.addEventListener('click', () => {
      const plan = a.dataset.plan || (a.classList.contains('whatsapp-float') ? 'boton-flotante' : 'general');
      medir('contacto_whatsapp', { plan });
      medir('generate_lead', { metodo: 'whatsapp', plan });
    });
  });

  function mostrarSugerenciaIngles() {
    const navLang = (navigator.language || 'es').toLowerCase();
    if (navLang.startsWith('es')) return;

    let yaCerrado = false;
    try { yaCerrado = localStorage.getItem('sz-lang-sugerido') === '1'; } catch (e) {}
    if (yaCerrado) {
      console.log('[i18n] Sugerencia de inglés ya cerrada antes, no se muestra');
      return;
    }

    const aviso = document.createElement('div');
    aviso.className = 'lang-suggest';
    aviso.setAttribute('role', 'dialog');
    aviso.setAttribute('aria-label', 'Language suggestion');
    aviso.setAttribute('data-nosnippet', ''); // Que Google no lo use en el resultado
    aviso.innerHTML = `
      <span class="lang-suggest__text">View this site in English?</span>
      <button type="button" class="lang-suggest__yes">English</button>
      <button type="button" class="lang-suggest__close" aria-label="Close">
        <i class="bi bi-x-lg"></i>
      </button>
    `;
    document.body.appendChild(aviso);
    console.log('[i18n] Navegador en', navLang, '→ muestro sugerencia de inglés');

    const cerrar = () => {
      try { localStorage.setItem('sz-lang-sugerido', '1'); } catch (e) {}
      aviso.remove();
    };

    aviso.querySelector('.lang-suggest__yes').addEventListener('click', () => {
      if (idiomaActual !== 'EN' && langToggle) langToggle.click();
      console.log('[i18n] Usuario eligió inglés desde el cartel');
      cerrar();
    });
    aviso.querySelector('.lang-suggest__close').addEventListener('click', cerrar);
  }

});