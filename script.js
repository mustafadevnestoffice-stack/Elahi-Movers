document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('site-header');
  if (header) {
    const shadow = () => header.classList.toggle('shadow-md', window.scrollY > 10);
    window.addEventListener('scroll', shadow);
    shadow();
  }

  const btn = document.getElementById('menu-btn');
  const menu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('icon-open');
  const iconClose = document.getElementById('icon-close');
  if (btn && menu && iconOpen && iconClose) {
    const setMenu = (open) => {
      menu.classList.toggle('hidden', !open);
      iconOpen.classList.toggle('hidden', open);
      iconClose.classList.toggle('hidden', !open);
      btn.setAttribute('aria-expanded', String(open));
    };
    btn.addEventListener('click', () => setMenu(menu.classList.contains('hidden')));
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  }

  const WA = "https://wa.me/923173055051";
  document.querySelectorAll('[data-wa]').forEach((el) => {
    el.href = WA + "?text=" + encodeURIComponent(el.dataset.wa);
    el.target = '_blank';
    el.rel = 'noopener noreferrer';
  });

  const filters = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.vehicle-card');
  filters.forEach((button) => button.addEventListener('click', () => {
    filters.forEach((other) => {
      const on = other === button;
      ['bg-brand', 'text-white', 'border-brand'].forEach((c) => other.classList.toggle(c, on));
      ['bg-white', 'text-ink', 'border-gray-200'].forEach((c) => other.classList.toggle(c, !on));
    });
    const f = button.dataset.filter;
    cards.forEach((card) => card.classList.toggle('is-hidden', f !== 'all' && card.dataset.category !== f));
  }));

  const faqs = document.querySelectorAll('.faq-btn');
  const setFaq = (button, open) => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    const icon = button.querySelector('.faq-icon');
    if (!panel) return;
    panel.style.maxHeight = open ? panel.scrollHeight + 'px' : '0px';
    button.setAttribute('aria-expanded', String(open));
    if (icon) icon.classList.toggle('rotate-45', open);
  };
  faqs.forEach((button) => button.addEventListener('click', () => {
    const wasOpen = button.getAttribute('aria-expanded') === 'true';
    faqs.forEach((other) => setFaq(other, false));
    setFaq(button, !wasOpen);
  }));


  /* ================= Animations ================= */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const main = document.querySelector('main');
  if (main && !reduce) {
    const firstSection = main.querySelector('section');
    const hero = firstSection;

    // ----- Hero entrance -----
    if (hero) {
      const heroGrid = hero.querySelector('.grid');
      if (hero.id === 'home' && heroGrid && heroGrid.children.length === 2) {
        const [left, right] = heroGrid.children;
        [...left.children].forEach((el, i) => {
          el.classList.add('hero-in');
          el.style.animationDelay = (0.1 + i * 0.12) + 's';
        });
        if (right.children[0]) right.children[0].classList.add('bus-in');
        if (right.children[1]) right.children[1].classList.add('badge-in');

        // count-up stats
        left.querySelectorAll('.divide-x p.font-heading').forEach((p) => {
          const node = p.firstChild;
          if (!node || node.nodeType !== 3) return;
          const m = node.textContent.trim().match(/^([\d.]+)(.*)$/);
          if (!m) return;
          const target = parseFloat(m[1]);
          const dec = (m[1].split('.')[1] || '').length;
          const suffix = m[2];
          node.textContent = (0).toFixed(dec) + suffix;
          const start = performance.now() + 900, dur = 1500;
          const tick = (now) => {
            const t = Math.min(Math.max((now - start) / dur, 0), 1);
            const e = 1 - Math.pow(1 - t, 3);
            node.textContent = (target * e).toFixed(dec) + suffix;
            if (t < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      } else {
        // inner-page banner
        const bg = hero.querySelector('img.absolute');
        if (bg) bg.classList.add('kenburns');
        const inner = hero.querySelector('.relative.z-10');
        if (inner) [...inner.children].forEach((el, i) => {
          el.classList.add('hero-in');
          el.style.animationDelay = (0.1 + i * 0.15) + 's';
        });
      }
    }

    // ----- Scroll reveal setup -----
    const hasRevealAncestor = (el) => !!(el.parentElement && el.parentElement.closest('.reveal'));
    const mark = (el, dir, delay) => {
      if (!el || el.classList.contains('reveal')) return;
      el.classList.add('reveal', 'reveal-' + dir);
      if (delay) { el.style.transitionDelay = delay + 'ms'; el.dataset.delay = delay; }
    };
    const scope = [...main.querySelectorAll('section')].slice(1);
    const footer = document.querySelector('footer');
    const scopes = footer ? [...scope, footer] : scope;

    scopes.forEach((sec) => {
      // grids: split layouts slide from sides, card grids stagger up
      sec.querySelectorAll('.grid').forEach((g) => {
        if (hasRevealAncestor(g) || g.closest('.reveal')) return;
        const kids = [...g.children].filter((k) => !k.matches('span, script'));
        const split = kids.length === 2 && /(md|lg):grid-cols-2/.test(g.className) && !/grid-cols-[34]/.test(g.className);
        kids.forEach((k, i) => {
          if (split) mark(k, i === 0 ? 'left' : 'right', 0);
          else mark(k, 'up', (i % 4) * 120);
        });
      });
      // headings
      sec.querySelectorAll('p.uppercase').forEach((el) => { if (!el.closest('.reveal')) mark(el, 'up', 0); });
      sec.querySelectorAll('h2').forEach((el) => { if (!el.closest('.reveal')) mark(el, 'up', 100); });
      sec.querySelectorAll('h2 + p').forEach((el) => { if (!el.closest('.reveal')) mark(el, 'up', 200); });
      // figures, tables, button rows
      sec.querySelectorAll('figure, .overflow-x-auto, .flex-nowrap, .text-center > a').forEach((el) => {
        if (!el.closest('.reveal')) mark(el, el.matches('figure') ? 'zoom' : 'up', 0);
      });
      sec.querySelectorAll('.mt-10.text-center, .mt-8.text-center, ul.flex-wrap').forEach((el) => {
        if (!el.closest('.reveal')) mark(el, 'up', 0);
      });
      // list items stagger in individually
      sec.querySelectorAll('ul.space-y-3, ul.space-y-4').forEach((ul) => {
        [...ul.children].forEach((li, i) => mark(li, 'li', i * 90));
      });
    });

    // ----- Observer -----
    const show = (el) => {
      el.classList.add('in');
      const d = parseInt(el.dataset.delay || '0', 10);
      // clear delay afterwards so hover transitions stay instant
      setTimeout(() => { el.style.transitionDelay = ''; }, d + 1000);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting || en.boundingClientRect.top < 0) {
          show(en.target);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

    // float the "10+ Years" badge on About
    document.querySelectorAll('.absolute.bg-brand.rounded-xl.shadow-lg').forEach((el) => el.classList.add('float-slow'));

    // re-animate vehicle cards when the fleet filter changes
    document.querySelectorAll('.filter-btn').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('.vehicle-card:not(.is-hidden)').forEach((c, i) => {
        c.classList.remove('card-pop'); void c.offsetWidth;
        c.style.animationDelay = (i * 60) + 'ms';
        c.classList.add('card-pop');
      });
    }));
  } else if (main) {
    // reduced motion: nothing hidden
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
});
