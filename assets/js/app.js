/* =========================================================
   Wedding Invitation — interaction & effects
   Edit CONFIG below to personalise the invitation.
   ========================================================= */
(() => {
  'use strict';

  /* -------------------------------------------------------
     1. 可编辑信息
     姓名、日期、地点改这里即可；页面上的日期会自动换算。
     ------------------------------------------------------- */
  const CONFIG = {
    groom: '周晨涛',
    bride: '杜镓妍',
    dateISO: '2027-02-21T17:58:00+08:00',   // 婚礼开始时间（带时区）
    timeZone: 'Asia/Shanghai',
    venue: '南海樽鲜（温州商会大厦店）',
    venueShort: '平湖 · 南海樽鲜',
    venueNote: '平湖市当湖街道胜利路温州商会大厦C幢',
    addressCopy: '平湖市南海樽鲜（温州商会大厦店），平湖市当湖街道胜利路温州商会大厦C幢',
    amapUrl: 'https://uri.amap.com/navigation?to=121.0225738,30.6778696,%E5%B9%B3%E6%B9%96%E5%B8%82%E5%8D%97%E6%B5%B7%E6%A8%BD%E9%B2%9C%28%E6%B8%A9%E5%B7%9E%E5%95%86%E4%BC%9A%E5%A4%A7%E5%8E%A6%E5%BA%97%29&mode=car&policy=1&src=wedding-invitation&coordinate=gaode&callnative=1'
  };

  /* -------------------------------------------------------
     2. 基础工具
     ------------------------------------------------------- */
  const root = document.documentElement;
  const site = document.getElementById('site');
  const intro = document.getElementById('intro');
  const openBtn = document.getElementById('openInvite');
  const skipBtn = document.getElementById('skipIntro');
  const musicBtn = document.getElementById('musicToggle');
  const toastEl = document.getElementById('toast');
  const progressBar = document.getElementById('progressBar');
  const siteHeader = document.getElementById('siteHeader');
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let reduceMotion = reduceQuery.matches;
  let toastTimer = 0;

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const pad = (value) => String(value).padStart(2, '0');
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const setInert = (element, value) => {
    if ('inert' in element) element.inert = value;
    if (value) element.setAttribute('inert', '');
    else element.removeAttribute('inert');
  };
  const setText = (key, value) => {
    $$(`[data-text="${key}"]`).forEach((node) => { node.textContent = value; });
  };
  const showToast = (message, duration = 3400) => {
    window.clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), duration);
  };

  /* -------------------------------------------------------
     3. 日期与文案自动填充
     ------------------------------------------------------- */
  const CN_DIGITS = '〇一二三四五六七八九';
  const WEEKDAY_FIX = { '周日': '星期日', '周一': '星期一', '周二': '星期二', '周三': '星期三', '周四': '星期四', '周五': '星期五', '周六': '星期六' };

  function chineseNumber(value) {
    const n = Math.abs(Math.trunc(value));
    if (n === 0) return '〇';
    if (n <= 10) return n === 10 ? '十' : CN_DIGITS[n];
    if (n < 20) return '十' + CN_DIGITS[n % 10];
    if (n < 100) {
      const tens = Math.floor(n / 10);
      const ones = n % 10;
      return CN_DIGITS[tens] + '十' + (ones ? CN_DIGITS[ones] : '');
    }
    return String(n);
  }

  function chineseYear(year) {
    return String(year).split('').map((digit) => CN_DIGITS[Number(digit)] || digit).join('');
  }

  function chineseTime(hour, minute) {
    let period = '上午';
    if (hour < 5) period = '凌晨';
    else if (hour < 8) period = '清晨';
    else if (hour < 12) period = '上午';
    else if (hour === 12) period = '中午';
    else if (hour < 18) period = '下午';
    else period = '晚上';
    const h = hour % 12 || 12;
    const m = minute === 0 ? '整' : (minute < 10 ? '零' + chineseNumber(minute) : chineseNumber(minute)) + '分';
    return `${period}${chineseNumber(h)}时${m}`;
  }

  function getZonedParts(date, timeZone) {
    const formatter = new Intl.DateTimeFormat('zh-CN', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      weekday: 'long'
    });
    const parts = {};
    formatter.formatToParts(date).forEach(({ type, value }) => {
      if (type !== 'literal') parts[type] = value;
    });
    return parts;
  }

  let weddingDate = new Date(CONFIG.dateISO);
  if (Number.isNaN(weddingDate.getTime())) {
    console.warn('CONFIG.dateISO 格式有误，已使用默认婚期。');
    weddingDate = new Date('2027-02-21T17:58:00+08:00');
  }

  const dateParts = getZonedParts(weddingDate, CONFIG.timeZone);
  const year = Number(dateParts.year);
  const month = Number(dateParts.month);
  const day = Number(dateParts.day);
  let hour = Number(dateParts.hour);
  if (hour === 24) hour = 0;
  const minute = Number(dateParts.minute);
  let weekday = dateParts.weekday || '';
  weekday = WEEKDAY_FIX[weekday] || weekday;

  const arrivalDate = new Date(weddingDate.getTime() - 60 * 60 * 1000);
  const arrivalParts = getZonedParts(arrivalDate, CONFIG.timeZone);
  let arrivalHour = Number(arrivalParts.hour);
  if (arrivalHour === 24) arrivalHour = 0;

  const dateInfo = {
    year: String(year),
    month: pad(month),
    day: pad(day),
    dateShort: `${year}.${pad(month)}.${pad(day)}`,
    dateCN: `${chineseYear(year)}年${chineseNumber(month)}月${chineseNumber(day)}日`,
    weekday,
    timeShort: `${pad(hour)}:${pad(minute)}`,
    timeCN: chineseTime(hour, minute),
    arrival: `${pad(arrivalHour)}:${pad(Number(arrivalParts.minute))}`
  };

  Object.entries({
    groom: CONFIG.groom,
    bride: CONFIG.bride,
    venue: CONFIG.venue,
    venueNote: CONFIG.venueNote,
    venueShort: CONFIG.venueShort,
    addressCopy: CONFIG.addressCopy,
    ...dateInfo
  }).forEach(([key, value]) => setText(key, value));

  // 高德地图导航链接（配置集中在 CONFIG.amapUrl，页面上的入口同步更新）
  $$('[data-map-link]').forEach((link) => {
    link.href = CONFIG.amapUrl;
  });

  /* -------------------------------------------------------
     4. 婚礼倒计时
     ------------------------------------------------------- */
  const countdownLabel = document.getElementById('countdownLabel');
  const countdownUnits = {
    days: $('[data-count="days"]'),
    hours: $('[data-count="hours"]'),
    minutes: $('[data-count="minutes"]'),
    seconds: $('[data-count="seconds"]')
  };
  const countdownTarget = weddingDate.getTime();

  function updateCountdown() {
    let diff = countdownTarget - Date.now();
    if (diff <= 0) {
      if (countdownLabel) countdownLabel.textContent = '良辰已至 · 期待与你相见';
      Object.values(countdownUnits).forEach((node) => {
        if (node) node.textContent = '00';
      });
      return;
    }
    const days = Math.floor(diff / 86400000);
    diff -= days * 86400000;
    const hours = Math.floor(diff / 3600000);
    diff -= hours * 3600000;
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff - minutes * 60000) / 1000);
    if (countdownUnits.days) countdownUnits.days.textContent = days >= 100 ? String(days) : pad(days);
    if (countdownUnits.hours) countdownUnits.hours.textContent = pad(hours);
    if (countdownUnits.minutes) countdownUnits.minutes.textContent = pad(minutes);
    if (countdownUnits.seconds) countdownUnits.seconds.textContent = pad(seconds);
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  /* -------------------------------------------------------
     5. 标题逐字动画
     ------------------------------------------------------- */
  $$('[data-split]').forEach((line) => {
    const text = line.textContent.trim();
    line.textContent = '';
    line.setAttribute('aria-hidden', 'true');
    Array.from(text).forEach((char, index) => {
      const span = document.createElement('span');
      span.className = 'char';
      span.setAttribute('aria-hidden', 'true');
      span.style.setProperty('--i', index);
      span.textContent = char === ' ' ? '\u00A0' : char;
      line.appendChild(span);
    });
  });

  /* -------------------------------------------------------
     6. 滚动显现
     ------------------------------------------------------- */
  const revealTargets = $$('.reveal, .reveal-img, .split-heading');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealTargets.forEach((element) => revealObserver.observe(element));
  } else {
    revealTargets.forEach((element) => element.classList.add('is-visible'));
  }

  /* -------------------------------------------------------
     7. 开场：火漆信封
     ------------------------------------------------------- */
  const initialHash = window.location.hash;
  let introDone = false;
  let openingStarted = false;
  let openTimer = 0;
  let hideTimer = 0;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  root.classList.add('is-locked');
  setInert(site, true);
  site.setAttribute('aria-hidden', 'true');

  function afterOpen() {
    root.classList.remove('is-locked');
    const main = document.querySelector('main');
    if (main) {
      main.setAttribute('tabindex', '-1');
      main.focus({ preventScroll: true });
    }
    if (initialHash && initialHash.length > 1) {
      const target = document.getElementById(initialHash.slice(1));
      if (target) {
        window.setTimeout(() => target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }), 120);
      }
    }
    updateScroll();
  }

  function activateSite() {
    if (introDone) return;
    introDone = true;
    setInert(site, false);
    site.removeAttribute('aria-hidden');
    site.classList.add('is-revealed');
  }

  function finishIntro(immediate) {
    window.clearTimeout(openTimer);
    window.clearTimeout(hideTimer);
    openingStarted = false;
    if (!intro.classList.contains('is-leaving') && !immediate) intro.classList.add('is-leaving');
    activateSite();
    intro.setAttribute('aria-hidden', 'true');
    setInert(intro, true);
    if (immediate) {
      intro.hidden = true;
      afterOpen();
      return;
    }
    hideTimer = window.setTimeout(() => {
      intro.hidden = true;
      afterOpen();
    }, 1180);
  }

  function startOpening({ instant = false, withMusic = true } = {}) {
    if (introDone || intro.hidden || (openingStarted && !instant)) return;
    if (withMusic) music.enable();
    if (instant || reduceMotion) {
      finishIntro(true);
      return;
    }
    openingStarted = true;
    intro.classList.add('is-opening');
    openTimer = window.setTimeout(() => finishIntro(false), 700);
  }

  openBtn.addEventListener('click', () => {
    // Resume audio inside the user gesture for mobile browsers.
    music.enable();
    startOpening({ instant: false, withMusic: false });
  });

  skipBtn.addEventListener('click', () => {
    window.clearTimeout(openTimer);
    window.clearTimeout(hideTimer);
    startOpening({ instant: true, withMusic: false });
  });

  // Put keyboard focus on the seal so Enter / Space opens the invitation.
  window.setTimeout(() => {
    if (!introDone && !openingStarted) {
      const active = document.activeElement;
      if (!active || active === document.body) openBtn.focus({ preventScroll: true });
    }
  }, 900);

  /* -------------------------------------------------------
     8. 花瓣与金粉画布
     ------------------------------------------------------- */
  class PetalField {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.colors = ['#f7eee2', '#ecd8ca', '#dfb9ac', '#e8d2ab', '#fbf5ec', '#cdb694'];
      this.ambient = [];
      this.bursts = [];
      this.dpr = 1;
      this.width = 0;
      this.height = 0;
      this.last = performance.now();
      this.raf = 0;
      this.running = false;
      this.resizeTimer = 0;
      this.frame = this.frame.bind(this);
      this.onResize = this.onResize.bind(this);
      this.onVisibility = this.onVisibility.bind(this);
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.last = performance.now();
      window.addEventListener('resize', this.onResize);
      document.addEventListener('visibilitychange', this.onVisibility);
      this.resize();
      this.raf = requestAnimationFrame(this.frame);
    }

    stop() {
      this.running = false;
      cancelAnimationFrame(this.raf);
      window.removeEventListener('resize', this.onResize);
      document.removeEventListener('visibilitychange', this.onVisibility);
      if (this.ctx) this.ctx.clearRect(0, 0, this.width, this.height);
    }

    onResize() {
      window.clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => this.resize(), 160);
    }

    onVisibility() {
      if (document.hidden) {
        cancelAnimationFrame(this.raf);
        this.running = false;
      } else if (!this.running) {
        this.running = true;
        this.last = performance.now();
        this.raf = requestAnimationFrame(this.frame);
      }
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.makeAmbient();
    }

    makeAmbient() {
      const count = this.width < 640 ? 8 : this.width < 1024 ? 14 : 20;
      this.ambient = Array.from({ length: count }, () => this.newAmbient(true));
    }

    newAmbient(spread = false) {
      const dot = Math.random() < 0.14;
      return {
        x: Math.random() * this.width,
        y: spread ? Math.random() * this.height : -24 - Math.random() * 80,
        vx: (Math.random() - 0.5) * 0.016,
        vy: 0.018 + Math.random() * 0.045,
        size: dot ? 2 + Math.random() * 2.2 : 4.5 + Math.random() * 7.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.0011,
        sway: 12 + Math.random() * 24,
        swaySpeed: 0.00045 + Math.random() * 0.00070,
        phase: Math.random() * Math.PI * 2,
        flutterSpeed: 0.0008 + Math.random() * 0.0012,
        alpha: 0.15 + Math.random() * 0.33,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        kind: dot ? 'dot' : 'petal'
      };
    }

    burst(x, y, count = 36) {
      if (!this.width || !this.height) return;
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.10 + Math.random() * 0.46;
        const life = 2300 + Math.random() * 2100;
        const spark = Math.random() < 0.26;
        this.bursts.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.14,
          gravity: 0.00040 + Math.random() * 0.00020,
          drag: 0.992,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.006,
          size: spark ? 2.5 + Math.random() * 3 : 6 + Math.random() * 8,
          alpha: 0.58 + Math.random() * 0.32,
          color: this.colors[Math.floor(Math.random() * this.colors.length)] || '#f4e3c7',
          kind: spark ? 'spark' : 'petal',
          life,
          maxLife: life,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    frame(now) {
      if (!this.running) return;
      const dt = Math.min(36, Math.max(0, now - this.last));
      this.last = now;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // ambient petals
      for (let i = 0; i < this.ambient.length; i += 1) {
        const p = this.ambient[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpeed * dt;
        if (p.y > this.height + 40 || p.x < -80 || p.x > this.width + 80) {
          this.ambient[i] = this.newAmbient(false);
          continue;
        }
        const swayX = Math.sin(now * p.swaySpeed + p.phase) * p.sway;
        this.drawPetal(ctx, p, p.x + swayX, p.y, now);
      }

      // celebration petals
      for (let i = this.bursts.length - 1; i >= 0; i -= 1) {
        const p = this.bursts[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.bursts.splice(i, 1);
          continue;
        }
        const drag = Math.pow(p.drag, dt / 16.67);
        p.vx *= drag;
        p.vy = p.vy * drag + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpeed * dt;
        const fade = clamp(p.life / 650, 0, 1);
        const fadeIn = clamp((p.maxLife - p.life) / 160, 0, 1);
        this.drawPetal(ctx, p, p.x, p.y, now, p.alpha * fade * fadeIn);
      }

      this.raf = requestAnimationFrame(this.frame);
    }

    drawPetal(ctx, p, x, y, now, alphaOverride) {
      const alpha = alphaOverride === undefined ? p.alpha : alphaOverride;
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;

      if (p.kind === 'dot' || p.kind === 'spark') {
        const glow = p.kind === 'spark' ? (Math.sin(now * 0.006 + p.phase) * 0.35 + 0.65) : 0.8;
        ctx.globalAlpha = alpha * glow;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (p.kind === 'spark' ? 0.55 : 0.5), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      const flutter = Math.cos(now * p.flutterSpeed + p.phase);
      ctx.rotate(p.rot);
      ctx.scale(0.54 + Math.abs(flutter) * 0.46, 1);
      const s = p.size;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.86, -s * 0.48, s * 0.76, s * 0.58, 0, s);
      ctx.bezierCurveTo(-s * 0.76, s * 0.58, -s * 0.86, -s * 0.48, 0, -s);
      ctx.fill();
      ctx.globalAlpha = alpha * 0.35;
      ctx.strokeStyle = '#8d6d50';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.62);
      ctx.quadraticCurveTo(s * 0.10, 0, 0, s * 0.62);
      ctx.stroke();
      ctx.restore();
    }
  }

  let petals = null;
  function ensurePetals() {
    if (!petals) {
      const canvas = document.getElementById('fxCanvas');
      if (!canvas || !canvas.getContext) return;
      petals = new PetalField(canvas);
    }
    if (!reduceMotion) petals.start();
    else petals.stop();
  }
  if (!reduceMotion) ensurePetals();

  /* -------------------------------------------------------
     9. 背景音乐 · “Heartwarming” by Kevin MacLeod (CC BY 4.0)
     ------------------------------------------------------- */
  class BackgroundMusic {
    constructor(button, audio) {
      this.button = button;
      this.audio = audio;
      this.on = false;
      this.targetVolume = 0.70;
      this.fadeRaf = 0;
      if (this.audio) {
        try { this.audio.volume = 0; } catch (error) { /* iOS ignores volume writes */ }
        this.audio.addEventListener('error', () => {
          this.on = false;
          this.updateUI();
        });
      }
      button.addEventListener('click', () => this.toggle());
    }

    updateUI() {
      this.button.classList.toggle('is-on', this.on);
      this.button.setAttribute('aria-pressed', String(this.on));
      this.button.title = this.on ? '关闭背景音乐' : '开启背景音乐';
    }

    fadeTo(value, duration = 800, done) {
      if (!this.audio) return;
      cancelAnimationFrame(this.fadeRaf);
      const from = Number(this.audio.volume) || 0;
      const start = performance.now();
      const delta = value - from;
      if (duration <= 0) {
        try { this.audio.volume = value; } catch (error) { /* ignore */ }
        if (typeof done === 'function') done();
        return;
      }
      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        try { this.audio.volume = clamp(from + delta * eased, 0, 1); } catch (error) { /* ignore */ }
        if (progress < 1) {
          this.fadeRaf = requestAnimationFrame(step);
        } else if (typeof done === 'function') {
          done();
        }
      };
      this.fadeRaf = requestAnimationFrame(step);
    }

    async enable() {
      if (!this.audio) return;
      if (this.on && !this.audio.paused) return;
      try {
        if (!this.on) {
          try { this.audio.volume = 0; } catch (error) { /* ignore */ }
        }
        await this.audio.play();
        this.on = true;
        this.fadeTo(this.targetVolume, 1300);
        this.updateUI();
      } catch (error) {
        this.on = false;
        this.updateUI();
      }
    }

    toggle() {
      if (!this.audio) return;
      if (this.on) {
        this.on = false;
        this.updateUI();
        this.fadeTo(0, 450, () => {
          if (!this.on) this.audio.pause();
        });
      } else {
        this.enable();
      }
    }
  }

  const music = new BackgroundMusic(musicBtn, document.getElementById('bgMusic'));

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && music.on && music.audio && music.audio.paused) {
      music.audio.play().catch(() => {});
    }
  });

  /* -------------------------------------------------------
     10. 顶部进度、导航、视差
     ------------------------------------------------------- */
  const parallaxItems = $$('[data-parallax]');
  let scrollQueued = false;

  function updateParallax() {
    if (reduceMotion) {
      parallaxItems.forEach((image) => { image.style.transform = ''; });
      return;
    }
    const vh = window.innerHeight;
    parallaxItems.forEach((image) => {
      const host = image.parentElement;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      if (rect.bottom < -140 || rect.top > vh + 140) return;
      const speed = Number(image.dataset.parallax) || 0;
      const center = rect.top + rect.height / 2;
      const maxShift = Math.max(0, (image.offsetHeight - rect.height) / 2 - 3);
      const shift = clamp(-(center - vh / 2) * speed, -maxShift, maxShift);
      image.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
    });
  }

  function updateScroll() {
    const y = window.scrollY || window.pageYOffset || 0;
    const max = Math.max(1, root.scrollHeight - window.innerHeight);
    const progress = clamp(y / max, 0, 1);
    progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    siteHeader.classList.toggle('is-scrolled', y > 26);
    updateParallax();
  }

  function requestScrollUpdate() {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(() => {
      scrollQueued = false;
      updateScroll();
    });
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  updateScroll();

  // 当前栏目高亮
  const navLinks = new Map($$('.nav a[data-nav]').map((link) => [link.dataset.nav, link]));
  const sectionIds = ['invitation', 'story', 'details', 'moments', 'finale'];
  function setActiveSection(id) {
    navLinks.forEach((link, key) => {
      const active = key === id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      });
    }, { rootMargin: '-44% 0px -51% 0px', threshold: 0 });
    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }

  const toTopBtn = document.getElementById('toTop');
  if (toTopBtn) {
    toTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* -------------------------------------------------------
     11. 首屏照片与光晕的指针跟随
     ------------------------------------------------------- */
  const hero = document.querySelector('.hero');
  if (hero && hoverFine) {
    let heroQueued = false;
    hero.addEventListener('pointermove', (event) => {
      if (reduceMotion || heroQueued) return;
      heroQueued = true;
      const rect = hero.getBoundingClientRect();
      const px = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      const py = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
      window.requestAnimationFrame(() => {
        heroQueued = false;
        hero.style.setProperty('--px', px.toFixed(3));
        hero.style.setProperty('--py', py.toFixed(3));
      });
    });
    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--px', '0');
      hero.style.setProperty('--py', '0');
    });
  }

  const cursorGlow = document.getElementById('cursorGlow');
  if (cursorGlow && hoverFine && !reduceMotion) {
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let glowX = targetX;
    let glowY = targetY;
    let glowRaf = 0;

    const moveGlow = () => {
      glowX += (targetX - glowX) * 0.085;
      glowY += (targetY - glowY) * 0.085;
      cursorGlow.style.transform = `translate3d(${glowX.toFixed(1)}px, ${glowY.toFixed(1)}px, 0)`;
      glowRaf = window.requestAnimationFrame(moveGlow);
    };
    window.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      targetX = event.clientX;
      targetY = event.clientY;
      cursorGlow.classList.add('is-active');
      if (!glowRaf) glowRaf = window.requestAnimationFrame(moveGlow);
    }, { passive: true });
    document.addEventListener('mouseleave', () => {
      cursorGlow.classList.remove('is-active');
    });
  }

  /* -------------------------------------------------------
     12. 3D 倾斜
     ------------------------------------------------------- */
  if (hoverFine) {
    $$('[data-tilt]').forEach((element) => {
      element.addEventListener('pointermove', (event) => {
        if (reduceMotion) return;
        const rect = element.getBoundingClientRect();
        const x = clamp((event.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
        const y = clamp((event.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
        element.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
        element.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
      });
      element.addEventListener('pointerleave', () => {
        element.style.setProperty('--rx', '0deg');
        element.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* -------------------------------------------------------
     13. 照片灯箱
     ------------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCount = document.getElementById('lightboxCount');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const triggerEls = $$('[data-lightbox]');
  const slides = triggerEls.map((trigger) => ({
    src: trigger.getAttribute('href'),
    caption: trigger.dataset.caption || '',
    alt: trigger.dataset.alt || ''
  }));
  let lightboxOpen = false;
  let lightboxIndex = 0;
  let lightboxReturnFocus = null;

  function showSlide(index, animate = true) {
    if (!slides.length) return;
    lightboxIndex = (index + slides.length) % slides.length;
    const slide = slides[lightboxIndex];
    lightboxImg.classList.remove('is-swapping');
    lightboxImg.src = slide.src;
    lightboxImg.alt = slide.alt;
    lightboxCaption.textContent = slide.caption;
    lightboxCount.textContent = `${pad(lightboxIndex + 1)} / ${pad(slides.length)}`;
    if (animate) {
      // Restart the small fade/scale animation.
      void lightboxImg.offsetWidth;
      lightboxImg.classList.add('is-swapping');
    }
  }

  function openLightbox(index) {
    if (lightboxOpen) return;
    lightboxOpen = true;
    lightboxReturnFocus = document.activeElement;
    showSlide(index, false);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    setInert(lightbox, false);
    root.classList.add('is-locked');
    setInert(site, true);
    window.setTimeout(() => lightboxClose.focus({ preventScroll: true }), 30);
  }

  function closeLightbox() {
    if (!lightboxOpen) return;
    lightboxOpen = false;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    setInert(lightbox, true);
    root.classList.remove('is-locked');
    setInert(site, false);
    if (lightboxReturnFocus && typeof lightboxReturnFocus.focus === 'function') {
      lightboxReturnFocus.focus({ preventScroll: true });
    }
  }

  triggerEls.forEach((trigger, index) => {
    trigger.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openLightbox(index);
    });
  });
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => showSlide(lightboxIndex - 1));
  lightboxNext.addEventListener('click', () => showSlide(lightboxIndex + 1));
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (event) => {
    if (!lightboxOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeLightbox();
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showSlide(lightboxIndex - 1);
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      showSlide(lightboxIndex + 1);
      return;
    }
    if (event.key === 'Tab') {
      const focusables = [lightboxClose, lightboxPrev, lightboxNext];
      const current = focusables.indexOf(document.activeElement);
      if (current === -1) {
        event.preventDefault();
        focusables[0].focus();
      } else if (event.shiftKey && current === 0) {
        event.preventDefault();
        focusables[focusables.length - 1].focus();
      } else if (!event.shiftKey && current === focusables.length - 1) {
        event.preventDefault();
        focusables[0].focus();
      }
    }
  });

  /* -------------------------------------------------------
     14. 保存到日历 / 分享 / 收下喜悦
     ------------------------------------------------------- */
  function icsEscape(value) {
    return String(value).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  }
  function icsDate(date) {
    return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  }
  function buildICS() {
    const start = weddingDate;
    const end = new Date(start.getTime() + 2.5 * 60 * 60 * 1000);
    const now = new Date();
    const location = [CONFIG.venue, CONFIG.venueNote].filter(Boolean).join('，');
    const description = [
      '诚邀您共赴我们的婚礼，见证这一刻的欢喜。',
      `婚期：${dateInfo.dateCN}（${dateInfo.weekday}）${dateInfo.timeCN}`,
      `地点：${location}`
    ].join('\n');
    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Wedding Invitation//CN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:wedding-${start.getTime()}@wedding-invitation`,
      `DTSTAMP:${icsDate(now)}`,
      `DTSTART:${icsDate(start)}`,
      `DTEND:${icsDate(end)}`,
      `SUMMARY:${icsEscape(`婚礼邀请 · ${CONFIG.groom} & ${CONFIG.bride}`)}`,
      `LOCATION:${icsEscape(location)}`,
      `DESCRIPTION:${icsEscape(description)}`,
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      'DESCRIPTION:婚礼提醒',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
  }

  const calendarBtn = document.getElementById('addToCalendar');
  if (calendarBtn) {
    calendarBtn.addEventListener('click', () => {
      const blob = new Blob(['\ufeff' + buildICS()], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'wedding-invitation.ics';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast('婚期已保存，期待在平湖与你相见。');
    });
  }

  function copyText(text) {
    const legacyCopy = () => new Promise((resolve, reject) => {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        const ok = document.execCommand('copy');
        textarea.remove();
        if (ok) resolve();
        else reject(new Error('copy-failed'));
      } catch (error) {
        textarea.remove();
        reject(error);
      }
    });
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(legacyCopy);
    }
    return legacyCopy();
  }

  $$('[data-copy-address]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await copyText(CONFIG.addressCopy);
        showToast('地址已复制，可粘贴到高德地图或聊天中。');
      } catch (error) {
        showToast('复制失败，请长按地址手动复制。');
      }
    });
  });

  const shareBtn = document.getElementById('shareBtn');
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const shareData = {
        title: `${CONFIG.groom} & ${CONFIG.bride} · 婚礼请柬`,
        text: `${dateInfo.dateShort}，诚邀您共赴我们的婚礼。`,
        url: window.location.href.split('#')[0]
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          showToast('谢谢你，把这份喜悦分享出去。');
          return;
        } catch (error) {
          if (error && error.name === 'AbortError') return;
        }
      }
      try {
        await copyText(shareData.url);
        showToast('请柬链接已复制，去分享这份喜悦吧。');
      } catch (error) {
        showToast('请复制浏览器地址，把这份喜悦分享给重要的人。');
      }
    });
  }

  const celebrateBtn = document.getElementById('celebrateBtn');
  if (celebrateBtn) {
    celebrateBtn.addEventListener('click', () => {
      celebrateBtn.classList.add('is-done');
      const label = celebrateBtn.querySelector('.btn__label');
      if (label) label.textContent = '愿欢喜常伴';
      const rect = celebrateBtn.getBoundingClientRect();
      if (petals && !reduceMotion) petals.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 50);
      showToast('愿这份欢喜，也与你同在。');
    });
  }

  /* -------------------------------------------------------
     15. 动效偏好变化时同步
     ------------------------------------------------------- */
  const handleMotionPreference = (event) => {
    reduceMotion = event.matches;
    if (reduceMotion) {
      if (petals) petals.stop();
      parallaxItems.forEach((image) => { image.style.transform = ''; });
      $$('[data-tilt]').forEach((element) => {
        element.style.setProperty('--rx', '0deg');
        element.style.setProperty('--ry', '0deg');
      });
    } else {
      ensurePetals();
      updateScroll();
    }
  };
  if (typeof reduceQuery.addEventListener === 'function') reduceQuery.addEventListener('change', handleMotionPreference);
  else if (typeof reduceQuery.addListener === 'function') reduceQuery.addListener(handleMotionPreference);

  // Refresh geometry once web fonts finish loading.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => window.requestAnimationFrame(updateScroll)).catch(() => {});
  }
})();
