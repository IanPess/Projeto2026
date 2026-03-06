/* ============================================================
   TechFlow Summit 2025 — script.js
   Interações, validação, animações e comportamentos
   ============================================================ */

/* ── Utilitários ──────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ── 1. Header — scroll & sticky ─────────────────────────── */
(function initHeader() {
  const header = $('#header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
})();

/* ── 2. Menu Hamburger (mobile) ───────────────────────────── */
(function initHamburger() {
  const btn   = $('#hamburger');
  const links = $('#navLinks');
  if (!btn || !links) return;

  btn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    btn.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  });

  // fecha ao clicar em um link
  $$('.nav-link', links).forEach(link => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      btn.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
})();

/* ── 3. Nav-link ativo por seção visível ──────────────────── */
(function initActiveNav() {
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { threshold: 0.3, rootMargin: '-80px 0px -60% 0px' }
  );

  sections.forEach(s => observer.observe(s));
})();

/* ── 4. Scroll Reveal ─────────────────────────────────────── */
(function initScrollReveal() {
  const elements = $$('.reveal');

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // pequeno delay em cascata por posição no container
          const siblings = $$('.reveal', entry.target.parentElement);
          const idx = siblings.indexOf(entry.target);
          const delay = Math.min(idx * 60, 400);

          setTimeout(() => {
            entry.target.classList.add('visible');
          }, delay);

          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach(el => observer.observe(el));
})();

/* ── 5. Contador animado nos stats do Hero ────────────────── */
(function initCounters() {
  const counters = $$('[data-target]');
  let started = false;

  const run = () => {
    if (started) return;
    const hero = $('#inicio');
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.85) {
      started = true;
      counters.forEach(counter => {
        const target   = parseInt(counter.dataset.target, 10);
        const duration = 1400; // ms
        const start    = performance.now();

        const update = now => {
          const progress = Math.min((now - start) / duration, 1);
          // easeOutExpo
          const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
          counter.textContent = Math.floor(ease * target).toLocaleString('pt-BR');
          if (progress < 1) requestAnimationFrame(update);
        };

        requestAnimationFrame(update);
      });
    }
  };

  window.addEventListener('scroll', run, { passive: true });
  run();
})();

/* ── 6. Abas de programação ───────────────────────────────── */
(function initTabs() {
  const tabs     = $$('.prog-tab');
  const days     = $$('.timeline-day');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const day = tab.dataset.day;

      // atualiza abas
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // atualiza dias
      days.forEach(d => {
        const isActive = d.dataset.day === day;
        d.classList.toggle('active', isActive);

        // re-anima reveals dentro do dia ativo
        if (isActive) {
          $$('.tl-card', d).forEach((card, i) => {
            card.style.opacity = '0';
            card.style.transform = 'translateX(-12px)';
            setTimeout(() => {
              card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
              card.style.opacity = '1';
              card.style.transform = 'translateX(0)';
            }, i * 80);
          });
        }
      });
    });
  });
})();

/* ── 7. Máscara de telefone ───────────────────────────────── */
(function initPhoneMask() {
  const tel = $('#telefone');
  if (!tel) return;

  tel.addEventListener('input', () => {
    let v = tel.value.replace(/\D/g, '').slice(0, 11);
    if (v.length <= 10) {
      v = v.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
    } else {
      v = v.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
    }
    tel.value = v;
  });
})();

/* ── 8. Validação do formulário ───────────────────────────── */
(function initForm() {
  const form      = $('#inscricaoForm');
  const submitBtn = $('#submitBtn');
  const successEl = $('#formSuccess');
  const newRegBtn = $('#newRegistration');
  if (!form) return;

  /* Regras de validação ─────────── */
  const rules = {
    nome: {
      validate: v => v.trim().length >= 3 && /\s/.test(v.trim()),
      msg: 'Informe seu nome completo (mínimo 2 palavras).'
    },
    email: {
      validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      msg: 'Informe um e-mail válido.'
    },
    telefone: {
      validate: v => v.replace(/\D/g, '').length >= 10,
      msg: 'Informe um telefone válido com DDD.'
    },
    instituicao: {
      validate: v => v.trim().length >= 2,
      msg: 'Informe sua instituição ou empresa.'
    },
    area: {
      validate: v => v !== '',
      msg: 'Selecione sua área de interesse.'
    }
  };

  /* Valida campo individualmente ─── */
  const validateField = (id) => {
    const input = $(`#${id}`);
    const error = $(`#error-${id}`);
    if (!input || !error) return true;

    const valid = rules[id].validate(input.value);

    error.textContent = valid ? '' : rules[id].msg;
    input.classList.toggle('error', !valid);

    return valid;
  };

  /* Valida em tempo real ao sair do campo */
  Object.keys(rules).forEach(id => {
    const input = $(`#${id}`);
    if (!input) return;
    input.addEventListener('blur', () => validateField(id));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(id);
    });
  });

  /* Submit ─────────────────────── */
  form.addEventListener('submit', (e) => {
    // Valida todos os campos
    const valid = Object.keys(rules).map(id => validateField(id)).every(Boolean);

    if (!valid) {
      e.preventDefault();

      // scroll para o primeiro erro
      const firstError = form.querySelector('.error');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstError.focus();
      }

      // anima o botão (shake)
      submitBtn.classList.add('shake');
      submitBtn.addEventListener('animationend', () => {
        submitBtn.classList.remove('shake');
      }, { once: true });

      return;
    }

    // Campos válidos: mostra loading
    const btnText    = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    const btnArrow   = submitBtn.querySelector('.btn-arrow');

    btnText.style.display    = 'none';
    btnArrow.style.display   = 'none';
    btnLoading.style.display = 'inline-flex';
    submitBtn.disabled       = true;
  });

  /* Captura o onload do iframe oculto = Google Forms respondeu */
  const iframe = $('#hidden_iframe');
  if (iframe) {
    iframe.addEventListener('load', () => {
      // Ignora o load inicial (vazio)
      if (!submitBtn.disabled) return;

      // Mostra tela de sucesso
      form.style.display    = 'none';
      successEl.style.display = 'block';
      successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  /* Botão "Nova Inscrição" */
  if (newRegBtn) {
    newRegBtn.addEventListener('click', () => {
      form.reset();
      form.style.display      = 'flex';
      successEl.style.display = 'none';

      // reseta botão
      const btnText    = submitBtn.querySelector('.btn-text');
      const btnLoading = submitBtn.querySelector('.btn-loading');
      const btnArrow   = submitBtn.querySelector('.btn-arrow');
      btnText.style.display    = 'inline';
      btnLoading.style.display = 'none';
      btnArrow.style.display   = 'inline';
      submitBtn.disabled       = false;
    });
  }
})();

/* ── 9. Back to Top ───────────────────────────────────────── */
(function initBackTop() {
  const btn = $('#backTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ── 10. Parallax suave no Hero ───────────────────────────── */
(function initHeroParallax() {
  const shapes = $$('.hero-bg-shapes .shape');
  if (!shapes.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (ticking) return;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      shapes.forEach((shape, i) => {
        const factor = 0.08 + i * 0.04;
        shape.style.transform = `translateY(${y * factor}px)`;
      });
      ticking = false;
    });
    ticking = true;
  }, { passive: true });
})();

/* ── 11. Shake keyframe via JS (fallback) ─────────────────── */
(function injectShakeCSS() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      15%       { transform: translateX(-6px); }
      30%       { transform: translateX(6px); }
      45%       { transform: translateX(-4px); }
      60%       { transform: translateX(4px); }
      75%       { transform: translateX(-2px); }
      90%       { transform: translateX(2px); }
    }
    .shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
  `;
  document.head.appendChild(style);
})();

/* ── 12. Efeito acrylic / hover nos cards glass ───────────── */
(function initAcrylicTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('ontouchstart' in window) return; // não ativa em touch

  const cards = $$('.glass');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      const tiltX  = dy * -4; // graus
      const tiltY  = dx *  4;

      card.style.transform = `perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(4px)`;

      // reflexo de luz sutil
      const lx = ((e.clientX - rect.left) / rect.width)  * 100;
      const ly = ((e.clientY - rect.top)  / rect.height) * 100;
      card.style.background = `radial-gradient(circle at ${lx}% ${ly}%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.72) 60%) `;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.background = '';
      card.style.transition = 'transform 0.4s ease, background 0.4s ease';
      setTimeout(() => { card.style.transition = ''; }, 400);
    });
  });
})();

/* ── 13. Loader (fade-in da página) ───────────────────────── */
(function initPageFade() {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.5s ease';
  window.addEventListener('load', () => {
    document.body.style.opacity = '1';
  });
})();