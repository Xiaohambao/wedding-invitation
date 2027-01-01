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
    venueAddress: '平湖市当湖街道胜利路温州商会大厦C幢',
    venueHall: '4楼铂金厅',
    addressCopy: '平湖市南海樽鲜（温州商会大厦店），平湖市当湖街道胜利路温州商会大厦C幢4楼铂金厅',
    amapUrl: 'https://uri.amap.com/navigation?to=121.0225738,30.6778696,%E5%B9%B3%E6%B9%96%E5%B8%82%E5%8D%97%E6%B5%B7%E6%A8%BD%E9%B2%9C%28%E6%B8%A9%E5%B7%9E%E5%95%86%E4%BC%9A%E5%A4%A7%E5%8E%A6%E5%BA%97%29&mode=car&policy=1&src=wedding-invitation&coordinate=gaode&callnative=1',
    rsvpEndpoint: 'https://sendm8.com/f/13758082171@163.com',   // sendm8 表单端点：回执会发送到该邮箱
    // 线上优先使用国内可达的 jsDelivr Gcore 节点；固定到包含两套循环音频的提交，本地文件作兜底
    cdnAudioBase: 'https://gcore.jsdelivr.net/gh/Xiaohambao/wedding-invitation@a1b6dc41267ddf53b2f20babf620a071395247ee/assets/audio/'
  };

  /* -------------------------------------------------------
     2. 基础工具
     ------------------------------------------------------- */
  const root = document.documentElement;
  const site = document.getElementById('site');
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
    venueShort: CONFIG.venueShort,
    venueAddress: CONFIG.venueAddress,
    venueHall: CONFIG.venueHall,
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
     7. 首屏直接展示（原「火漆信封」开场已移除）
     ------------------------------------------------------- */
  // 页面打开后立即点亮首屏：标题逐字、文字与照片的入场过渡照常播放，
  // 但不再需要点击火漆印，也没有任何开场遮罩。
  requestAnimationFrame(() => {
    requestAnimationFrame(() => site.classList.add('is-revealed'));
  });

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
     9. 背景音乐 · “Golden Light” 60.6 秒无缝循环剪辑 by FreeVibeVault (CC BY 4.0)
     ------------------------------------------------------- */
  const MUSIC_SOURCE_TIMEOUT = 9000;
  const MUSIC_GESTURE_EVENTS = ['pointerdown', 'touchstart', 'touchend', 'click', 'wheel', 'keydown'];

  class BackgroundMusic {
    constructor(button, audio, sources, options = {}) {
      this.button = button;
      this.audio = audio;
      this.sources = Array.isArray(sources) ? sources.filter((source) => source && source.url) : [];
      this.sourceIndex = 0;
      this.on = false;
      this.loading = false;
      this.blocked = false;
      this.failed = false;
      this.targetVolume = 0.70;
      this.fadeRaf = 0;
      this.startPromise = null;
      this.onFailure = typeof options.onFailure === 'function' ? options.onFailure : null;
      this.cue = button.querySelector('.music-btn__cue');
      if (this.audio) {
        try { this.audio.volume = 0; } catch (error) { /* iOS ignores volume writes */ }
        this.audio.addEventListener('error', () => this.handleAudioError());
        if (this.sources.length) this.loadSource(0);
      }
      button.addEventListener('click', () => this.toggle());
      this.updateUI();
    }

    updateUI() {
      const state = this.on ? 'playing' : this.loading ? 'loading' : this.failed ? 'failed' : this.blocked ? 'blocked' : 'idle';
      this.button.classList.toggle('is-on', state === 'playing');
      this.button.classList.toggle('is-loading', state === 'loading');
      this.button.classList.toggle('is-blocked', state === 'blocked');
      this.button.classList.toggle('is-error', state === 'failed');
      this.button.setAttribute('aria-pressed', String(state === 'playing'));
      this.button.setAttribute('aria-busy', String(state === 'loading'));
      this.button.dataset.musicState = state;
      if (this.cue) {
        this.cue.textContent = state === 'loading' ? '加载中…' : state === 'failed' ? '重试音乐' : state === 'blocked' ? '点我播放' : '';
      }
      const labels = {
        idle: '开启背景音乐',
        loading: '背景音乐加载中',
        blocked: '背景音乐已暂停，点按播放',
        failed: '背景音乐加载失败，点按重试',
        playing: '背景音乐播放中，点按关闭'
      };
      const titles = {
        idle: '开启背景音乐',
        loading: '背景音乐正在加载…',
        blocked: '点我播放背景音乐',
        failed: '背景音乐加载失败，点按重试',
        playing: '关闭背景音乐'
      };
      this.button.setAttribute('aria-label', labels[state]);
      this.button.title = titles[state];
    }

    loadSource(index) {
      if (!this.audio || !this.sources.length) return;
      this.sourceIndex = clamp(index, 0, this.sources.length - 1);
      try { this.audio.pause(); } catch (error) { /* ignore */ }
      this.audio.setAttribute('src', this.sources[this.sourceIndex].url);
      this.audio.load();
    }

    handleAudioError() {
      if (this.startPromise) return;
      const wasFailed = this.failed;
      this.on = false;
      this.loading = false;
      if (this.sourceIndex < this.sources.length - 1) {
        this.loadSource(this.sourceIndex + 1);
        this.blocked = true;
        this.failed = false;
        this.updateUI();
        return;
      }
      this.blocked = false;
      this.failed = true;
      this.updateUI();
      if (!wasFailed && this.onFailure) this.onFailure();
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

    playCurrentSource() {
      return new Promise((resolve, reject) => {
        let settled = false;
        let timer = 0;
        const finish = (error) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          this.audio.removeEventListener('error', onError);
          if (error) reject(error);
          else resolve(true);
        };
        const onError = () => {
          finish(this.audio.error || Object.assign(new Error('音频源加载失败'), { name: 'AudioSourceError' }));
        };
        timer = window.setTimeout(() => {
          if (settled) return;
          try { this.audio.pause(); } catch (error) { /* ignore */ }
          finish(Object.assign(new Error('音频源加载超时'), { name: 'AudioSourceTimeout' }));
        }, MUSIC_SOURCE_TIMEOUT);
        this.audio.addEventListener('error', onError);
        if (this.audio.error) {
          onError();
          return;
        }
        let playPromise;
        try {
          playPromise = this.audio.play();
        } catch (error) {
          finish(error);
          return;
        }
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.then(() => {
            if (this.audio.paused) {
              finish(Object.assign(new Error('音频源未能开始播放'), { name: 'AudioSourceError' }));
            } else {
              finish(null);
            }
          }, (error) => finish(error));
        } else if (!this.audio.paused) {
          finish(null);
        }
      });
    }

    async startPlayback() {
      if (!this.audio || !this.sources.length) {
        this.loading = false;
        this.blocked = false;
        this.failed = true;
        this.updateUI();
        if (this.onFailure) this.onFailure();
        return false;
      }
      if (this.failed) {
        this.failed = false;
        this.loadSource(0);
      }
      this.blocked = false;
      this.loading = true;
      if (!this.on) {
        try { this.audio.volume = 0; } catch (error) { /* ignore */ }
      }
      this.updateUI();

      while (true) {
        try {
          await this.playCurrentSource();
          this.on = true;
          this.loading = false;
          this.blocked = false;
          this.failed = false;
          this.fadeTo(this.targetVolume, 1300);
          this.updateUI();
          return true;
        } catch (error) {
          if (error && error.name === 'NotAllowedError') {
            this.on = false;
            this.loading = false;
            this.blocked = true;
            this.failed = false;
            this.updateUI();
            return false;
          }
          if (this.sourceIndex < this.sources.length - 1) {
            this.loadSource(this.sourceIndex + 1);
            continue;
          }
          this.on = false;
          this.loading = false;
          this.blocked = false;
          this.failed = true;
          this.updateUI();
          if (this.onFailure) this.onFailure();
          return false;
        }
      }
    }

    enable() {
      if (!this.audio) return Promise.resolve(false);
      if (this.on && !this.audio.paused) return Promise.resolve(true);
      if (this.startPromise) return this.startPromise;
      this.startPromise = this.startPlayback().finally(() => {
        this.startPromise = null;
      });
      return this.startPromise;
    }

    toggle() {
      if (!this.audio) return;
      if (this.on) {
        this.on = false;
        this.loading = false;
        this.blocked = false;
        this.failed = false;
        this.updateUI();
        this.fadeTo(0, 450, () => {
          if (!this.on) this.audio.pause();
        });
      } else {
        this.enable();
      }
    }
  }

  const audioEl = document.getElementById('bgMusic');
  let musicSources = [];
  if (audioEl) {
    const host = location.hostname;
    const isLocalPreview = location.protocol === 'file:'
      || host === 'localhost'
      || host === '127.0.0.1'
      || host === '::1'
      || host.endsWith('.local');
    const cdnBase = (CONFIG.cdnAudioBase || '').replace(/\/?$/, '/');
    const m4aType = 'audio/mp4; codecs="mp4a.40.2"';
    const mp3Type = 'audio/mpeg';
    const candidates = isLocalPreview || !cdnBase
      ? [
          { url: 'assets/audio/golden-light-loop.m4a', type: m4aType },
          { url: 'assets/audio/golden-light-loop.mp3', type: mp3Type }
        ]
      : [
          { url: `${cdnBase}golden-light-loop.m4a`, type: m4aType },
          { url: 'assets/audio/golden-light-loop.m4a', type: m4aType },
          { url: `${cdnBase}golden-light-loop.mp3`, type: mp3Type },
          { url: 'assets/audio/golden-light-loop.mp3', type: mp3Type }
        ];
    musicSources = candidates.filter((source) => !audioEl.canPlayType || audioEl.canPlayType(source.type) !== '');
    if (!musicSources.length) musicSources = [{ url: 'assets/audio/golden-light-loop.mp3', type: mp3Type }];
  }
  const music = new BackgroundMusic(musicBtn, audioEl, musicSources, {
    onFailure: () => showToast('背景音乐加载失败，请检查网络后再点一次。', 4200)
  });

  // 浏览器允许时自动淡入；被拦截时继续监听后续点击/触摸/滚轮/按键，并在微信
  // 内置浏览器中通过 WeixinJSBridge 再尝试一次。音乐按钮上的提示会随状态变化。
  let musicGestureBound = false;
  function removeMusicGesture() {
    if (!musicGestureBound) return;
    musicGestureBound = false;
    MUSIC_GESTURE_EVENTS.forEach((eventName) => {
      window.removeEventListener(eventName, onMusicGesture, true);
    });
  }
  function onMusicGesture(event) {
    const target = event.target;
    if (target instanceof Element && target.closest('#musicToggle')) {
      return;
    }
    if (music.on) {
      removeMusicGesture();
      return;
    }
    music.enable().then((started) => {
      if (started) removeMusicGesture();
    });
  }
  function armMusicGesture() {
    if (musicGestureBound || music.on) return;
    musicGestureBound = true;
    MUSIC_GESTURE_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, onMusicGesture, {
        capture: true,
        passive: eventName !== 'keydown'
      });
    });
  }
  function tryWechatAutoplay() {
    const bridge = window.WeixinJSBridge;
    if (!bridge || typeof bridge.invoke !== 'function') return;
    try {
      bridge.invoke('getNetworkType', {}, () => {
        if (music.on) {
          removeMusicGesture();
          return;
        }
        music.enable().then((started) => {
          if (started) removeMusicGesture();
        });
      });
    } catch (error) {
      /* 微信桥调用失败时保留普通触摸/点击兜底 */
    }
  }
  if (window.WeixinJSBridge) tryWechatAutoplay();
  else document.addEventListener('WeixinJSBridgeReady', tryWechatAutoplay, { once: true });
  music.enable().then((started) => {
    if (!started) armMusicGesture();
  });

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
  const sectionIds = ['invitation', 'story', 'details', 'moments', 'rsvp', 'finale'];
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
    const location = [CONFIG.venue, `${CONFIG.venueAddress}${CONFIG.venueHall}`].filter(Boolean).join('，');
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
     15. 宾客回执 · 通过 sendm8 把姓名与人数发送到新人邮箱
     ------------------------------------------------------- */
  const rsvpForm = document.getElementById('rsvpForm');
  if (rsvpForm) {
    const rsvpName = document.getElementById('rsvpName');
    const rsvpGuests = document.getElementById('rsvpGuests');
    const rsvpSubject = document.getElementById('rsvpSubject');
    const rsvpSubmit = document.getElementById('rsvpSubmit');
    const rsvpSubmitLabel = document.getElementById('rsvpSubmitLabel');
    const rsvpStatus = document.getElementById('rsvpStatus');
    const rsvpSuccess = document.getElementById('rsvpSuccess');
    const rsvpSuccessName = document.getElementById('rsvpSuccessName');
    const rsvpSuccessGuests = document.getElementById('rsvpSuccessGuests');
    const rsvpEdit = document.getElementById('rsvpEdit');
    const rsvpHoneypot = rsvpForm.querySelector('[name="_gotcha"]');
    const stepButtons = $$('[data-guest-step]', rsvpForm);
    const rsvpEndpoint = CONFIG.rsvpEndpoint || rsvpForm.action;
    const guestMin = Number(rsvpGuests.min) || 1;
    const guestMax = Number(rsvpGuests.max) || 30;
    let rsvpSending = false;

    function setRsvpStatus(message) {
      rsvpStatus.textContent = message;
    }

    function syncStepButtons() {
      const value = Number(rsvpGuests.value);
      stepButtons.forEach((button) => {
        const step = Number(button.dataset.guestStep);
        button.disabled = (step < 0 && value <= guestMin) || (step > 0 && value >= guestMax);
      });
    }

    function stepGuests(delta) {
      const current = Number(rsvpGuests.value);
      const base = Number.isFinite(current) ? Math.round(current) : 1;
      rsvpGuests.value = String(clamp(base + delta, guestMin, guestMax));
      rsvpGuests.setCustomValidity('');
      syncStepButtons();
    }

    function showRsvpSuccess(name, guests) {
      rsvpSuccessName.textContent = name;
      rsvpSuccessGuests.textContent = String(guests);
      rsvpStatus.textContent = '';
      rsvpForm.hidden = true;
      rsvpSuccess.hidden = false;
      rsvpSuccess.focus({ preventScroll: true });
    }

    stepButtons.forEach((button) => {
      button.addEventListener('click', () => stepGuests(Number(button.dataset.guestStep)));
    });

    rsvpName.addEventListener('input', () => {
      rsvpName.setCustomValidity('');
      setRsvpStatus('');
    });
    rsvpGuests.addEventListener('input', () => {
      rsvpGuests.setCustomValidity('');
      setRsvpStatus('');
      syncStepButtons();
    });

    rsvpEdit.addEventListener('click', () => {
      rsvpSuccess.hidden = true;
      rsvpForm.hidden = false;
      rsvpSubmit.disabled = false;
      rsvpSubmit.removeAttribute('aria-busy');
      rsvpSubmitLabel.textContent = '重新提交回执';
      setRsvpStatus('');
      rsvpSuccessName.textContent = '';
      rsvpSuccessGuests.textContent = '';
      rsvpName.focus({ preventScroll: true });
      rsvpName.select();
    });

    rsvpForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (rsvpSending) return;

      const name = rsvpName.value.trim().replace(/\s+/g, ' ');
      const guests = Number(rsvpGuests.value);
      rsvpName.value = name;
      rsvpName.setCustomValidity(name ? '' : '请填写宾客姓名');
      rsvpGuests.setCustomValidity(
        Number.isInteger(guests) && guests >= guestMin && guests <= guestMax
          ? ''
          : `出席人数请填写 ${guestMin}–${guestMax} 的整数`
      );
      if (!rsvpForm.reportValidity()) return;

      // 蜜罐字段被填写时直接“成功”，不给自动脚本发送回执的机会。
      if (rsvpHoneypot && rsvpHoneypot.value.trim()) {
        showRsvpSuccess(name, guests);
        return;
      }

      rsvpSending = true;
      setRsvpStatus('');
      rsvpSubmit.disabled = true;
      rsvpSubmit.setAttribute('aria-busy', 'true');
      rsvpSubmitLabel.textContent = '正在送来回执…';
      rsvpSubject.value = `婚礼回执｜${name} · ${guests}位`;

      try {
        const formData = new FormData(rsvpForm);
        formData.set('name', name);
        formData.set('guests', String(guests));
        const response = await fetch(rsvpEndpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: formData
        });
        let result = null;
        try { result = await response.json(); } catch (error) { /* 非 JSON 错误响应 */ }
        if (!response.ok || !result || result.ok !== true) {
          const code = result && result.error && result.error.code;
          if (code === 'quota_exceeded') {
            setRsvpStatus('回执暂时无法接收，请稍后再试，或直接联系新人。');
          } else if (response.status === 429 || code === 'rate_limited' || code === 'too_many_requests') {
            setRsvpStatus('回执提交得有点频繁，请稍等片刻再试。');
          } else {
            setRsvpStatus('回执暂时没有送达，请检查网络后再试一次。');
          }
          return;
        }
        showRsvpSuccess(name, guests);
      } catch (error) {
        setRsvpStatus('提交失败，请检查网络后再试一次。');
      } finally {
        rsvpSending = false;
        rsvpSubmit.disabled = false;
        rsvpSubmit.removeAttribute('aria-busy');
        if (!rsvpForm.hidden) rsvpSubmitLabel.textContent = '提交回执';
      }
    });

    syncStepButtons();
  }

  /* -------------------------------------------------------
     16. 动效偏好变化时同步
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
