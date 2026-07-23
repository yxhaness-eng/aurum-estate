'use strict';

const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Прелоадер и появление героя ---------- */
  const preloader = $('#preloader');
  const finishLoad = () => {
    document.body.classList.add('loaded');
    preloader.classList.add('done');
    setTimeout(() => preloader.remove(), 1200);
  };
  window.addEventListener('load', () => setTimeout(finishLoad, 500));
  setTimeout(finishLoad, 2800); // страховка

  /* ---------- Скролл: шапка, прогресс, параллакс, «наверх» ---------- */
  const header    = $('#header');
  const progress  = $('#progress');
  const toTop     = $('#toTop');
  const heroMedia = $('#heroMedia');
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 700);

    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';

    if (y < innerHeight && heroMedia) {
      heroMedia.style.transform = `translateY(${y * 0.25}px)`;
    }
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { onScroll(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Мобильное меню ---------- */
  const burger = $('#burger');
  burger.addEventListener('click', () => document.body.classList.toggle('menu-open'));
  $$('.m-nav a, .m-phone').forEach(a =>
    a.addEventListener('click', () => document.body.classList.remove('menu-open'))
  );

  /* ---------- Появление секций ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.transitionDelay = (e.target.dataset.delay || 0) + 'ms';
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal]').forEach(el => io.observe(el));

  /* ---------- Анимированные счётчики ---------- */
  const easeOut = p => 1 - Math.pow(1 - p, 3);
  const animateCount = el => {
    const target = +el.dataset.count;
    const dur = 1900;
    const start = performance.now();
    const step = t => {
      const p = Math.min(1, (t - start) / dur);
      el.textContent = Math.round(target * easeOut(p)).toLocaleString('ru-RU');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const counterIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { animateCount(e.target); counterIO.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach(el => counterIO.observe(el));

  /* ---------- Вкладки поиска ---------- */
  $$('.tab').forEach(tab => tab.addEventListener('click', () => {
    $$('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
  }));

  /* ---------- Уведомления ---------- */
  const toast = $('#toast');
  const toastText = $('#toastText');
  let toastTimer;
  const showToast = msg => {
    toastText.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
  };

  /* ---------- Форма поиска ---------- */
  $('#searchForm').addEventListener('submit', e => {
    e.preventDefault();
    showToast('По вашему запросу найдено 24 резиденции в закрытом портфеле');
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- Избранное ---------- */
  document.addEventListener('click', e => {
    const fav = e.target.closest('.fav');
    if (!fav) return;
    const on = fav.classList.toggle('active');
    showToast(on ? 'Резиденция добавлена в избранное' : 'Удалено из избранного');
  });

  /* ---------- Слайдер отзывов ---------- */
  const slides  = $$('.rev-slide');
  const author  = $('#revAuthor');
  const avatar  = $('#revAvatar');
  const nameEl  = $('#revName');
  const roleEl  = $('#revRole');
  const dealEl  = $('#revDeal');
  const curEl   = $('#revCur');
  const bar     = $('#revBar');
  const revArea = $('#revArea');
  const DUR = 6500;
  let cur = 0, timer = null;

  const restartBar = () => {
    bar.classList.remove('run');
    void bar.offsetWidth; // перезапуск анимации
    bar.classList.add('run');
  };

  const show = i => {
    slides[cur].classList.remove('active');
    cur = (i + slides.length) % slides.length;
    const s = slides[cur];
    s.classList.add('active');
    curEl.textContent = String(cur + 1).padStart(2, '0');

    author.style.opacity = 0;
    setTimeout(() => {
      avatar.src = s.dataset.avatar;
      avatar.alt = s.dataset.name;
      nameEl.textContent = s.dataset.name;
      roleEl.textContent = s.dataset.role;
      dealEl.textContent = s.dataset.deal;
      author.style.opacity = 1;
    }, 260);
  };

  const next = () => { show(cur + 1); restartBar(); };
  const prev = () => { show(cur - 1); restartBar(); };

  const play = () => { stop(); timer = setInterval(next, DUR); restartBar(); };
  const stop = () => { if (timer) clearInterval(timer); };

  $('#revNext').addEventListener('click', () => { next(); play(); });
  $('#revPrev').addEventListener('click', () => { prev(); play(); });
  revArea.addEventListener('mouseenter', stop);
  revArea.addEventListener('mouseleave', play);
  play();

  /* ---------- Форма заявки ---------- */
  const form = $('#contactForm');
  const formBody = $('#formBody');
  const formDone = $('#formDone');
  const submitBtn = $('#submitBtn');

  // снятие ошибки при вводе
  form.addEventListener('input', e => {
    const wrap = e.target.closest('.field-f, .check');
    if (wrap) wrap.classList.remove('error');
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;

    $$('[required]', form).forEach(el => {
      const wrap = el.closest('.field-f, .check');
      const bad = el.type === 'checkbox' ? !el.checked : !el.value.trim();
      if (bad) { ok = false; if (wrap) wrap.classList.add('error'); }
    });

    const phone = $('#fPhone');
    if (phone.value.trim() && !/^[\d\s()+-]{10,}$/.test(phone.value.trim())) {
      ok = false;
      phone.closest('.field-f').classList.add('error');
    }

    if (!ok) { showToast('Пожалуйста, заполните обязательные поля'); return; }

    submitBtn.classList.add('loading');
    submitBtn.textContent = 'Отправляем…';

    setTimeout(() => {
      formBody.style.display = 'none';
      formDone.classList.add('show');
      showToast('Заявка отправлена — брокер свяжется с вами в течение 15 минут');
    }, 1200);
  });

  /* ---------- Подписка в подвале ---------- */
  $('#subForm').addEventListener('submit', e => {
    e.preventDefault();
    e.target.reset();
    showToast('Спасибо! Вы подписаны на закрытый дайджест Aurum Estate');
  });
});