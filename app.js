document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    const setNav = open => {
      navLinks.classList.toggle('open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    };

    menuToggle.addEventListener('click', () => {
      setNav(!navLinks.classList.contains('open'));
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => setNav(false));
    });

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') setNav(false);
    });
  }

  /* ==========================================================
     Animaciones e interacciones (portadas de Color House V2)
     ========================================================== */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Navbar con estado "scrolled", barra de progreso y parallax del hero */
  const navbar = $('#navbar');
  const progress = $('.progress');
  const heroBg = $('.hero-bg-layer');
  const hero = $('.hero');

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (navbar) navbar.classList.toggle('scrolled', y > 20);
    if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Scroll spy: marca el link activo del menú */
  const navAnchors = $$('.nav-links a');
  if (navAnchors.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navAnchors.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('[data-section]').forEach(sec => spy.observe(sec));
  }

  /* Reveal al hacer scroll + contadores animados */
  const countUp = el => {
    const to = Number(el.dataset.count);
    if (reduce || Number.isNaN(to)) { el.textContent = to; return; }
    const t0 = performance.now();
    const duration = 1600;
    const tick = t => {
      const p = Math.min((t - t0) / duration, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = '0';
    requestAnimationFrame(tick);
  };

  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('in');
        $$('[data-count]', el).forEach(countUp);
        io.unobserve(el);

        // Una vez terminada la entrada, se libera la transición para que el
        // hover / tilt de la tarjeta vuelva a ser rápido.
        const delay = parseFloat(el.style.getPropertyValue('--d')) || 0;
        setTimeout(() => el.classList.remove('reveal', 'in'), (0.9 + delay) * 1000 + 150);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.remove('reveal'));
  }

  /* Estrellas flotantes en el hero */
  const canvas = $('.stars');
  if (canvas && hero && !reduce) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, stars = [], raf = 0, visible = true;

    const init = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, r.width < 760 ? 1 : 2);
      w = canvas.width = Math.round(r.width * dpr);
      h = canvas.height = Math.round(r.height * dpr);
      const total = Math.round(r.width / (r.width < 760 ? 22 : 9));
      stars = Array.from({ length: total }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: (Math.random() * 1.4 + 0.3) * dpr,
        s: Math.random() * 0.6 + 0.1,
        p: Math.random() * 6.28,
        pink: Math.random() < 0.22
      }));
    };

    const draw = t => {
      if (!visible) { raf = 0; return; }
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const a = 0.3 + 0.7 * Math.abs(Math.sin((t / 1200) * s.s + s.p));
        ctx.fillStyle = s.pink ? `rgba(244,114,182,${a})` : `rgba(226,210,255,${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, 6.28);
        ctx.fill();
        s.y -= s.s * 0.15;
        if (s.y < 0) s.y = h;
      }
      raf = requestAnimationFrame(draw);
    };

    init();
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(init, 150);
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(draw);
      }).observe(canvas);
    }
    raf = requestAnimationFrame(draw);
  }

  /* Parallax del fondo del hero con el mouse (escritorio) */
  if (hero && heroBg && fine && !reduce) {
    hero.addEventListener('pointermove', e => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      heroBg.style.transform = `scale(1.06) translate(${x * -18}px, ${y * -12}px)`;
    });
    hero.addEventListener('pointerleave', () => { heroBg.style.transform = ''; });
  }

  /* Tilt 3D al tocar y arrastrar (móvil / tablet) */
  if (!fine && !reduce) {
    $$('.tilt').forEach(el => {
      const k = el.dataset.tilt === 'strong' ? 3 : 1;

      const apply = e => {
        const r = el.getBoundingClientRect();
        const px = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
        const py = Math.min(Math.max((e.clientY - r.top) / r.height, 0), 1);
        el.style.setProperty('--mx', px * 100 + '%');
        el.style.setProperty('--my', py * 100 + '%');
        el.style.transform = k > 1
          ? `perspective(650px) rotateX(${(0.5 - py) * 7 * k}deg) rotateY(${(px - 0.5) * 9 * k}deg) translateY(-8px) scale(1.035)`
          : `perspective(900px) rotateX(${(0.5 - py) * 7 * 1.6}deg) rotateY(${(px - 0.5) * 9 * 1.6}deg) translateY(-4px)`;
      };

      const end = () => {
        el.classList.remove('touching');
        el.style.transform = '';
      };

      el.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse') return;
        el.classList.add('touching');
        apply(e);
      });
      el.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' && el.classList.contains('touching')) apply(e);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => el.addEventListener(type, end));
    });
  }

  /* Las tarjetas de planes se inclinan en 3D al hacer scroll (móvil / tablet).
     Así se nota que son interactivas aunque la persona no arrastre el dedo. */
  if (!fine && !reduce) {
    const planCards = $$('.pricing-card');
    if (planCards.length) {
      let lastY = window.scrollY;
      let vel = 0;
      let running = false;
      const cur = planCards.map(() => ({ x: 0, y: 0 }));
      const clamp = (v, m) => Math.max(-m, Math.min(m, v));

      const frame = () => {
        vel *= 0.92;
        if (Math.abs(vel) < 0.25) vel = 0;
        let busy = vel !== 0;

        planCards.forEach((card, i) => {
          const r = card.getBoundingClientRect();
          const onScreen = r.bottom > 0 && r.top < window.innerHeight;
          const free = onScreen && !card.classList.contains('touching') && !card.classList.contains('reveal');
          const dir = i % 2 === 0 ? 1 : -1; // cada tarjeta se inclina hacia un lado distinto
          // raíz cuadrada: un scroll lento ya se nota y uno rápido no se pasa de largo
          const mag = Math.sqrt(Math.abs(vel)) * Math.sign(vel);
          const tx = free ? -clamp(mag * 4.2, 26) : 0;
          const ty = free ? dir * clamp(mag * 2.8, 17) : 0;

          cur[i].x += (tx - cur[i].x) * 0.2;
          cur[i].y += (ty - cur[i].y) * 0.2;

          if (Math.abs(cur[i].x) > 0.05 || Math.abs(cur[i].y) > 0.05) {
            busy = true;
            card.style.transition = 'none';
            card.style.transform = `perspective(650px) rotateX(${cur[i].x}deg) rotateY(${cur[i].y}deg) scale(1.02)`;
          } else if (card.style.transition === 'none') {
            card.style.transition = '';
            card.style.transform = '';
            cur[i].x = cur[i].y = 0;
          }
        });

        if (busy) requestAnimationFrame(frame);
        else running = false;
      };

      window.addEventListener('scroll', () => {
        const y = window.scrollY;
        vel = clamp(vel * 0.4 + (y - lastY) * 0.6, 60);
        lastY = y;
        if (!running) { running = true; requestAnimationFrame(frame); }
      }, { passive: true });
    }
  }

  /* Glow que sigue al mouse, tilt 3D, spotlight y botones magnéticos (solo escritorio) */
  if (fine && !reduce) {
    const glow = $('.cursor-glow');
    if (glow) {
      window.addEventListener('pointermove', e => {
        glow.classList.add('on');
        glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      }, { passive: true });
      document.documentElement.addEventListener('mouseleave', () => glow.classList.remove('on'));
    }

    $$('.tilt, .spot').forEach(el => {
      const tilts = el.classList.contains('tilt');
      const k = el.dataset.tilt === 'strong' ? 3 : 1;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', px * 100 + '%');
        el.style.setProperty('--my', py * 100 + '%');
        if (tilts) {
          el.style.transform = k > 1
            ? `perspective(650px) rotateX(${(0.5 - py) * 7 * k}deg) rotateY(${(px - 0.5) * 9 * k}deg) translateY(-10px) scale(1.04)`
            : `perspective(900px) rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 9}deg) translateY(-6px)`;
        }
      });
      if (tilts) el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });

    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const button = item.querySelector('.faq-question');
    const icon = item.querySelector('.faq-icon');

    button.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');

      faqItems.forEach(other => {
        other.classList.remove('active');
        other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq-icon').textContent = '+';
      });

      if (!isOpen) {
        item.classList.add('active');
        button.setAttribute('aria-expanded', 'true');
        icon.textContent = '−';
      }
    });
  });

  /* ==========================================================
     Menú desplegable personalizado (reemplaza el <select> nativo)
     El <select> real se conserva oculto para que el formulario envíe lo mismo.
     ========================================================== */
  const nativeSelect = document.getElementById('interest');
  if (nativeSelect) {
    const icons = ['🎼', '🎸', '🎛️'];
    const wrap = document.createElement('div');
    wrap.className = 'custom-select';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'cs-trigger';
    trigger.id = 'interestTrigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-labelledby', 'interestLabel interestTrigger');
    trigger.innerHTML = '<span class="cs-icon" aria-hidden="true"></span><span class="cs-value"></span>' +
      '<svg class="cs-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    const list = document.createElement('ul');
    list.className = 'cs-list';
    list.setAttribute('role', 'listbox');
    list.tabIndex = -1;

    const items = [...nativeSelect.options].map((opt, i) => {
      const li = document.createElement('li');
      li.className = 'cs-option';
      li.setAttribute('role', 'option');
      li.dataset.value = opt.value;
      li.innerHTML = `<span class="cs-icon" aria-hidden="true">${icons[i] || '🎵'}</span><span class="cs-text"></span>` +
        '<svg class="cs-check" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      li.querySelector('.cs-text').textContent = opt.textContent;
      list.appendChild(li);
      return li;
    });

    const label = document.querySelector('label[for="interest"]');
    if (label) { label.id = 'interestLabel'; label.removeAttribute('for'); label.addEventListener('click', () => trigger.focus()); }

    nativeSelect.classList.add('cs-native');
    nativeSelect.tabIndex = -1;
    nativeSelect.setAttribute('aria-hidden', 'true');
    nativeSelect.parentNode.insertBefore(wrap, nativeSelect);
    wrap.append(trigger, list, nativeSelect);

    let active = nativeSelect.selectedIndex;

    const paint = () => {
      const idx = nativeSelect.selectedIndex;
      trigger.querySelector('.cs-value').textContent = nativeSelect.options[idx].textContent;
      trigger.querySelector('.cs-icon').textContent = icons[idx] || '🎵';
      items.forEach((li, i) => {
        li.setAttribute('aria-selected', String(i === idx));
        li.classList.toggle('selected', i === idx);
        li.classList.toggle('active', i === active);
      });
    };

    const isOpen = () => wrap.classList.contains('open');
    const open = () => {
      active = nativeSelect.selectedIndex;
      wrap.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
      paint();
    };
    const close = (focusTrigger = false) => {
      wrap.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
      if (focusTrigger) trigger.focus();
    };
    const choose = i => {
      nativeSelect.selectedIndex = i;
      nativeSelect.dispatchEvent(new Event('change', { bubbles: true }));
      paint();
      close(true);
    };

    trigger.addEventListener('click', () => (isOpen() ? close() : open()));
    items.forEach((li, i) => {
      li.addEventListener('click', () => choose(i));
      li.addEventListener('pointermove', () => {
        if (active !== i) { active = i; paint(); }
      });
    });

    trigger.addEventListener('keydown', e => {
      const last = items.length - 1;
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        if (!isOpen()) { open(); return; }
        if (e.key === 'ArrowDown') active = Math.min(active + 1, last);
        else if (e.key === 'ArrowUp') active = Math.max(active - 1, 0);
        else { choose(active); return; }
        paint();
      } else if (e.key === 'Escape' && isOpen()) {
        e.preventDefault();
        close();
      } else if (e.key === 'Tab') {
        close();
      }
    });

    document.addEventListener('pointerdown', e => {
      if (isOpen() && !wrap.contains(e.target)) close();
    });

    const parentForm = nativeSelect.closest('form');
    if (parentForm) parentForm.addEventListener('reset', () => setTimeout(() => { active = nativeSelect.selectedIndex; paint(); }, 0));

    paint();
  }

  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async e => {
      e.preventDefault();

      const formData = new FormData(contactForm);
      const name = (formData.get('name') || '').toString().trim();

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando...';
      }
      formStatus.textContent = '';

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData
        });
        const data = await response.json();

        if (data.success) {
          formStatus.textContent = `Gracias, ${name}. Tu mensaje fue enviado y te responderemos pronto.`;
          contactForm.reset();
        } else {
          formStatus.textContent = 'No se pudo enviar el mensaje. Intenta de nuevo o escríbenos por WhatsApp.';
        }
      } catch (error) {
        formStatus.textContent = 'Error de conexión al enviar. Intenta más tarde o escríbenos por WhatsApp.';
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Enviar mensaje →';
        }
      }
    });
  }
});