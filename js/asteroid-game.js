/*! ============================================================================
 *  ASTEROID GAME  ·  asteroid-game.js   (v1.1.2)
 *  Arcade espacial VERTICAL para tablet · Canvas 2D · JavaScript puro (ES6+)
 *  Sin dependencias externas. Expone: window.AsteroidGame
 *
 *  USO:
 *    window.AsteroidGame.init(document.getElementById('game'), {
 *      onNeedLife:      (info, api) => { ... },
 *      onTimeExpired:   (info, api) => { ... },
 *      onBoostChallenge:(boostType, info, api) => { ... },
 *      onGameOver:      (info) => { ... }
 *    }, {
 *      sessionSeconds: 150,
 *      audioMap: { laser:'/sfx/laser.mp3', explosion:'/sfx/boom.mp3',
 *                  thrust:'/sfx/thrust.mp3', powerup:'/sfx/pow.mp3',
 *                  gameOver:'/sfx/over.mp3' }
 *    });
 * ========================================================================== */
(function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var TAU = Math.PI * 2;

  /* ==========================================================================
   * 1. UTILIDADES
   * ======================================================================= */
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function randInt(a, b) { return Math.floor(rand(a, b + 1)); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
  function isFn(f) { return typeof f === 'function'; }
  function dist2(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }
  function fmtTime(s) {
    s = Math.max(0, Math.ceil(s));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }
  function merge(base, extra) {
    var out = {};
    var k;
    if (base) for (k in base) if (Object.prototype.hasOwnProperty.call(base, k)) out[k] = base[k];
    if (extra) {
      for (k in extra) {
        if (!Object.prototype.hasOwnProperty.call(extra, k)) continue;
        var v = extra[k];
        if (v && typeof v === 'object' && !Array.isArray(v) &&
            out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
          out[k] = merge(out[k], v);
        } else if (v !== undefined) {
          out[k] = v;
        }
      }
    }
    return out;
  }
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /* ==========================================================================
   * 2. DEFINICIONES / CONFIG POR DEFECTO
   * ======================================================================= */
  var BOOST_KEYS = ['double', 'shield', 'laser'];

  var BOOST_DEFS = {
    double: { id: 'double', label: 'DISPARO DOBLE', color: '#ffd166', accent: '#ff9f1c' },
    shield: { id: 'shield', label: 'ESCUDO',        color: '#4cc9f0', accent: '#8ef2ff' },
    laser:  { id: 'laser',  label: 'LÁSER VELOZ',   color: '#ff4d6d', accent: '#ffb3c1' }
  };

  var DEFAULT_CONFIG = {
    sessionSeconds: 150,        // 2:30 min de vuelo
    lives: 3,
    boostDuration: 20,          // segundos de power-up
    keepAspect: false,          // true => letterbox 9:16 dentro del contenedor
    aspectRatio: 9 / 16,
    glow: true,
    autoPauseOnBlur: true,
    challengeTimeoutMs: 0,      // 0 = espera indefinida al minijuego
    extraLifeScore: 10000,
    baseAsteroids: 3,
    maxWave: 7,
    maxAsteroids: 32,
    maxCapsules: 2,
    capsuleInterval: [11, 18],
    capsuleLifetime: 24,
    capsuleDropChance: 0.06,
    levelClearDelay: 1.2,
    levelBonusSeconds: 10,
    comboWindow: 2.2,
    comboMax: 8,
    ufoEnabled: true,
    maxBullets: 40,
    maxParticles: 700,
    palette: {
      ship: '#5ff1ff',
      shipBoost: '#ff8fa3',
      bullet: '#ffe066',
      laser: '#ff4d6d',
      enemy: '#c77dff',
      asteroids: ['#8ea6d8', '#a9c6ff', '#c9d8ff', '#9fe8ff'],
      ufo: '#b388ff',
      hud: '#eaf6ff'
    },
    texts: {
      title: 'Asteroid',
      subtitle: 'ENGLISH TIME! · MISIÓN ESPACIAL',
      tapToStart: 'TOCA PARA EMPEZAR',
      tapToRetry: 'TOCA PARA REINTENTAR',
      paused: 'PAUSA',
      tapToResume: 'TOCA PARA CONTINUAR',
      score: 'PUNTOS',
      level: 'NIVEL',
      best: 'RÉCORD',
      gameOver: 'FIN DE LA MISIÓN',
      challengeLife: '¡NECESITAS UNA VIDA!',
      challengeTime: '¡TIEMPO AGOTADO!',
      challengeBoost: '¡CÁPSULA DE PODER!',
      challengeHint: 'Supera el minijuego para continuar',
      waiting: 'Minijuego en curso…',
      levelUp: '¡NIVEL {n}!',
      rotate: 'GIRO',
      thrust: 'TURBO',
      fire: 'Fire!',
      combo: 'COMBO',
      cooling: 'ENFRIANDO',
      heat: 'CALOR',
      turnThrust: 'GIRA · AVANZA',
      boostDouble: 'DISPARO DOBLE',
      boostShield: 'ESCUDO',
      boostLaser: 'LÁSER VELOZ',
      menuHelp: [
        'JOYSTICK · WASD / FLECHAS',
        'ESPACIO DISPARA · RECOGE CÁPSULAS',
        'SOBREVIVE HASTA QUE EL TIEMPO ACABE'
      ]
    },
    audioMap: {},
    audio: { volume: 1, muted: false }
  };

  function boostLabel(type, texts) {
    var key = type === 'double' ? 'boostDouble' : (type === 'shield' ? 'boostShield' : 'boostLaser');
    return texts[key] || BOOST_DEFS[type].label;
  }

  /* ==========================================================================
   * 3. AUDIO DESACOPLADO (rutas opcionales, fallo silencioso)
   * ======================================================================= */
  function AudioManager(map, options) {
    this.keys = ['laser', 'explosion', 'thrust', 'powerup', 'gameOver'];
    this.options = merge({ volume: 1, muted: false }, options);
    this.sources = {};
    this.pools = {};
    this.cursor = {};
    this.loops = {};
    this.failed = {};
    this.unlocked = false;
    this.duckCount = 0;
    this.ducked = false;
    this.activeSpeechFinish = null;
    this.rampTimers = new WeakMap();
    this.setMap(map);
  }

  AudioManager.prototype.setMap = function (map) {
    var self = this;
    map = map || {};
    this.keys = ['laser', 'explosion', 'thrust', 'powerup', 'gameOver'];
    Object.keys(map).forEach(function (key) {
      if (/^letter[A-Z]$/.test(key)) self.keys.push(key);
    });
    this.keys.forEach(function (k) {
      var url = map[k];
      if (typeof url === 'string' && url.trim() !== '') {
        if (self.sources[k] !== url) {
          self.sources[k] = url;
          self.failed[k] = false;
          self._buildPool(k, url);
        }
      } else {
        delete self.sources[k];
        delete self.pools[k];
        delete self.loops[k];
      }
    });
  };

  AudioManager.prototype._buildPool = function (key, url) {
    try {
      var Ctor = global.Audio || global.webkitAudio;
      if (!Ctor) return;
      var size = (key === 'laser' || key === 'explosion') ? 4 : 2;
      var arr = [];
      var self = this;
      for (var i = 0; i < size; i++) {
        var el = new Ctor(url);
        el.preload = 'auto';
        el.volume = this._volumeFor(key);
        el.addEventListener('error', function () { self.failed[key] = true; }, { once: true });
        arr.push(el);
      }
      this.pools[key] = arr;
      this.cursor[key] = 0;
    } catch (e) { /* juego silencioso */ }
  };

  AudioManager.prototype._ok = function (key) {
    return !this.options.muted && !!this.pools[key] && !this.failed[key];
  };

  AudioManager.prototype._volumeFor = function (key, baseVolume) {
    var base = typeof baseVolume === 'number' && isFinite(baseVolume)
      ? clamp(baseVolume, 0, 1)
      : /^letter[A-Z]$/.test(key) ? 1 : 0.6;
    return clamp(base * this.options.volume * (this.ducked && !/^letter[A-Z]$/.test(key) ? 0.3 : 1), 0, 1);
  };

  AudioManager.prototype._rampVolume = function (el, target) {
    var self = this;
    try {
      var previousTimer = this.rampTimers.get(el);
      if (previousTimer) global.clearInterval(previousTimer);
      var start = clamp(el.volume, 0, 1);
      target = clamp(target, 0, 1);
      if (typeof global.setInterval !== 'function' || start === target) {
        el.volume = target;
        this.rampTimers.delete(el);
        return;
      }
      var startedAt = Date.now();
      var duration = 120;
      var timer = global.setInterval(function () {
        var progress = Math.min((Date.now() - startedAt) / duration, 1);
        var eased = progress * progress * (3 - 2 * progress);
        try {
          el.volume = start + (target - start) * eased;
        } catch (error) {
          global.clearInterval(timer);
          self.rampTimers.delete(el);
          return;
        }
        if (progress === 1) {
          global.clearInterval(timer);
          self.rampTimers.delete(el);
        }
      }, 16);
      this.rampTimers.set(el, timer);
    } catch (error) {
      try { el.volume = target; } catch (ignored) {}
    }
  };

  AudioManager.prototype._applyDuckState = function () {
    var self = this;
    Object.keys(this.pools).forEach(function (key) {
      if (/^letter[A-Z]$/.test(key)) return;
      self.pools[key].forEach(function (el) {
        self._rampVolume(el, self._volumeFor(key));
      });
    });
    Object.keys(this.loops).forEach(function (key) {
      self._rampVolume(self.loops[key], self._volumeFor(key));
    });
  };

  AudioManager.prototype.duckOthers = function () {
    this.duckCount++;
    this.ducked = true;
    this._applyDuckState();
  };

  AudioManager.prototype.restoreOthers = function () {
    this.duckCount = Math.max(0, this.duckCount - 1);
    this.ducked = this.duckCount > 0;
    this._applyDuckState();
  };

  AudioManager.prototype.play = function (key, onError, onEnded, volume) {
    try {
      if (!this._ok(key)) return false;
      var pool = this.pools[key];
      var el = pool[this.cursor[key] % pool.length];
      this.cursor[key] = (this.cursor[key] + 1) % pool.length;
      if (el.__asteroidPlayHandlers) {
        el.__asteroidPlayHandlers.cancel();
      }
      var rampTimer = this.rampTimers.get(el);
      if (rampTimer) global.clearInterval(rampTimer);
      this.rampTimers.delete(el);
      el.volume = this._volumeFor(key, volume);
      try { el.currentTime = 0; } catch (e) {}
      var handlers = {
        cancel: function () {},
        onError: onError,
        onEnded: onEnded
      };
      function cleanup() {
        el.removeEventListener('ended', finish);
        el.removeEventListener('error', fail);
        if (el.__asteroidPlayHandlers === handlers) el.__asteroidPlayHandlers = null;
      }
      function finish() {
        if (el.__asteroidPlayHandlers !== handlers) return;
        cleanup();
        if (isFn(onEnded)) onEnded();
      }
      function fail() {
        if (el.__asteroidPlayHandlers !== handlers) return;
        cleanup();
        if (isFn(onError)) onError();
      }
      handlers.cancel = function () {
        cleanup();
        if (isFn(onEnded)) onEnded();
      };
      el.__asteroidPlayHandlers = handlers;
      el.addEventListener('ended', finish, { once: true });
      el.addEventListener('error', fail, { once: true });
      var p = el.play();
      if (p && typeof p.catch === 'function') p.catch(fail);
      return true;
    } catch (e) {
      if (isFn(onError)) onError();
    }
    return false;
  };

  AudioManager.prototype._speakLetter = function (letter, onComplete) {
    if (!global.speechSynthesis || !global.SpeechSynthesisUtterance) {
      if (isFn(onComplete)) onComplete(false);
      return;
    }
    try {
      global.speechSynthesis.cancel();
      var utterance = new global.SpeechSynthesisUtterance(letter);
      utterance.lang = 'en-US';
      if (isFn(onComplete)) {
        utterance.addEventListener('end', function () { onComplete(true); }, { once: true });
        utterance.addEventListener('error', function () { onComplete(false); }, { once: true });
      }
      global.speechSynthesis.speak(utterance);
    } catch (e) {
      if (isFn(onComplete)) onComplete(false);
    }
  };

  AudioManager.prototype.playLetter = function (letter, onComplete) {
    var self = this;
    if (this.options.muted) {
      if (isFn(onComplete)) onComplete(false);
      return;
    }
    this.duckOthers();
    if (this.activeSpeechFinish) {
      var previousSpeechFinish = this.activeSpeechFinish;
      this.activeSpeechFinish = null;
      previousSpeechFinish(false);
      if (global.speechSynthesis) {
        try { global.speechSynthesis.cancel(); } catch (e) {}
      }
    }
    var completed = false;
    var fallbackStarted = false;
    function finish(played) {
      if (completed) return;
      completed = true;
      if (self.activeSpeechFinish === finish) self.activeSpeechFinish = null;
      self.restoreOthers();
      if (isFn(onComplete)) onComplete(played);
    }
    function speakFallback() {
      if (fallbackStarted) return;
      fallbackStarted = true;
      self.activeSpeechFinish = finish;
      self._speakLetter(letter, finish);
    }
    if (!this.play('letter' + letter, speakFallback, function () { finish(true); })) {
      speakFallback();
    }
  };

  AudioManager.prototype.startLoop = function (key) {
    try {
      if (!this._ok(key) || !this.sources[key]) return;
      if (!this.loops[key]) {
        var Ctor = global.Audio || global.webkitAudio;
        if (!Ctor) return;
        var el = new Ctor(this.sources[key]);
        el.loop = true;
        el.preload = 'auto';
        el.volume = this._volumeFor(key);
        this.loops[key] = el;
      }
      var node = this.loops[key];
      node.volume = this._volumeFor(key);
      if (node.paused) {
        var pr = node.play();
        if (pr && typeof pr.catch === 'function') pr.catch(function () {});
      }
    } catch (e) {}
  };

  AudioManager.prototype.stopLoop = function (key) {
    try {
      var node = this.loops[key];
      if (node && !node.paused) node.pause();
    } catch (e) {}
  };

  AudioManager.prototype.stopAllLoops = function () {
    var self = this;
    Object.keys(this.loops).forEach(function (k) { self.stopLoop(k); });
  };

  AudioManager.prototype.unlock = function () {
    if (this.unlocked) return;
    this.unlocked = true;
    var self = this;
    try {
      Object.keys(this.pools).forEach(function (key) {
        self.pools[key].forEach(function (el) {
          try {
            var prev = el.volume;
            el.volume = 0;
            var p = el.play();
            if (p && typeof p.catch === 'function') p.catch(function () {});
            setTimeout(function () {
              try { el.pause(); el.currentTime = 0; } catch (e) {}
              el.volume = prev;
            }, 50);
          } catch (e) {}
        });
      });
    } catch (e) {}
  };

  AudioManager.prototype.setMuted = function (m) {
    this.options.muted = !!m;
    if (m) this.stopAllLoops();
  };

  AudioManager.prototype.setVolume = function (v) {
    this.options.volume = clamp(v, 0, 1);
    this._applyDuckState();
  };

  /* ==========================================================================
   * 4. PARTÍCULAS
   * ======================================================================= */
  function Particles(max) {
    this.max = max || 700;
    this.list = [];
  }

  Particles.prototype.clear = function () { this.list.length = 0; };

  Particles.prototype._push = function (p) {
    if (this.list.length >= this.max) this.list.shift();
    this.list.push(p);
  };

  Particles.prototype.explosion = function (x, y, o) {
    o = o || {};
    var count = o.count || 16;
    var spd = o.speed || 150;
    var life = o.life || 0.75;
    var size = o.size || 3;
    var colors = o.colors || [o.color || '#ffd166'];
    for (var i = 0; i < count; i++) {
      var a = rand(0, TAU), s = spd * rand(0.2, 1.15);
      var lf = life * rand(0.55, 1.35);
      this._push({
        x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: lf, max: lf, r: size * rand(0.45, 1.5), color: pick(colors),
        drag: o.drag || 1.7, type: 'spark'
      });
    }
    if (o.smoke !== false) {
      var sm = Math.max(3, count >> 1);
      for (var j = 0; j < sm; j++) {
        var a2 = rand(0, TAU), s2 = spd * rand(0.05, 0.45);
        this._push({
          x: x, y: y, vx: Math.cos(a2) * s2, vy: Math.sin(a2) * s2,
          life: rand(0.6, 1.5), max: 1.5, r: size * rand(1.6, 3.6),
          color: 'rgba(110,140,200,0.55)', drag: 1.1, type: 'smoke'
        });
      }
    }
    if (o.ring) this.ring(x, y, o.ring, o.ringSize || size * 9);
  };

  Particles.prototype.ring = function (x, y, color, size) {
    this._push({ x: x, y: y, vx: 0, vy: 0, life: 0.45, max: 0.45, r: size || 40, color: color || '#8ef', drag: 0, type: 'ring' });
  };

  Particles.prototype.trail = function (x, y, vx, vy, color, size, life) {
    this._push({
      x: x, y: y, vx: vx, vy: vy, life: life || 0.35, max: life || 0.35,
      r: size || 2, color: color || '#ffb347', drag: 1.6, type: 'spark'
    });
  };

  Particles.prototype.update = function (dt) {
    var L = this.list;
    for (var i = L.length - 1; i >= 0; i--) {
      var p = L[i];
      p.life -= dt;
      if (p.life <= 0) { L.splice(i, 1); continue; }
      if (p.type === 'ring') { p.r += (p.r * 2.4 + 60) * dt; continue; }
      var d = Math.max(0, 1 - p.drag * dt);
      p.vx *= d; p.vy *= d;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
  };

  Particles.prototype.draw = function (ctx) {
    var L = this.list;
    if (!L.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < L.length; i++) {
      var p = L[i];
      var t = clamp(p.life / p.max, 0, 1);
      if (p.type === 'ring') {
        ctx.globalAlpha = t * 0.75;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1 + 3 * t;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.stroke();
        continue;
      }
      ctx.globalAlpha = (p.type === 'smoke') ? t * 0.3 : t;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.4, p.r * (p.type === 'smoke' ? (1.7 - t * 0.7) : (t * 0.85 + 0.25))), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  };

  /* ==========================================================================
   * 5. ENTIDADES
   * ======================================================================= */
  function Ship(game) {
    this.game = game;
    this.active = false;
    this.reset(true, game);
  }

  Ship.prototype.reset = function (full, game) {
    var g = game || this.game;
    this.r = 13 * g.scale;
    this.x = g.w * 0.5;
    this.y = g.h * 0.66;
    this.vx = 0; this.vy = 0;
    this.angle = -Math.PI / 2;
    this.thrusting = false;
    this.flame = 0;
    this.fireCooldown = 0;
    this.heat = 0;
    this.overheatTimer = 0;
    this.invuln = 2.4;
    this.dead = false;
    if (full) this.active = true;
  };

  Ship.prototype.update = function (dt, input, game) {
    if (this.dead) return;
    var rotSpeed = 3.9;
    this.angle += input.turn * rotSpeed * dt;
    if (this.angle > Math.PI) this.angle -= TAU;
    if (this.angle < -Math.PI) this.angle += TAU;

    this.thrusting = Math.abs(input.thrust) > 0.08;
    var boostLaser = game.boost.active === 'laser';

    if (this.thrusting) {
      var acc = 305 * game.scale * (boostLaser ? 1.22 : 1);
      this.vx += Math.cos(this.angle) * acc * input.thrust * dt;
      this.vy += Math.sin(this.angle) * acc * input.thrust * dt;
      this.flame = Math.min(1, this.flame + dt * 9);
    } else {
      this.flame = Math.max(0, this.flame - dt * 6);
    }

    var damp = Math.pow(0.36, dt);
    this.vx *= damp; this.vy *= damp;

    var maxSpd = 320 * game.scale * (boostLaser ? 1.28 : 1);
    var sp = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    if (sp > maxSpd) { this.vx = this.vx / sp * maxSpd; this.vy = this.vy / sp * maxSpd; }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    game._wrap(this, this.r * 1.2);

    if (this.invuln > 0) this.invuln -= dt;
    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.overheatTimer > 0) {
      this.overheatTimer = Math.max(0, this.overheatTimer - dt);
      this.heat = Math.max(0, this.heat - dt * 0.62);
      if (this.overheatTimer === 0) this.heat = Math.min(this.heat, 0.32);
    } else if (!input.fire) {
      this.heat = Math.max(0, this.heat - dt * 0.3);
    }
  };

  Ship.prototype.draw = function (ctx, game) {
    var r = this.r, glow = game.config.glow;
    var blink = this.invuln > 0 && (Math.floor(this.invuln * 14) % 2 === 0);

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle + Math.PI / 2);

    if (this.flame > 0.02) {
      var f = this.flame * rand(0.8, 1.2);
      var len = r * (1.1 + f * 1.7);
      var grad = ctx.createLinearGradient(0, r * 0.7, 0, r * 0.7 + len);
      grad.addColorStop(0, 'rgba(255,255,255,0.95)');
      grad.addColorStop(0.35, 'rgba(255,186,80,0.85)');
      grad.addColorStop(1, 'rgba(255,70,40,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-r * 0.33, r * 0.7);
      ctx.lineTo(0, r * 0.7 + len);
      ctx.lineTo(r * 0.33, r * 0.7);
      ctx.closePath();
      ctx.fill();
    }

    if (!blink) {
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.35);
      ctx.lineTo(r * 0.92, r * 0.95);
      ctx.lineTo(r * 0.34, r * 0.6);
      ctx.lineTo(-r * 0.34, r * 0.6);
      ctx.lineTo(-r * 0.92, r * 0.95);
      ctx.closePath();
      ctx.fillStyle = 'rgba(9,20,46,0.92)';
      ctx.fill();
      var strokeCol = game.boost.active === 'laser' ? game.config.palette.shipBoost : game.config.palette.ship;
      if (glow) { ctx.shadowColor = strokeCol; ctx.shadowBlur = 14; }
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.moveTo(0, -r * 0.72);
      ctx.lineTo(r * 0.3, r * 0.12);
      ctx.lineTo(-r * 0.3, r * 0.12);
      ctx.closePath();
      ctx.fillStyle = 'rgba(150,240,255,0.55)';
      ctx.fill();
    }
    ctx.restore();

    if (game.boost.active === 'shield') {
      var t = game.time;
      var rr = r * 2.1 + Math.sin(t * 6) * r * 0.09;
      ctx.save();
      ctx.translate(this.x, this.y);
      if (glow) { ctx.shadowColor = BOOST_DEFS.shield.color; ctx.shadowBlur = 16; }
      ctx.strokeStyle = 'rgba(90,220,255,' + (0.4 + 0.28 * Math.sin(t * 7)).toFixed(3) + ')';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = BOOST_DEFS.shield.color;
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = '#bff4ff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var i = 0; i < 6; i++) {
        var a = t * 1.2 + i * TAU / 6;
        var px = Math.cos(a) * rr, py = Math.sin(a) * rr;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
      ctx.restore();
    }
  };

  function Asteroid(game, size, x, y, opts) {
    opts = opts || {};
    this.id = ++game._astroId;
    this.size = size;
    var base = [0, 15, 27, 44][size] * game.scale;
    this.r = base * rand(0.88, 1.12);
    this.x = x; this.y = y;
    var spd = (rand(12, 32) + game.level * 2.4) * (1 + (3 - size) * 0.27) * Math.max(0.75, game.scale);
    var ang = (opts.angle != null) ? opts.angle : rand(0, TAU);
    var mul = (opts.speedMul != null) ? opts.speedMul : rand(0.85, 1.3);
    this.vx = Math.cos(ang) * spd * mul;
    this.vy = Math.sin(ang) * spd * mul;
    this.rot = rand(0, TAU);
    this.spin = rand(-1.1, 1.1) * (1.35 - size * 0.2);
    var n = randInt(9, 13);
    this.verts = [];
    for (var i = 0; i < n; i++) this.verts.push({ a: (i / n) * TAU, r: this.r * rand(0.72, 1.2) });
    this.color = opts.color || pick(game.config.palette.asteroids);
    this.points = [0, 100, 50, 20][size];
    this.letter = opts.letter || game._nextLetter();
  }

  Asteroid.prototype.update = function (dt, game) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rot += this.spin * dt;
    game._wrap(this, this.r);
  };

  Asteroid.prototype.draw = function (ctx, glow) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    var v = this.verts;
    ctx.beginPath();
    for (var i = 0; i < v.length; i++) {
      var px = Math.cos(v[i].a) * v[i].r, py = Math.sin(v[i].a) * v[i].r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(16,24,50,0.88)';
    ctx.fill();
    if (glow) { ctx.shadowColor = this.color; ctx.shadowBlur = 10; }
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(200,225,255,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(-this.r * 0.26, this.r * 0.12, this.r * 0.3, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(this.r * 0.32, -this.r * 0.24, this.r * 0.17, 0, TAU); ctx.stroke();
    ctx.rotate(-this.rot);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 ' + Math.max(11, this.r * 0.92) + 'px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillStyle = '#f2f7ff';
    ctx.shadowColor = this.color;
    ctx.shadowBlur = glow ? 7 : 0;
    ctx.fillText(this.letter, 0, 1);
    ctx.restore();
  };

  function Bullet(game, x, y, angle, speed, kind, ship) {
    this.x = x; this.y = y;
    this.kind = kind || 'normal';
    var sp = speed;
    this.vx = Math.cos(angle) * sp + (ship ? ship.vx * 0.3 : 0);
    this.vy = Math.sin(angle) * sp + (ship ? ship.vy * 0.3 : 0);
    this.angle = angle;
    this.life = kind === 'laser' ? 1.0 : 0.85;
    this.r = (kind === 'laser' ? 4.2 : 2.8) * game.scale;
    this.dead = false;
    this.hits = kind === 'laser' ? [] : null;
    this.maxHits = 3;
    this.color = kind === 'laser' ? game.config.palette.laser : game.config.palette.bullet;
  }

  Bullet.prototype.update = function (dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
    if (this.life <= 0) this.dead = true;
  };

  Bullet.prototype.draw = function (ctx, glow) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    if (glow) { ctx.shadowColor = this.color; ctx.shadowBlur = 12; }
    ctx.fillStyle = this.color;
    if (this.kind === 'laser') {
      roundRect(ctx, -this.r * 3.2, -this.r * 0.42, this.r * 6.4, this.r * 0.84, this.r * 0.4);
      ctx.fill();
      ctx.globalAlpha = 0.35;
      roundRect(ctx, -this.r * 4.2, -this.r * 0.9, this.r * 8.4, this.r * 1.8, this.r * 0.9);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 0, this.r * 2.1, this.r * 0.85, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  };

  function EnemyBullet(game, x, y, angle, speed) {
    this.x = x; this.y = y;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.r = 3.4 * game.scale;
    this.life = 3.2;
    this.dead = false;
    this.angle = angle;
    this.color = game.config.palette.enemy;
  }

  EnemyBullet.prototype.update = function (dt) {
    this.x += this.vx * dt; this.y += this.vy * dt; this.life -= dt;
    if (this.life <= 0) this.dead = true;
  };

  EnemyBullet.prototype.draw = function (ctx, glow) {
    ctx.save();
    if (glow) { ctx.shadowColor = this.color; ctx.shadowBlur = 10; }
    ctx.fillStyle = this.color;
    ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.4;
    ctx.beginPath(); ctx.arc(this.x, this.y, this.r * 2, 0, TAU); ctx.fill();
    ctx.restore();
  };

  function Capsule(game, type, x, y) {
    this.type = type || pick(BOOST_KEYS);
    this.def = BOOST_DEFS[this.type];
    this.r = 17 * game.scale;
    this.x = x; this.y = y;
    var a = rand(0, TAU), s = rand(16, 32) * Math.max(0.8, game.scale);
    this.vx = Math.cos(a) * s; this.vy = Math.sin(a) * s;
    this.rot = 0;
    this.t = rand(0, 10);
    this.life = game.config.capsuleLifetime;
    this.maxLife = this.life;
  }

  Capsule.prototype.update = function (dt, game) {
    this.t += dt;
    this.life -= dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rot += dt * 0.9;
    game._wrap(this, this.r);
  };

  Capsule.prototype.draw = function (ctx, game) {
    var glow = game.config.glow;
    var fading = this.life < 4;
    if (fading && Math.floor(this.life * 6) % 2 === 0) return;
    var pulse = 1 + Math.sin(this.t * 3.4) * 0.09;
    var r = this.r * pulse;
    ctx.save();
    ctx.translate(this.x, this.y);

    ctx.save();
    ctx.rotate(this.rot);
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = this.def.color;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1.6;
    if (glow) { ctx.shadowColor = this.def.color; ctx.shadowBlur = 12; }
    ctx.beginPath(); ctx.arc(0, 0, r * 1.5, 0, TAU); ctx.stroke();
    ctx.restore();

    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = -Math.PI / 2 + i * TAU / 6 + this.rot * 0.4;
      var px = Math.cos(a) * r, py = Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
    var g = ctx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, 'rgba(255,255,255,0.20)');
    g.addColorStop(1, 'rgba(8,14,34,0.85)');
    ctx.fillStyle = g;
    ctx.fill();
    if (glow) { ctx.shadowColor = this.def.color; ctx.shadowBlur = 16; }
    ctx.strokeStyle = this.def.color;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.shadowBlur = 0;

    drawBoostIcon(ctx, this.type, 0, 0, r * 0.55, this.def.accent);
    ctx.restore();
  };

  function drawBoostIcon(ctx, type, x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.6, r * 0.22);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (type === 'double') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.75, r * 0.55); ctx.lineTo(-r * 0.35, -r * 0.55); ctx.lineTo(-r * 0.05, r * 0.1);
      ctx.moveTo(r * 0.05, r * 0.55); ctx.lineTo(r * 0.45, -r * 0.55); ctx.lineTo(r * 0.75, r * 0.1);
      ctx.stroke();
    } else if (type === 'shield') {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.95);
      ctx.lineTo(r * 0.78, -r * 0.45);
      ctx.lineTo(r * 0.58, r * 0.55);
      ctx.lineTo(0, r * 0.95);
      ctx.lineTo(-r * 0.58, r * 0.55);
      ctx.lineTo(-r * 0.78, -r * 0.45);
      ctx.closePath();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(r * 0.25, -r);
      ctx.lineTo(-r * 0.55, r * 0.12);
      ctx.lineTo(-r * 0.05, r * 0.12);
      ctx.lineTo(-r * 0.3, r);
      ctx.lineTo(r * 0.6, -r * 0.2);
      ctx.lineTo(r * 0.05, -r * 0.2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function Ufo(game) {
    this.game = game;
    var dir = Math.random() < 0.5 ? 1 : -1;
    this.dir = dir;
    this.r = 15 * game.scale;
    this.x = dir > 0 ? -this.r * 2.5 : game.w + this.r * 2.5;
    this.baseY = rand(game.h * 0.14, game.h * 0.44);
    this.y = this.baseY;
    this.vx = dir * rand(55, 85) * Math.max(0.8, game.scale);
    this.t = 0;
    this.shoot = rand(0.9, 1.8);
    this.dead = false;
    this.life = 22;
    this.points = 300;
    this.color = game.config.palette.ufo;
  }

  Ufo.prototype.update = function (dt, game) {
    this.t += dt;
    this.life -= dt;
    this.x += this.vx * dt;
    this.y = this.baseY + Math.sin(this.t * 1.4) * 26 * game.scale;
    this.shoot -= dt;
    var onScreen = this.x > -this.r && this.x < game.w + this.r;
    if (this.shoot <= 0 && onScreen && !game.ship.dead) {
      this.shoot = rand(1.1, 2.1);
      var a = Math.atan2(game.ship.y - this.y, game.ship.x - this.x) + rand(-0.22, 0.22);
      game.enemyBullets.push(new EnemyBullet(game, this.x, this.y + this.r * 0.4, a, 250 * game.scale));
      game.audio.play('laser');
    }
    if (this.life <= 0 || this.x < -this.r * 5 || this.x > game.w + this.r * 5) this.dead = true;
  };

  Ufo.prototype.draw = function (ctx, game) {
    var r = this.r, glow = game.config.glow;
    ctx.save();
    ctx.translate(this.x, this.y);
    if (glow) { ctx.shadowColor = this.color; ctx.shadowBlur = 14; }
    ctx.strokeStyle = this.color;
    ctx.fillStyle = 'rgba(20,14,44,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.5, r * 0.5, 0, 0, TAU);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -r * 0.25, r * 0.72, Math.PI, TAU);
    ctx.closePath();
    ctx.fillStyle = 'rgba(180,240,255,0.35)';
    ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    var blink = 0.4 + 0.6 * Math.abs(Math.sin(game.time * 6));
    ctx.globalAlpha = blink;
    ctx.fillStyle = '#8ef5c8';
    for (var i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(i * r * 0.5, r * 0.18, r * 0.11, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };

  /* ==========================================================================
   * 6. MOTOR DEL JUEGO
   * ======================================================================= */
  function AsteroidGameEngine() {
    this.ready = false;
    this.state = 'boot';
    this.config = merge(DEFAULT_CONFIG, null);
    this.callbacks = {};
    this.audio = new AudioManager({}, {});
    this.effectAudio = null;
    this.particles = new Particles(DEFAULT_CONFIG.maxParticles);
    this.ship = null;
    this.asteroids = [];
    this.bullets = [];
    this.enemyBullets = [];
    this.capsules = [];
    this.floaters = [];
    this.ufo = null;
    this.stars = [];
    this.uiButtons = {};
    this.input = { turn: 0, thrust: 0, fire: false };
    this.keys = { left: false, right: false, forward: false, backward: false, fire: false };
    this._pointerMap = new Map();
    this.joystickInput = { x: 0, y: 0 };
    this._listeners = [];
    this._astroId = 0;
    this._letterBag = [];
    this._lastLetter = null;
    this._lastTs = 0;
    this._needsResize = false;
    this._lastResizeTry = -10;
    this.time = 0;
    this.shake = 0;
    this.score = 0;
    this.best = 0;
    this.lives = 3;
    this.level = 1;
    this.timeLeft = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.respawnTimer = 0;
    this.capsuleTimer = 8;
    this.ufoTimer = 18;
    this.levelClearT = 1.2;
    this.bannerT = 0;
    this.bannerText = '';
    this.pendingChallenge = null;
    this._challengeTimer = null;
    this.pausedByHost = false;
    this.gameOverAt = -10;
    this.boost = { active: null, timeLeft: 0, total: DEFAULT_CONFIG.boostDuration };
    this.rafId = null;
    this._loop = this._loop.bind(this);
    this.api = null;
  }

  /* ------------------------- 6.1 API pública --------------------------- */
  AsteroidGameEngine.prototype.init = function (container, callbacks, config) {
    if (this.ready) this.destroy();

    this.container = (typeof container === 'string')
      ? document.querySelector(container)
      : (container || null);

    this.callbacks = merge({}, callbacks || {});
    this.config = merge(DEFAULT_CONFIG, config || {});
    this.config.texts = merge(DEFAULT_CONFIG.texts, (config && config.texts) || (callbacks && callbacks.texts) || {});
    this.config.palette = merge(DEFAULT_CONFIG.palette, (config && config.palette) || {});

    var audioMap = this.config.audioMap ||
                   (callbacks && callbacks.audioMap) ||
                   (config && config.audio) || {};
    if (audioMap && !Object.keys(audioMap).length) audioMap = {};

    this.audio = new AudioManager(audioMap, this.config.audio);
    this.particles = new Particles(this.config.maxParticles);

    this._setupDOM();
    this._bindEvents();
    this.resize();

    this.ship = new Ship(this);
    this.ship.active = false;
    this.best = this._loadBest();

    var self = this;
    this.api = {
      pause: function () { return self.pause(); },
      resume: function () { return self.resume(); },
      addLife: function (n) { return self.addLife(n); },
      addTime: function (s) { return self.addTime(s); },
      activateBoost: function (t) { return self.activateBoost(t); },
      denyBoost: function () { return self.denyBoost(); },
      gameOver: function () { return self.gameOver(); },
      start: function () { return self.start(); },
      setMuted: function (m) { return self.setMuted(m); },
      getSnapshot: function () { return self.getSnapshot(); }
    };

    this.ready = true;
    this._enterMenu();
    this._lastTs = 0;
    this.rafId = global.requestAnimationFrame(this._loop);
    this._emit('onReady', this.getSnapshot());
    return this;
  };

  AsteroidGameEngine.prototype.start = function () {
    if (!this.ready) return;
    this._resetWorld();
    this.pausedByHost = false;
    this._setState('playing');
    this._emit('onStart', this.getSnapshot());
  };

  AsteroidGameEngine.prototype.restart = function () { this.start(); };

  AsteroidGameEngine.prototype.pause = function () {
    if (!this.ready) return;
    if (this.state === 'playing') {
      this.pausedByHost = true;
      this._clearInput();
      this.audio.stopLoop('thrust');
      this._setState('paused');
      this._emit('onPause', this.getSnapshot());
    }
  };

  AsteroidGameEngine.prototype.resume = function () {
    if (!this.ready) return;
    this._resumeFromChallenge();
  };

  AsteroidGameEngine.prototype.addLife = function (count) {
    if (!this.ready) return;
    var n = Math.max(1, parseInt(count, 10) || 1);
    this.lives += n;
    var p = this.pendingChallenge;
    if (p && p.kind === 'life') {
      this.respawnTimer = 0.9;
      this.ship.dead = true;
      this._resumeFromChallenge('life');
    }
    this._floater(this.w / 2, this.h * 0.3, '+1 VIDA', '#8ef5c8');
    this.audio.play('powerup');
    this._emit('onLifeAdded', this.getSnapshot());
  };

  AsteroidGameEngine.prototype.addTime = function (seconds) {
    if (!this.ready) return;
    var s = Number(seconds);
    if (!isFinite(s)) s = 0;
    this.timeLeft = Math.max(0, this.timeLeft) + s;
    if (this.timeLeft <= 0) this.timeLeft = 30;
    var p = this.pendingChallenge;
    if (p && p.kind === 'time') {
      this._resumeFromChallenge('time');
    }
    this._floater(this.w / 2, this.h * 0.3, '+' + Math.round(s) + 's', '#ffe066');
    this.audio.play('powerup');
    this._emit('onTimeAdded', this.getSnapshot());
  };

  AsteroidGameEngine.prototype.activateBoost = function (type) {
    if (!this.ready) return;
    var key = String(type || '').toLowerCase();
    if (!BOOST_DEFS[key]) key = 'double';
    this.boost = { active: key, timeLeft: this.config.boostDuration, total: this.config.boostDuration };
    this.audio.play('powerup');
    if (this.ship && !this.ship.dead) {
      this.particles.ring(this.ship.x, this.ship.y, BOOST_DEFS[key].color, this.ship.r * 2);
      this.particles.explosion(this.ship.x, this.ship.y, {
        count: 18, speed: 130, size: 2.4 * this.scale, life: 0.5,
        colors: [BOOST_DEFS[key].color, '#ffffff'], smoke: false, ring: false
      });
      this._floater(this.ship.x, this.ship.y - this.ship.r * 2.4, boostLabel(key, this.config.texts), BOOST_DEFS[key].color);
    }
    var p = this.pendingChallenge;
    if (p && p.kind === 'boost') {
      this._resumeFromChallenge('boost');
    } else if (this.state === 'challenge') {
      this._resumeFromChallenge('boost');
    }
    this._emit('onBoostActivated', { type: key, duration: this.config.boostDuration });
  };

  AsteroidGameEngine.prototype.denyBoost = function () {
    if (!this.ready) return;
    this._resumeFromChallenge('boost');
  };

  AsteroidGameEngine.prototype.gameOver = function () {
    if (!this.ready) return;
    this._clearPending();
    this._clearInput();
    this.audio.stopAllLoops();
    if (this.ship) { this.ship.dead = true; this.ship.active = false; }
    if (this.state !== 'gameover') {
      this.audio.play('gameOver');
      this._saveBest();
      this.gameOverAt = this.time;
      this._setState('gameover');
      this._emit('onGameOver', this.getSnapshot());
    }
  };

  AsteroidGameEngine.prototype.setAudioMap = function (map) { this.audio.setMap(map || {}); };
  AsteroidGameEngine.prototype.playEffect = function (key, onError, audioMap, volume) {
    if (!audioMap) return this.audio.play(key, onError, undefined, volume);
    if (!this.effectAudio) this.effectAudio = new AudioManager({}, this.audio.options);
    var effectMap = {};
    if (typeof audioMap[key] === 'string') effectMap[key] = audioMap[key];
    this.effectAudio.setMap(effectMap);
    this.effectAudio.setVolume(this.audio.options.volume);
    return this.effectAudio.play(key, onError, undefined, volume);
  };
  AsteroidGameEngine.prototype.setMuted = function (m) { this.audio.setMuted(!!m); this._emit('onMuteChanged', { muted: this.audio.options.muted }); };
  AsteroidGameEngine.prototype.setVolume = function (v) { this.audio.setVolume(v); };
  AsteroidGameEngine.prototype.getSnapshot = function () {
    return {
      state: this.state,
      score: this.score,
      best: this.best,
      lives: this.lives,
      level: this.level,
      timeLeft: Math.max(0, this.timeLeft),
      boost: this.boost.active,
      boostTimeLeft: this.boost.timeLeft,
      pendingChallenge: this.pendingChallenge ? this.pendingChallenge.kind : null,
      version: VERSION
    };
  };

  AsteroidGameEngine.prototype.destroy = function () {
    if (this.rafId) global.cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this._listeners.forEach(function (L) {
      try { L[0].removeEventListener(L[1], L[2], L[3]); } catch (e) {}
    });
    this._listeners.length = 0;
    if (this._ro) { try { this._ro.disconnect(); } catch (e) {} this._ro = null; }
    this.audio.stopAllLoops();
    if (this._challengeTimer) { clearTimeout(this._challengeTimer); this._challengeTimer = null; }
    if (this.root && this.root.parentNode) this.root.parentNode.removeChild(this.root);
    if (this._createdWrapper && this.host && this.host.parentNode) this.host.parentNode.removeChild(this.host);
    this.root = this.canvas = this.ctx = this.bg = null;
    this.ready = false;
    this.state = 'boot';
  };

  /* ------------------------- 6.2 DOM / eventos -------------------------- */
  AsteroidGameEngine.prototype._setupDOM = function () {
    var container = this.container;
    this._createdWrapper = false;
    if (!container) {
      container = document.createElement('div');
      container.style.position = 'fixed';
      container.style.top = '0';
      container.style.left = '0';
      container.style.width = '100%';
      container.style.height = '100%';
      document.body.appendChild(container);
      this._createdWrapper = true;
    }
    this.host = container;

    var root = document.createElement('div');
    root.className = 'asteroid-game-root';
    root.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden;background:#04040e;' +
      'display:flex;align-items:center;justify-content:center;touch-action:none;' +
      '-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;';

    var canvas = document.createElement('canvas');
    canvas.className = 'asteroid-game-canvas';
    canvas.style.cssText = 'display:block;touch-action:none;-webkit-user-select:none;user-select:none;' +
      '-webkit-tap-highlight-color:transparent;background:#04040e;';

    root.appendChild(canvas);
    container.appendChild(root);
    this.root = root;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  };

  AsteroidGameEngine.prototype._add = function (target, type, fn, opts) {
    var bound = fn.bind(this);
    this._listeners.push([target, type, bound, opts]);
    target.addEventListener(type, bound, opts);
  };

  AsteroidGameEngine.prototype._bindEvents = function () {
    var c = this.canvas;
    this._add(c, 'pointerdown', this._onPointerDown);
    this._add(c, 'pointermove', this._onPointerMove);
    this._add(c, 'pointerup', this._onPointerUp);
    this._add(c, 'pointercancel', this._onPointerUp);
    this._add(c, 'lostpointercapture', this._onPointerUp);
    this._add(c, 'contextmenu', this._prevent);
    this._add(global, 'keydown', this._onKeyDown);
    this._add(global, 'keyup', this._onKeyUp);
    this._add(global, 'blur', this._onBlur);
    this._add(document, 'visibilitychange', this._onVisibility);
    this._add(global, 'resize', this._onResizeEvt);
    this._add(global, 'orientationchange', this._onResizeEvt);
    if (global.ResizeObserver) {
      var self = this;
      this._ro = new global.ResizeObserver(function () { self._onResizeEvt(); });
      try { this._ro.observe(this.host); } catch (e) {}
    }
  };

  AsteroidGameEngine.prototype._prevent = function (e) { if (e && e.cancelable) e.preventDefault(); };

  AsteroidGameEngine.prototype._point = function (cx, cy) {
    var r = this.canvas.getBoundingClientRect();
    var sx = r.width ? (this.w / r.width) : 1;
    var sy = r.height ? (this.h / r.height) : 1;
    return { x: (cx - r.left) * sx, y: (cy - r.top) * sy };
  };

  AsteroidGameEngine.prototype._onResizeEvt = function () { this._needsResize = true; };
  AsteroidGameEngine.prototype._onBlur = function () {
    this._clearInput();
    if (this.config.autoPauseOnBlur && this.state === 'playing') { this.pausedByHost = false; this.pause(); this.pausedByHost = false; }
  };
  AsteroidGameEngine.prototype._onVisibility = function () {
    if (document.hidden && this.config.autoPauseOnBlur && this.state === 'playing') this.pause();
  };

  AsteroidGameEngine.prototype._unlockAudio = function () {
    if (!this._audioUnlocked) { this._audioUnlocked = true; this.audio.unlock(); }
  };

  AsteroidGameEngine.prototype._onPointerDown = function (e) {
    if (e.cancelable) e.preventDefault();
    this._unlockAudio();
    var p = this._point(e.clientX, e.clientY);
    if (this._handleUITap(p)) return;
    if (this.state !== 'playing') { this._onTapWorld(); return; }
    if (this._inCircle(p, this.controls.fire)) {
      this._pointerMap.set(e.pointerId, 'fire');
    } else if (p.y > this.h * 0.62 && p.x < this.w * 0.68) {
      this._pointerMap.set(e.pointerId, 'joystick');
      this._updateJoystick(p);
    } else {
      return;
    }
    if (this.canvas.setPointerCapture) this.canvas.setPointerCapture(e.pointerId);
  };

  AsteroidGameEngine.prototype._onPointerMove = function (e) {
    var control = this._pointerMap.get(e.pointerId);
    if (!control) return;
    if (e.cancelable) e.preventDefault();
    if (control === 'joystick') this._updateJoystick(this._point(e.clientX, e.clientY));
  };

  AsteroidGameEngine.prototype._onPointerUp = function (e) {
    var control = this._pointerMap.get(e.pointerId);
    if (!control) return;
    this._pointerMap.delete(e.pointerId);
    if (control === 'joystick') this.joystickInput.x = this.joystickInput.y = 0;
  };

  AsteroidGameEngine.prototype._updateJoystick = function (p) {
    var stick = this.controls.joystick;
    var dx = p.x - stick.x, dy = p.y - stick.y;
    var length = Math.sqrt(dx * dx + dy * dy);
    var scale = length > stick.r ? stick.r / length : 1;
    this.joystickInput.x = dx * scale / stick.r;
    this.joystickInput.y = -dy * scale / stick.r;
  };

  AsteroidGameEngine.prototype._onKeyDown = function (e) {
    var k = e.key;
    if (!k) return;
    if (this.state !== 'playing') {
      var stateUsed = true;
      if (k === 'Enter' && (this.state === 'menu' || this.state === 'gameover')) {
        this.start();
      } else if ((k === 'p' || k === 'P' || k === 'Escape') && this.state === 'paused') {
        this.resume();
      } else {
        stateUsed = false;
      }
      if (stateUsed && e.preventDefault) e.preventDefault();
      this._unlockAudio();
      return;
    }
    var used = true;
    switch (k) {
      case 'ArrowLeft': case 'a': case 'A': this.keys.left = true; break;
      case 'ArrowRight': case 'd': case 'D': this.keys.right = true; break;
      case 'ArrowUp': case 'w': case 'W': this.keys.forward = true; break;
      case 'ArrowDown': case 's': case 'S': this.keys.backward = true; break;
      case ' ': case 'Spacebar': this.keys.fire = true; break;
      case 'p': case 'P': case 'Escape':
        if (this.state === 'playing') this.pause(); else if (this.state === 'paused') this.resume();
        break;
      case 'Enter':
        if (this.state === 'menu' || this.state === 'gameover') this.start();
        break;
      default: used = false;
    }
    if (used && e.preventDefault) e.preventDefault();
    this._unlockAudio();
  };

  AsteroidGameEngine.prototype._onKeyUp = function (e) {
    var k = e.key;
    switch (k) {
      case 'ArrowLeft': case 'a': case 'A': this.keys.left = false; break;
      case 'ArrowRight': case 'd': case 'D': this.keys.right = false; break;
      case 'ArrowUp': case 'w': case 'W': this.keys.forward = false; break;
      case 'ArrowDown': case 's': case 'S': this.keys.backward = false; break;
      case ' ': case 'Spacebar': this.keys.fire = false; break;
      default: break;
    }
  };

  AsteroidGameEngine.prototype._handleUITap = function (p) {
    var pause = this.uiButtons.pause, mute = this.uiButtons.mute;
    if (this._inCircle(p, mute)) { this.setMuted(!this.audio.options.muted); return true; }
    if (this._inCircle(p, pause)) {
      if (this.state === 'playing') { this.pausedByHost = false; this.pause(); }
      else if (this.state === 'paused') this.resume();
      return true;
    }
    return false;
  };

  AsteroidGameEngine.prototype._inCircle = function (p, b) {
    if (!b) return false;
    var rr = b.r * 1.35;
    return dist2(p.x, p.y, b.x, b.y) <= rr * rr;
  };

  AsteroidGameEngine.prototype._onTapWorld = function () {
    if (this.state === 'menu') this.start();
    else if (this.state === 'gameover' && (this.time - this.gameOverAt) > 0.8) this.start();
    else if (this.state === 'paused' && !this.pausedByHost) this.resume();
  };

  AsteroidGameEngine.prototype._syncInput = function () {
    this.input.turn = clamp((this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0) + this.joystickInput.x, -1, 1);
    this.input.thrust = clamp((this.keys.forward ? 1 : 0) - (this.keys.backward ? 1 : 0) + this.joystickInput.y, -1, 1);
    this.input.fire = this.keys.fire || Array.from(this._pointerMap.values()).includes('fire');
  };

  AsteroidGameEngine.prototype._clearInput = function () {
    this.keys.left = this.keys.right = this.keys.forward = this.keys.backward = this.keys.fire = false;
    this.input.turn = this.input.thrust = this.input.fire = false;
    this.joystickInput.x = this.joystickInput.y = 0;
    this._pointerMap.clear();
  };

  /* ------------------------- 6.3 Layout / resize ------------------------- */
  AsteroidGameEngine.prototype.resize = function () {
    if (!this.canvas || !this.host) return;
    var rect = this.host.getBoundingClientRect();
    var cw = Math.max(0, Math.floor(rect.width || this.host.clientWidth || global.innerWidth || 360));
    var ch = Math.max(0, Math.floor(rect.height || this.host.clientHeight || global.innerHeight || 640));
    if (cw < 2 || ch < 2) return;

    var prevW = this.w, prevH = this.h;
    var w = cw, h = ch;
    if (this.config.keepAspect) {
      var ar = this.config.aspectRatio;
      if (cw / ch > ar) { w = Math.floor(ch * ar); h = ch; }
      else { w = cw; h = Math.floor(cw / ar); }
    }
    this.w = Math.max(2, w);
    this.h = Math.max(2, h);

    var dpr = clamp(global.devicePixelRatio || 1, 1, 2.5);
    this.dpr = dpr;
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.canvas.style.width = this.w + 'px';
    this.canvas.style.height = this.h + 'px';

    this.scale = clamp(Math.min(this.w, this.h) / 430, 0.62, 1.75);

    if (prevW && prevH && (prevW !== this.w || prevH !== this.h)) {
      var kx = this.w / prevW, ky = this.h / prevH;
      var rescale = function (arr) {
        arr.forEach(function (o) { o.x *= kx; o.y *= ky; });
      };
      rescale(this.asteroids); rescale(this.bullets);
      rescale(this.enemyBullets); rescale(this.capsules);
      rescale(this.floaters);
      if (this.ship) { this.ship.x *= kx; this.ship.y *= ky; this.ship.r = 13 * this.scale; }
      if (this.ufo) { this.ufo.x *= kx; this.ufo.y *= ky; this.ufo.baseY *= ky; }
    }

    this._layoutControls();
    this._buildBackground();
    this._buildStars();
  };

  AsteroidGameEngine.prototype._layoutControls = function () {
    var w = this.w, h = this.h;
    var R = clamp(Math.min(w * 0.112, h * 0.062), 28, 54);
    var pad = clamp(w * 0.038, 12, 26);
    var padB = clamp(h * 0.032, 14, 34);
    var Rf = R * 1.18;
    this.controls = {
      joystick: { x: pad + R * 1.15, y: h - padB - R * 1.15, r: R },
      fire: { x: w - pad - Rf, y: h - padB - Rf, r: Rf }
    };

    var uiR = clamp(R * 0.42, 13, 20);
    var hudTop = pad + 44 * this.scale;
    this.uiButtons.pause = { x: w - pad - uiR, y: hudTop + uiR, r: uiR, color: '#9fb6e6' };
    this.uiButtons.mute = { x: w - pad - uiR * 3.1, y: hudTop + uiR, r: uiR, color: '#9fb6e6' };
    this.hud = { pad: pad, uiR: uiR };
  };

  AsteroidGameEngine.prototype._buildStars = function () {
    var count = clamp(Math.floor(this.w * this.h / 5200), 40, 190);
    this.stars = [];
    for (var i = 0; i < count; i++) {
      var z = rand(0.25, 1);
      this.stars.push({
        x: rand(0, this.w), y: rand(0, this.h),
        r: rand(0.5, 1.7) * z * this.scale + 0.25,
        z: z, ph: rand(0, TAU), sp: rand(0.6, 2.4),
        c: Math.random() < 0.12 ? '#bfe4ff' : (Math.random() < 0.1 ? '#ffd9e8' : '#ffffff')
      });
    }
  };

  AsteroidGameEngine.prototype._buildBackground = function () {
    try {
      var c = document.createElement('canvas');
      c.width = Math.max(2, Math.floor(this.w * this.dpr));
      c.height = Math.max(2, Math.floor(this.h * this.dpr));
      var x = c.getContext('2d');
      x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      var g = x.createLinearGradient(0, 0, 0, this.h);
      g.addColorStop(0, '#05030f');
      g.addColorStop(0.42, '#0a0b26');
      g.addColorStop(0.78, '#080619');
      g.addColorStop(1, '#03030c');
      x.fillStyle = g;
      x.fillRect(0, 0, this.w, this.h);

      var nebs = [
        { cx: 0.22, cy: 0.18, r: 0.62, col: 'rgba(72,44,140,0.34)' },
        { cx: 0.82, cy: 0.42, r: 0.55, col: 'rgba(20,90,150,0.26)' },
        { cx: 0.4, cy: 0.88, r: 0.7, col: 'rgba(140,30,90,0.20)' }
      ];
      for (var i = 0; i < nebs.length; i++) {
        var n = nebs[i];
        var cx = n.cx * this.w, cy = n.cy * this.h;
        var rr = n.r * Math.max(this.w, this.h) * 0.6;
        var rg = x.createRadialGradient(cx, cy, 0, cx, cy, rr);
        rg.addColorStop(0, n.col);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = rg;
        x.fillRect(0, 0, this.w, this.h);
      }

      var v = x.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * 0.25,
                                     this.w / 2, this.h / 2, Math.max(this.w, this.h) * 0.78);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, 'rgba(0,0,0,0.6)');
      x.fillStyle = v;
      x.fillRect(0, 0, this.w, this.h);

      this.bg = c;
    } catch (e) { this.bg = null; }
  };

  /* ------------------------- 6.4 Mundo / spawn --------------------------- */
  AsteroidGameEngine.prototype._wrap = function (o, margin) {
    var w = this.w, h = this.h;
    if (o.x < -margin) o.x = w + margin;
    else if (o.x > w + margin) o.x = -margin;
    if (o.y < -margin) o.y = h + margin;
    else if (o.y > h + margin) o.y = -margin;
  };

  AsteroidGameEngine.prototype._enterMenu = function () {
    this._resetWorld();
    this.ship.active = false;
    this.state = 'menu';
  };

  AsteroidGameEngine.prototype._resetWorld = function () {
    this.score = 0;
    this.lives = this.config.lives;
    this.timeLeft = this.config.sessionSeconds;
    this.level = 1;
    this.combo = 0;
    this.comboTimer = 0;
    this.nextExtraLife = this.config.extraLifeScore || 0;
    this.boost = { active: null, timeLeft: 0, total: this.config.boostDuration };
    this.asteroids.length = 0;
    this._letterBag.length = 0;
    this._lastLetter = null;
    this.bullets.length = 0;
    this.enemyBullets.length = 0;
    this.capsules.length = 0;
    this.floaters.length = 0;
    this.particles.clear();
    this.ufo = null;
    this.ufoTimer = rand(14, 24);
    this.capsuleTimer = rand(this.config.capsuleInterval[0], this.config.capsuleInterval[1]) * 0.55;
    this.levelClearT = this.config.levelClearDelay;
    this.respawnTimer = 0;
    this.shake = 0;
    this.bannerT = 0;
    this.pendingChallenge = null;
    if (this._challengeTimer) { clearTimeout(this._challengeTimer); this._challengeTimer = null; }
    if (!this.ship) this.ship = new Ship(this);
    this.ship.reset(true, this);
    this._spawnWave();
    this._clearInput();
  };

  AsteroidGameEngine.prototype._spawnWave = function () {
    var n = clamp(this.config.baseAsteroids + (this.level - 1), 3, this.config.maxWave);
    for (var i = 0; i < n; i++) this._spawnAsteroid(3);
  };

  AsteroidGameEngine.prototype._nextLetter = function () {
    if (!this._letterBag.length) {
      for (var i = 0; i < 26; i++) this._letterBag.push(String.fromCharCode(65 + i));
      for (var j = this._letterBag.length - 1; j > 0; j--) {
        var swapIndex = randInt(0, j);
        var letter = this._letterBag[j];
        this._letterBag[j] = this._letterBag[swapIndex];
        this._letterBag[swapIndex] = letter;
      }
      if (this._letterBag.length > 1 && this._letterBag[this._letterBag.length - 1] === this._lastLetter) {
        var first = this._letterBag[0];
        this._letterBag[0] = this._letterBag[this._letterBag.length - 1];
        this._letterBag[this._letterBag.length - 1] = first;
      }
    }
    this._lastLetter = this._letterBag.pop();
    return this._lastLetter;
  };

  AsteroidGameEngine.prototype._spawnAsteroid = function (size, x, y, opts) {
    opts = opts || {};
    var s = this.scale;
    if (this.asteroids.length >= this.config.maxAsteroids) return null;
    if (x == null || y == null) {
      var tries = 0;
      do {
        var edge = randInt(0, 3);
        if (edge === 0) { x = rand(0, this.w); y = -50 * s; }
        else if (edge === 1) { x = this.w + 50 * s; y = rand(0, this.h); }
        else if (edge === 2) { x = rand(0, this.w); y = this.h + 50 * s; }
        else { x = -50 * s; y = rand(0, this.h); }
        tries++;
      } while (this.ship && !this.ship.dead && this.ship.active &&
               dist2(x, y, this.ship.x, this.ship.y) < Math.pow(150 * s, 2) && tries < 8);
    }
    var a = new Asteroid(this, size, x, y, opts);
    this.asteroids.push(a);
    return a;
  };

  AsteroidGameEngine.prototype._spawnCapsule = function (type, x, y) {
    if (this.capsules.length >= this.config.maxCapsules) return null;
    var s = this.scale;
    if (x == null || y == null) {
      var tries = 0;
      do {
        x = rand(this.w * 0.12, this.w * 0.88);
        y = rand(this.h * 0.16, this.h * 0.62);
        tries++;
      } while (this.ship && this.ship.active && !this.ship.dead &&
               dist2(x, y, this.ship.x, this.ship.y) < Math.pow(120 * s, 2) && tries < 10);
    }
    var c = new Capsule(this, type, x, y);
    this.capsules.push(c);
    this.particles.ring(c.x, c.y, c.def.color, 12);
    this._emit('onCapsuleSpawned', { type: c.type });
    return c;
  };

  AsteroidGameEngine.prototype._nextLevel = function () {
    this.level++;
    this.levelClearT = this.config.levelClearDelay;
    this.timeLeft += this.config.levelBonusSeconds;
    this._spawnWave();
    this.bannerText = String(this.config.texts.levelUp).replace('{n}', this.level);
    this.bannerT = 2;
    this.audio.play('powerup');
    this._emit('onLevelUp', { level: this.level });
  };

  /* ------------------------- 6.5 Acciones -------------------------------- */
  AsteroidGameEngine.prototype._handleFire = function () {
    var s = this.ship;
    if (!s || s.dead || s.fireCooldown > 0 || s.overheatTimer > 0 || !this.input.fire) return;
    var boost = this.boost.active;
    var cd = boost === 'laser' ? 0.1 : (boost === 'double' ? 0.19 : 0.22);
    s.fireCooldown = cd;
    s.heat = Math.min(1, s.heat + (boost === 'laser' ? 0.055 : 0.07));
    if (s.heat >= 1) s.overheatTimer = 1.45;
    var speed = (boost === 'laser' ? 760 : 570) * Math.max(0.82, this.scale);
    var kind = boost === 'laser' ? 'laser' : 'normal';
    var nose = s.r * 1.3;

    if (this.bullets.length > this.config.maxBullets) this.bullets.shift();

    var self = this;
    var shoot = function (sideOffset) {
      var perp = s.angle + Math.PI / 2;
      var bx = s.x + Math.cos(s.angle) * nose + Math.cos(perp) * sideOffset;
      var by = s.y + Math.sin(s.angle) * nose + Math.sin(perp) * sideOffset;
      self.bullets.push(new Bullet(self, bx, by, s.angle, speed, kind, s));
      self.particles.trail(bx, by, Math.cos(s.angle) * 40, Math.sin(s.angle) * 40,
        kind === 'laser' ? '#ffb3c1' : '#fff3b0', 1.8 * self.scale, 0.16);
    };

    if (boost === 'double') { shoot(-6 * this.scale); shoot(6 * this.scale); }
    else shoot(0);

    this.audio.play('laser');
    this.shake = Math.max(this.shake, kind === 'laser' ? 1.6 : 1);
  };

  AsteroidGameEngine.prototype._addScore = function (n, x, y, color) {
    this.score += n;
    this._floater(x, y, '+' + n, color || '#ffe066');
    if (this.nextExtraLife && this.score >= this.nextExtraLife) {
      this.nextExtraLife += this.config.extraLifeScore;
      this.lives++;
      this._floater(this.w / 2, this.h * 0.36, '¡VIDA EXTRA!', '#8ef5c8');
      this.audio.play('powerup');
      this._emit('onExtraLife', { lives: this.lives });
    }
    this._emit('onScore', { score: this.score });
  };

  AsteroidGameEngine.prototype._floater = function (x, y, text, color) {
    if (this.floaters.length > 24) this.floaters.shift();
    this.floaters.push({ x: x, y: y, text: text, color: color || '#fff', life: 1.05, max: 1.05 });
  };

  AsteroidGameEngine.prototype._letterFloater = function (x, y, letter) {
    if (this.floaters.length > 24) this.floaters.shift();
    this.floaters.push({
      x: x, y: y, text: letter, color: '#f2f7ff',
      driftX: rand(-9, 9) * this.scale,
      life: 1.4, max: 1.4, type: 'letter'
    });
  };

  AsteroidGameEngine.prototype._updateFloaters = function (dt) {
    for (var i = this.floaters.length - 1; i >= 0; i--) {
      var f = this.floaters[i];
      f.life -= dt;
      if (f.type === 'letter') f.x += f.driftX * dt;
      f.y -= (f.type === 'letter' ? 16 : 26) * dt * this.scale;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }
  };

  AsteroidGameEngine.prototype._destroyAsteroid = function (index, hx, hy) {
    var a = this.asteroids[index];
    if (!a) return;
    this.asteroids.splice(index, 1);

    this.combo = Math.min(this.config.comboMax, this.combo + 1);
    this.comboTimer = this.config.comboWindow;
    var gained = Math.round(a.points * (1 + (this.combo - 1) * 0.25));
    this._addScore(gained, a.x, a.y - a.r * 0.6, '#ffe066');

    this.particles.explosion(a.x, a.y, {
      count: 8 + a.size * 7,
      speed: 70 + a.size * 45,
      size: (1.6 + a.size * 0.9) * this.scale,
      life: 0.7,
      colors: [a.color, '#ffffff', '#ffd9a0'],
      ring: a.size === 3 ? 'rgba(180,215,255,0.55)' : null,
      ringSize: a.r * 1.4
    });
    this._letterFloater(a.x, a.y, a.letter);
    if (!this.audio.options.muted) {
      if (global.EnglishTimeApp && typeof global.EnglishTimeApp.playLetter === 'function') {
        global.EnglishTimeApp.playLetter(a.letter, null, null, { allowSpeechFallback: true });
      } else {
        this.audio.playLetter(a.letter);
      }
    }
    this.audio.play('explosion');
    this.shake = Math.max(this.shake, 1.6 + a.size * 1.7);

    if (a.size > 1) {
      for (var i = 0; i < 2; i++) {
        this._spawnAsteroid(a.size - 1, a.x + rand(-a.r * 0.3, a.r * 0.3), a.y + rand(-a.r * 0.3, a.r * 0.3), {
          angle: Math.atan2(a.y - (hy == null ? a.y : hy), a.x - (hx == null ? a.x : hx)) + rand(-1.1, 1.1),
          speedMul: rand(0.9, 1.2),
          color: a.color
        });
      }
    }
    if (Math.random() < this.config.capsuleDropChance && this.capsules.length < this.config.maxCapsules) {
      this._spawnCapsule(null, a.x, a.y);
    }
  };

  AsteroidGameEngine.prototype.killShip = function () {
    var s = this.ship;
    if (!s || s.dead) return;
    s.dead = true;
    s.thrusting = false;
    this.audio.stopLoop('thrust');
    this.audio.play('explosion');
    this.particles.explosion(s.x, s.y, {
      count: 44, speed: 230, size: 3 * this.scale, life: 1.1,
      colors: ['#ffffff', '#5ff1ff', '#ffd166', '#ff5d73'],
      ring: 'rgba(120,230,255,0.7)', ringSize: s.r * 2
    });
    this.shake = Math.max(this.shake, 12);
    this.combo = 0;
    this.lives = Math.max(0, this.lives - 1);
    this._emit('onLifeLost', { lives: this.lives });

    if (this.lives <= 0) {
      this.respawnTimer = 0;
      this._triggerChallenge('life');
    } else {
      this.respawnTimer = 1.8;
    }
  };

  /* ------------------------- 6.6 Retos / callbacks ----------------------- */
  AsteroidGameEngine.prototype._setState = function (s) {
    if (this.state === s) return;
    var prev = this.state;
    this.state = s;
    this._emit('onStateChange', { state: s, prev: prev });
  };

  AsteroidGameEngine.prototype._clearPending = function () {
    this.pendingChallenge = null;
    if (this._challengeTimer) { clearTimeout(this._challengeTimer); this._challengeTimer = null; }
  };

  AsteroidGameEngine.prototype._resumeFromChallenge = function (kind) {
    if (!this.ready) return false;
    var pending = this.pendingChallenge;
    if (kind) {
      if (pending && pending.kind !== kind) return false;
      if (!pending && this.state !== 'challenge') return false;
    } else if (this.state !== 'paused' && this.state !== 'challenge') {
      return false;
    }
    this._clearPending();
    this._clearInput();
    this.pausedByHost = false;
    this._lastTs = 0;
    this._setState('playing');
    this._emit('onResume', this.getSnapshot());
    return true;
  };

  AsteroidGameEngine.prototype._triggerChallenge = function (kind, data) {
    if (this.pendingChallenge) return;
    this.pendingChallenge = { kind: kind, data: data || null, at: this.time };
    this._clearInput();
    this.audio.stopLoop('thrust');
    this._setState('challenge');

    var self = this;
    var snap = this.getSnapshot();

    if (this.config.challengeTimeoutMs > 0) {
      this._challengeTimer = setTimeout(function () {
        if (self.pendingChallenge) self._resolveDefault(kind);
      }, this.config.challengeTimeoutMs);
    }

    try {
      if (kind === 'life') {
        if (isFn(this.callbacks.onNeedLife)) this.callbacks.onNeedLife(snap, this.api);
        else this._resolveDefault(kind);
      } else if (kind === 'time') {
        if (isFn(this.callbacks.onTimeExpired)) this.callbacks.onTimeExpired(snap, this.api);
        else this._resolveDefault(kind);
      } else if (kind === 'boost') {
        var type = (data && data.type) || 'double';
        if (isFn(this.callbacks.onBoostChallenge)) this.callbacks.onBoostChallenge(type, snap, this.api);
        else this._resolveDefault(kind);
      }
    } catch (err) {
      if (global.console && console.error) console.error('[AsteroidGame] callback falló:', err);
      this._resolveDefault(kind);
    }
  };

  AsteroidGameEngine.prototype._resolveDefault = function (kind) {
    if (kind === 'boost') this.denyBoost();
    else this.gameOver();
  };

  AsteroidGameEngine.prototype._emit = function (name, payload) {
    var fn = this.callbacks && this.callbacks[name];
    if (isFn(fn)) {
      try { fn(payload, this.api); }
      catch (err) { if (global.console && console.error) console.error('[AsteroidGame] ' + name + ':', err); }
    }
  };

  AsteroidGameEngine.prototype._loadBest = function () {
    try { return parseInt(global.localStorage.getItem('asteroid-game-best') || '0', 10) || 0; }
    catch (e) { return 0; }
  };

  AsteroidGameEngine.prototype._saveBest = function () {
    try {
      if (this.score > this.best) {
        this.best = this.score;
        global.localStorage.setItem('asteroid-game-best', String(this.best));
      }
    } catch (e) {}
  };

  /* ------------------------- 6.7 Bucle principal ------------------------- */
  AsteroidGameEngine.prototype._loop = function (ts) {
    this.rafId = global.requestAnimationFrame(this._loop);

    if (this._needsResize || (this.time - this._lastResizeTry > 0.5 && (!this.w || this.w < 2))) {
      this._needsResize = false;
      this._lastResizeTry = this.time;
      this.resize();
    }
    if (!this.ctx) return;

    if (!this._lastTs) this._lastTs = ts;
    var dt = (ts - this._lastTs) / 1000;
    this._lastTs = ts;
    if (!(dt > 0)) dt = 0;
    dt = Math.min(dt, 0.05);
    this.time += dt;

    if (this.state === 'playing') this._update(dt);
    else if (this.state === 'menu' || this.state === 'gameover') this._updateIdle(dt);

    this._render(dt);
  };

  AsteroidGameEngine.prototype._updateIdle = function (dt) {
    for (var i = 0; i < this.asteroids.length; i++) this.asteroids[i].update(dt, this);
    for (var j = 0; j < this.capsules.length; j++) this.capsules[j].update(dt, this);
    this.particles.update(dt);
    this._updateFloaters(dt);
    if (this.bannerT > 0) this.bannerT -= dt;
  };

  AsteroidGameEngine.prototype._update = function (dt) {
    var s = this.ship;

    /* tiempo de sesión */
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this._triggerChallenge('time');
      return;
    }

    /* combo */
    if (this.comboTimer > 0) { this.comboTimer -= dt; if (this.comboTimer <= 0) this.combo = 0; }

    /* boost */
    if (this.boost.active) {
      this.boost.timeLeft -= dt;
      if (this.boost.timeLeft <= 0) {
        this._emit('onBoostExpired', { type: this.boost.active });
        this._floater(s.x, s.y - s.r * 2.2, 'BOOST AGOTADO', '#9fb3d9');
        this.boost.active = null;
        this.boost.timeLeft = 0;
      }
    }

    /* nave */
    this._syncInput();
    if (s.dead) {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0 && this.lives > 0) {
        s.reset(false, this);
        this.particles.ring(s.x, s.y, 'rgba(120,230,255,0.8)', s.r);
      }
    } else {
      s.update(dt, this.input, this);
      if (s.thrusting) {
        this.audio.startLoop('thrust');
        var back = s.angle + (this.input.thrust >= 0 ? Math.PI : 0);
        var bx = s.x + Math.cos(back) * s.r * 0.85;
        var by = s.y + Math.sin(back) * s.r * 0.85;
        this.particles.trail(
          bx + rand(-2, 2), by + rand(-2, 2),
          Math.cos(back + rand(-0.3, 0.3)) * rand(70, 150) + s.vx * 0.25,
          Math.sin(back + rand(-0.3, 0.3)) * rand(70, 150) + s.vy * 0.25,
          pick(['#ffd166', '#ff8c42', '#fff3b0']),
          rand(1.5, 3.1) * this.scale, rand(0.16, 0.38)
        );
      } else {
        this.audio.stopLoop('thrust');
      }
      this._handleFire();
    }

    /* balas */
    var i;
    for (i = this.bullets.length - 1; i >= 0; i--) {
      var b = this.bullets[i];
      b.update(dt);
      if (b.dead || b.x < -30 || b.x > this.w + 30 || b.y < -30 || b.y > this.h + 30) this.bullets.splice(i, 1);
    }
    for (i = this.enemyBullets.length - 1; i >= 0; i--) {
      var eb = this.enemyBullets[i];
      eb.update(dt);
      if (eb.dead || eb.x < -40 || eb.x > this.w + 40 || eb.y < -40 || eb.y > this.h + 40) this.enemyBullets.splice(i, 1);
    }

    /* asteroides */
    for (i = 0; i < this.asteroids.length; i++) this.asteroids[i].update(dt, this);

    /* cápsulas */
    this.capsuleTimer -= dt;
    if (this.capsuleTimer <= 0) {
      this.capsuleTimer = rand(this.config.capsuleInterval[0], this.config.capsuleInterval[1]);
      if (this.capsules.length < this.config.maxCapsules) this._spawnCapsule();
    }
    for (i = this.capsules.length - 1; i >= 0; i--) {
      var c = this.capsules[i];
      c.update(dt, this);
      if (c.life <= 0) {
        this.particles.ring(c.x, c.y, 'rgba(150,180,255,0.5)', 10);
        this.capsules.splice(i, 1);
      }
    }

    /* OVNI */
    if (this.config.ufoEnabled) {
      this.ufoTimer -= dt;
      if (this.ufoTimer <= 0) {
        if (!this.ufo && this.level >= 2 && Math.random() < 0.75) this.ufo = new Ufo(this);
        this.ufoTimer = rand(18, 30);
      }
      if (this.ufo) {
        this.ufo.update(dt, this);
        if (this.ufo.dead) this.ufo = null;
      }
    }

    this._collisions();

    /* nivel superado */
    if (this.asteroids.length === 0) {
      this.levelClearT -= dt;
      if (this.levelClearT <= 0) this._nextLevel();
    } else {
      this.levelClearT = this.config.levelClearDelay;
    }

    if (this.bannerT > 0) this.bannerT -= dt;
    this.particles.update(dt);
    this._updateFloaters(dt);
  };

  AsteroidGameEngine.prototype._collisions = function () {
    var i, j, s = this.ship;

    /* balas -> asteroides */
    for (i = this.bullets.length - 1; i >= 0; i--) {
      var b = this.bullets[i];
      if (b.dead) continue;
      for (j = this.asteroids.length - 1; j >= 0; j--) {
        var a = this.asteroids[j];
        var rr = b.r + a.r * 0.92;
        if (dist2(b.x, b.y, a.x, a.y) <= rr * rr) {
          if (b.hits) {
            if (b.hits.indexOf(a.id) >= 0) continue;
            b.hits.push(a.id);
            if (b.hits.length >= b.maxHits) b.dead = true;
          } else {
            b.dead = true;
          }
          this._destroyAsteroid(j, b.x, b.y);
          break;
        }
      }
      if (b.dead) this.bullets.splice(i, 1);
    }

    /* balas -> ovni */
    if (this.ufo) {
      for (i = this.bullets.length - 1; i >= 0; i--) {
        var bb = this.bullets[i];
        var rr2 = bb.r + this.ufo.r * 1.2;
        if (dist2(bb.x, bb.y, this.ufo.x, this.ufo.y) <= rr2 * rr2) {
          this.bullets.splice(i, 1);
          this.particles.explosion(this.ufo.x, this.ufo.y, {
            count: 34, speed: 190, size: 2.6 * this.scale, life: 0.9,
            colors: ['#c77dff', '#ffffff', '#8ef5c8'], ring: 'rgba(199,125,255,0.7)', ringSize: this.ufo.r
          });
          this.audio.play('explosion');
          this.shake = Math.max(this.shake, 9);
          this.combo = Math.min(this.config.comboMax, this.combo + 1);
          this._addScore(this.ufo.points, this.ufo.x, this.ufo.y, '#c77dff');
          this.ufo = null;
          break;
        }
      }
    }

    if (s.dead || !s.active) return;

    /* nave -> cápsulas */
    for (i = this.capsules.length - 1; i >= 0; i--) {
      var c = this.capsules[i];
      var rrc = c.r * 1.15 + s.r * 0.9;
      if (dist2(c.x, c.y, s.x, s.y) <= rrc * rrc) {
        this.capsules.splice(i, 1);
        this.particles.ring(c.x, c.y, c.def.color, c.r * 1.6);
        this.particles.explosion(c.x, c.y, {
          count: 20, speed: 120, size: 2.2 * this.scale, life: 0.55,
          colors: [c.def.color, '#ffffff'], smoke: false
        });
        this.audio.play('powerup');
        this._emit('onCapsuleCollected', { type: c.type });
        this._triggerChallenge('boost', { type: c.type, x: c.x, y: c.y });
        return;
      }
    }

    var shielded = this.boost.active === 'shield';

    /* nave -> asteroides */
    if (s.invuln <= 0 || shielded) {
      for (j = this.asteroids.length - 1; j >= 0; j--) {
        var ast = this.asteroids[j];
        var rra = ast.r * 0.85 + s.r * 0.72;
        if (dist2(ast.x, ast.y, s.x, s.y) <= rra * rra) {
          if (shielded) {
            this.particles.ring(s.x, s.y, 'rgba(120,230,255,0.9)', s.r * 2.2);
            this._destroyAsteroid(j, s.x, s.y);
            this.shake = Math.max(this.shake, 6);
          } else {
            this._destroyAsteroid(j, s.x, s.y);
            this.killShip();
            return;
          }
          break;
        }
      }
    }

    /* nave -> ovni */
    if (this.ufo && !s.dead && s.invuln <= 0) {
      var rru = this.ufo.r * 1.2 + s.r * 0.8;
      if (dist2(this.ufo.x, this.ufo.y, s.x, s.y) <= rru * rru) {
        if (shielded) {
          this.particles.explosion(this.ufo.x, this.ufo.y, {
            count: 28, speed: 170, size: 2.4 * this.scale, colors: ['#c77dff', '#fff']
          });
          this._addScore(this.ufo.points, this.ufo.x, this.ufo.y, '#c77dff');
          this.ufo = null;
        } else {
          this.ufo = null;
          this.killShip();
          return;
        }
      }
    }

    /* balas enemigas -> nave */
    if (!s.dead && s.invuln <= 0) {
      for (i = this.enemyBullets.length - 1; i >= 0; i--) {
        var e = this.enemyBullets[i];
        var rre = e.r + s.r * 0.85;
        if (dist2(e.x, e.y, s.x, s.y) <= rre * rre) {
          this.enemyBullets.splice(i, 1);
          if (shielded) {
            this.particles.ring(s.x, s.y, 'rgba(120,230,255,0.9)', s.r * 2);
          } else {
            this.killShip();
            return;
          }
        }
      }
    }
  };

  /* ------------------------- 6.8 Render ---------------------------------- */
  AsteroidGameEngine.prototype._font = function (size, weight) {
    return (weight || '700') + ' ' + size.toFixed(1) + 'px ui-monospace, "SF Mono", Menlo, Consolas, "Courier New", monospace';
  };

  AsteroidGameEngine.prototype._render = function (dt) {
    var ctx = this.ctx, w = this.w, h = this.h;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (this.bg) ctx.drawImage(this.bg, 0, 0, w, h);
    else { ctx.fillStyle = '#04040e'; ctx.fillRect(0, 0, w, h); }

    ctx.save();
    if (this.shake > 0.25) ctx.translate(rand(-this.shake, this.shake), rand(-this.shake, this.shake));

    this._drawStars(ctx);
    this._drawCapsules(ctx);
    this._drawAsteroids(ctx);
    if (this.ufo) this.ufo.draw(ctx, this);
    this._drawBullets(ctx);
    if (this.ship && this.ship.active && !this.ship.dead) this.ship.draw(ctx, this);
    this.particles.draw(ctx);
    this._drawFloaters(ctx);
    ctx.restore();

    this.shake = Math.max(0, this.shake - dt * 26);

    if (this.state !== 'menu') {
      this._drawHUD(ctx);
      this._drawControls(ctx);
    }
    this._drawOverlay(ctx);
  };

  AsteroidGameEngine.prototype._drawStars = function (ctx) {
    var t = this.time;
    ctx.save();
    for (var i = 0; i < this.stars.length; i++) {
      var s = this.stars[i];
      s.y += s.z * 5 * (1 / 60);
      if (s.y > this.h + 2) { s.y = -2; s.x = rand(0, this.w); }
      var a = 0.3 + 0.7 * Math.abs(Math.sin(t * s.sp + s.ph));
      ctx.globalAlpha = a * (0.35 + s.z * 0.65);
      ctx.fillStyle = s.c;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  };

  AsteroidGameEngine.prototype._drawAsteroids = function (ctx) {
    var glow = this.config.glow;
    for (var i = 0; i < this.asteroids.length; i++) this.asteroids[i].draw(ctx, glow);
  };

  AsteroidGameEngine.prototype._drawCapsules = function (ctx) {
    for (var i = 0; i < this.capsules.length; i++) this.capsules[i].draw(ctx, this);
  };

  AsteroidGameEngine.prototype._drawBullets = function (ctx) {
    var glow = this.config.glow, i;
    for (i = 0; i < this.bullets.length; i++) this.bullets[i].draw(ctx, glow);
    for (i = 0; i < this.enemyBullets.length; i++) this.enemyBullets[i].draw(ctx, glow);
  };

  AsteroidGameEngine.prototype._drawFloaters = function (ctx) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var i = 0; i < this.floaters.length; i++) {
      var f = this.floaters[i];
      var t = clamp(f.life / f.max, 0, 1);
      var isLetter = f.type === 'letter';
      var progress = 1 - t;
      ctx.globalAlpha = isLetter ? t * t : t;
      ctx.font = this.font((isLetter ? 28 * (1 + 0.5 * progress) : 13) * this.scale, isLetter ? '900' : '800');
      ctx.fillStyle = f.color;
      ctx.shadowColor = isLetter ? '#72f0c2' : f.color;
      ctx.shadowBlur = this.config.glow ? (isLetter ? 20 * t : 8) : 0;
      if (isLetter) {
        ctx.lineWidth = 2.5 * this.scale;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#26385b';
        ctx.strokeText(f.text, f.x, f.y);
      }
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
  };

  AsteroidGameEngine.prototype._drawHUD = function (ctx) {
    var w = this.w, s = this.scale, T = this.config.texts;
    var pad = this.hud ? this.hud.pad : 14;
    var dim = (this.state === 'playing') ? 1 : 0.55;

    ctx.save();
    ctx.globalAlpha = dim;

    var g = ctx.createLinearGradient(0, 0, 0, 96 * s);
    g.addColorStop(0, 'rgba(3,5,18,0.88)');
    g.addColorStop(1, 'rgba(3,5,18,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, 96 * s);

    /* Puntos + nivel */
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(150,190,255,0.62)';
    ctx.font = this.font(9.5 * s, '700');
    ctx.fillText(T.score, pad, pad + 10 * s);
    ctx.fillStyle = '#eaf6ff';
    ctx.font = this.font(23 * s, '800');
    if (this.config.glow) { ctx.shadowColor = '#5ff1ff'; ctx.shadowBlur = 10; }
    ctx.fillText(String(this.score).padStart(6, '0'), pad, pad + 33 * s);
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(150,190,255,0.5)';
    ctx.font = this.font(9.5 * s, '700');
    ctx.fillText(T.level + ' ' + this.level, pad, pad + 49 * s);

    /* Combo */
    if (this.combo > 1) {
      ctx.fillStyle = '#ffd166';
      ctx.font = this.font(10 * s, '800');
      ctx.fillText('x' + this.combo + ' ' + T.combo, pad, pad + 63 * s);
    }

    if (this.ship) {
      var heatX = pad, heatY = pad + 79 * s, heatW = 92 * s, heatH = 6 * s;
      var heatColor = this.ship.overheatTimer > 0 ? '#ff647d' : '#ffb347';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = this.font(7.5 * s, '800');
      ctx.fillStyle = heatColor;
      ctx.fillText(this.ship.overheatTimer > 0 ? T.cooling : T.heat, heatX, heatY - 3 * s);
      roundRect(ctx, heatX, heatY, heatW, heatH, heatH / 2);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fill();
      roundRect(ctx, heatX, heatY, Math.max(heatH, heatW * this.ship.heat), heatH, heatH / 2);
      ctx.fillStyle = heatColor;
      ctx.fill();
    }

    /* Tiempo */
    var label = fmtTime(this.timeLeft);
    var danger = this.timeLeft <= 20;
    ctx.font = this.font(17 * s, '800');
    var cw = Math.max(ctx.measureText(label).width + 30 * s, 84 * s);
    var chh = 30 * s;
    var cx = w / 2, cy = pad + 6 * s;
    roundRect(ctx, cx - cw / 2, cy, cw, chh, chh / 2);
    ctx.fillStyle = danger ? 'rgba(255,60,90,0.20)' : 'rgba(80,220,255,0.12)';
    ctx.fill();
    var pulse = 0.55 + 0.45 * Math.abs(Math.sin(this.time * 5));
    ctx.lineWidth = 1.6 * s;
    ctx.strokeStyle = danger ? 'rgba(255,70,100,' + pulse.toFixed(2) + ')' : 'rgba(120,230,255,0.55)';
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = danger ? '#ff8fa0' : '#cdf5ff';
    if (danger && this.config.glow) { ctx.shadowColor = '#ff3c5a'; ctx.shadowBlur = 12; }
    ctx.fillText(label, cx, cy + chh / 2 + 1);
    ctx.shadowBlur = 0;

    /* Boost */
    if (this.boost.active) {
      var def = BOOST_DEFS[this.boost.active];
      var frac = clamp(this.boost.timeLeft / this.boost.total, 0, 1);
      var bw = Math.min(190 * s, w * 0.48), bh = 7 * s;
      var bx = (w - bw) / 2, by = cy + chh + 12 * s;
      ctx.textBaseline = 'alphabetic';
      ctx.font = this.font(8.5 * s, '800');
      ctx.fillStyle = def.color;
      ctx.fillText(boostLabel(this.boost.active, T) + '  ' + Math.ceil(this.boost.timeLeft) + 's', w / 2, by - 4 * s);
      roundRect(ctx, bx, by, bw, bh, bh / 2);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fill();
      roundRect(ctx, bx, by, Math.max(bh, bw * frac), bh, bh / 2);
      ctx.fillStyle = def.color;
      if (this.config.glow) { ctx.shadowColor = def.color; ctx.shadowBlur = 10; }
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    /* Vidas */
    var iconR = 7 * s;
    var lx = w - pad - iconR;
    var ly = pad + 14 * s;
    var shown = Math.min(this.lives, 5);
    for (var i = 0; i < shown; i++) {
      var ix = lx - i * (iconR * 2.6);
      ctx.save();
      ctx.translate(ix, ly);
      ctx.beginPath();
      ctx.moveTo(0, -iconR * 1.3);
      ctx.lineTo(iconR * 0.9, iconR);
      ctx.lineTo(0, iconR * 0.55);
      ctx.lineTo(-iconR * 0.9, iconR);
      ctx.closePath();
      ctx.fillStyle = 'rgba(9,20,46,0.9)';
      ctx.fill();
      if (this.config.glow) { ctx.shadowColor = '#5ff1ff'; ctx.shadowBlur = 8; }
      ctx.strokeStyle = '#5ff1ff';
      ctx.lineWidth = 1.4 * s;
      ctx.stroke();
      ctx.restore();
    }
    if (this.lives > 5) {
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#cdf5ff';
      ctx.font = this.font(10 * s, '800');
      ctx.fillText('+' + (this.lives - 5), lx - 5 * (iconR * 2.6) - 4 * s, ly);
    }

    /* Botones UI (pausa / sonido) */
    this._drawUIButtons(ctx);

    /* Banner de nivel */
    if (this.bannerT > 0) {
      var al = clamp(this.bannerT / 2, 0, 1);
      ctx.globalAlpha = al;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = this.font(30 * s, '900');
      ctx.fillStyle = '#ffe066';
      if (this.config.glow) { ctx.shadowColor = '#ff9f1c'; ctx.shadowBlur = 18; }
      ctx.fillText(this.bannerText, w / 2, this.h * 0.3);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  };

  AsteroidGameEngine.prototype._drawUIButtons = function (ctx) {
    var self = this;
    var draw = function (b, iconFn) {
      if (!b) return;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, TAU);
      ctx.fillStyle = 'rgba(10,18,42,0.55)';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(150,190,255,0.45)';
      ctx.stroke();
      iconFn(ctx, b.r);
      ctx.restore();
    };
    draw(this.uiButtons.pause, function (c, r) {
      c.fillStyle = '#cfe4ff';
      c.fillRect(-r * 0.34, -r * 0.42, r * 0.24, r * 0.84);
      c.fillRect(r * 0.1, -r * 0.42, r * 0.24, r * 0.84);
    });
    draw(this.uiButtons.mute, function (c, r) {
      var muted = self.audio.options.muted;
      c.fillStyle = muted ? '#7d8aa8' : '#cfe4ff';
      c.beginPath();
      c.moveTo(-r * 0.45, -r * 0.18);
      c.lineTo(-r * 0.15, -r * 0.18);
      c.lineTo(r * 0.12, -r * 0.45);
      c.lineTo(r * 0.12, r * 0.45);
      c.lineTo(-r * 0.15, r * 0.18);
      c.lineTo(-r * 0.45, r * 0.18);
      c.closePath();
      c.fill();
      c.strokeStyle = muted ? '#ff6b81' : '#cfe4ff';
      c.lineWidth = 1.3;
      if (muted) {
        c.beginPath();
        c.moveTo(r * 0.25, -r * 0.3); c.lineTo(r * 0.6, r * 0.3);
        c.moveTo(r * 0.6, -r * 0.3); c.lineTo(r * 0.25, r * 0.3);
        c.stroke();
      } else {
        c.beginPath(); c.arc(r * 0.2, 0, r * 0.32, -0.9, 0.9); c.stroke();
        c.beginPath(); c.arc(r * 0.2, 0, r * 0.55, -0.9, 0.9); c.stroke();
      }
    });
  };

  AsteroidGameEngine.prototype._drawControls = function (ctx) {
    var T = this.config.texts;
    var dim = this.state === 'playing' ? 1 : 0.35;
    var joy = this.controls.joystick;
    var fire = this.controls.fire;
    var joystickActive = Math.abs(this.joystickInput.x) + Math.abs(this.joystickInput.y) > 0.05;
    ctx.save();
    ctx.globalAlpha = dim;
    ctx.save();
    ctx.translate(joy.x, joy.y);
    ctx.beginPath();
    ctx.arc(0, 0, joy.r, 0, TAU);
    ctx.fillStyle = 'rgba(8,18,42,0.55)';
    ctx.fill();
    ctx.strokeStyle = joystickActive ? '#7fd8ff' : 'rgba(150,200,255,0.48)';
    ctx.lineWidth = 2;
    if (this.config.glow && joystickActive) { ctx.shadowColor = '#7fd8ff'; ctx.shadowBlur = 12; }
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(this.joystickInput.x * joy.r * 0.62, -this.joystickInput.y * joy.r * 0.62, joy.r * 0.4, 0, TAU);
    ctx.fillStyle = joystickActive ? '#7fd8ff' : 'rgba(190,225,255,0.65)';
    ctx.fill();
    ctx.fillStyle = 'rgba(200,235,255,0.62)';
    ctx.beginPath();
    ctx.moveTo(0, -joy.r * 0.82);
    ctx.lineTo(-joy.r * 0.18, -joy.r * 0.58);
    ctx.lineTo(joy.r * 0.18, -joy.r * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, joy.r * 0.82);
    ctx.lineTo(-joy.r * 0.18, joy.r * 0.58);
    ctx.lineTo(joy.r * 0.18, joy.r * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(fire.x, fire.y);
    ctx.beginPath();
    ctx.arc(0, 0, fire.r, 0, TAU);
    var fireGradient = ctx.createRadialGradient(-fire.r * 0.28, -fire.r * 0.32, fire.r * 0.08, 0, 0, fire.r);
    fireGradient.addColorStop(0, this.input.fire ? '#ffd2dc' : '#ff9fba');
    fireGradient.addColorStop(0.38, this.input.fire ? '#ff7189' : '#e85d87');
    fireGradient.addColorStop(1, this.input.fire ? '#a91f46' : '#711a3a');
    ctx.fillStyle = fireGradient;
    ctx.fill();
    ctx.lineWidth = 3 * this.scale;
    ctx.strokeStyle = this.input.fire ? '#fff1a8' : '#ffc4d3';
    if (this.config.glow) {
      ctx.shadowColor = this.input.fire ? '#ffeb91' : '#ff6f96';
      ctx.shadowBlur = this.input.fire ? 18 * this.scale : 10 * this.scale;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fffdf2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = this.font(11.5 * this.scale, '900');
    ctx.lineWidth = Math.max(2, 2.4 * this.scale);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(68, 8, 32, 0.9)';
    ctx.strokeText(T.fire, 0, 0);
    ctx.fillText(T.fire, 0, 0);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(207,228,255,0.62)';
    ctx.font = this.font(7.5 * this.scale, '700');
    ctx.fillText(T.turnThrust, joy.x, joy.y + joy.r + 4 * this.scale);
    ctx.restore();
  };

  /* ------------------------- 6.9 Overlays -------------------------------- */
  AsteroidGameEngine.prototype._panel = function (ctx, x, y, w, h, color) {
    ctx.save();
    roundRect(ctx, x, y, w, h, 18 * this.scale);
    ctx.fillStyle = 'rgba(6,10,28,0.88)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = color || 'rgba(120,220,255,0.55)';
    if (this.config.glow) { ctx.shadowColor = color || '#5ff1ff'; ctx.shadowBlur = 18; }
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();
  };

  AsteroidGameEngine.prototype._drawOverlay = function (ctx) {
    var w = this.w, h = this.h, s = this.scale, T = this.config.texts;
    if (this.state === 'playing') return;

    ctx.save();
    ctx.fillStyle = 'rgba(2,4,14,0.68)';
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';

    if (this.state === 'menu') {
      var blink = 0.45 + 0.55 * Math.abs(Math.sin(this.time * 2.4));
      ctx.textBaseline = 'middle';

      ctx.font = this.font(Math.min(54 * s, w * 0.145), '900');
      ctx.fillStyle = '#eaf9ff';
      if (this.config.glow) { ctx.shadowColor = '#5ff1ff'; ctx.shadowBlur = 26; }
      ctx.fillText(T.title, w / 2, h * 0.2);
      ctx.shadowBlur = 0;

      ctx.font = this.font(11 * s, '700');
      ctx.fillStyle = 'rgba(150,200,255,0.75)';
      ctx.fillText(T.subtitle, w / 2, h * 0.2 + 34 * s);

      /* ayuda */
      var py = h * 0.36;
      ctx.font = this.font(11.5 * s, '700');
      ctx.fillStyle = 'rgba(200,225,255,0.82)';
      for (var i = 0; i < T.menuHelp.length; i++) {
        ctx.fillText(T.menuHelp[i], w / 2, py + i * 22 * s);
      }

      /* iconos de control */
      var iy = h * 0.55;
      var icons = [
        { id: 'joystick', c: '#7fd8ff' }, { id: 'fire', c: '#ff5d73' }
      ];
      for (var k = 0; k < icons.length; k++) {
        var ix = w / 2 + (k - 0.5) * 74 * s;
        ctx.save();
        ctx.beginPath(); ctx.arc(ix, iy, 22 * s, 0, TAU);
        ctx.fillStyle = 'rgba(10,20,45,0.7)'; ctx.fill();
        ctx.strokeStyle = icons[k].c; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.translate(ix, iy);
        if (icons[k].id === 'joystick') {
          ctx.beginPath(); ctx.arc(0, 0, 13 * s, 0, TAU); ctx.stroke();
          ctx.beginPath(); ctx.arc(6 * s, -6 * s, 5 * s, 0, TAU);
          ctx.fillStyle = icons[k].c; ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(0, 0, 7 * s, 0, TAU); ctx.fillStyle = icons[k].c; ctx.fill();
          ctx.beginPath(); ctx.arc(0, 0, 14 * s, 0, TAU); ctx.stroke();
        }
        ctx.restore();
      }

      /* récords */
      ctx.font = this.font(11 * s, '700');
      ctx.fillStyle = 'rgba(150,200,255,0.6)';
      ctx.fillText(T.best + ': ' + this.best, w / 2, h * 0.645);

      ctx.globalAlpha = blink;
      ctx.font = this.font(19 * s, '900');
      ctx.fillStyle = '#ffe066';
      if (this.config.glow) { ctx.shadowColor = '#ff9f1c'; ctx.shadowBlur = 18; }
      ctx.fillText(T.tapToStart, w / 2, h * 0.74);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      ctx.font = this.font(9 * s, '600');
      ctx.fillStyle = 'rgba(150,180,230,0.45)';
      ctx.fillText('v' + VERSION, w / 2, h * 0.93);

    } else if (this.state === 'paused') {
      ctx.textBaseline = 'middle';
      ctx.font = this.font(38 * s, '900');
      ctx.fillStyle = '#eaf9ff';
      if (this.config.glow) { ctx.shadowColor = '#5ff1ff'; ctx.shadowBlur = 20; }
      ctx.fillText(T.paused, w / 2, h * 0.44);
      ctx.shadowBlur = 0;
      if (!this.pausedByHost) {
        ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(this.time * 2.4));
        ctx.font = this.font(14 * s, '700');
        ctx.fillStyle = '#cdf5ff';
        ctx.fillText(T.tapToResume, w / 2, h * 0.52);
        ctx.globalAlpha = 1;
      } else {
        ctx.font = this.font(12 * s, '700');
        ctx.fillStyle = 'rgba(160,190,235,0.7)';
        ctx.fillText(T.waiting, w / 2, h * 0.52);
      }

    } else if (this.state === 'challenge') {
      var pc = this.pendingChallenge || { kind: 'boost' };
      var title = pc.kind === 'life' ? T.challengeLife
        : (pc.kind === 'time' ? T.challengeTime : T.challengeBoost);
      var color = pc.kind === 'life' ? '#8ef5c8' : (pc.kind === 'time' ? '#ffe066' : '#4cc9f0');
      var bw = Math.min(w * 0.86, 420), bh = 210 * s;
      var bx = (w - bw) / 2, by = h * 0.5 - bh / 2;
      this._panel(ctx, bx, by, bw, bh, color);

      ctx.textBaseline = 'middle';
      if (pc.kind === 'boost' && pc.data && BOOST_DEFS[pc.data.type]) {
        var def = BOOST_DEFS[pc.data.type];
        ctx.save();
        ctx.translate(w / 2, by + 56 * s);
        var pr = 24 * s * (1 + Math.sin(this.time * 4) * 0.07);
        ctx.beginPath(); ctx.arc(0, 0, pr, 0, TAU);
        ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
        ctx.strokeStyle = def.color; ctx.lineWidth = 2.4;
        if (this.config.glow) { ctx.shadowColor = def.color; ctx.shadowBlur = 18; }
        ctx.stroke(); ctx.shadowBlur = 0;
        drawBoostIcon(ctx, def.id, 0, 0, pr * 0.58, def.accent);
        ctx.restore();
        ctx.font = this.font(13 * s, '800');
        ctx.fillStyle = def.color;
        ctx.fillText(boostLabel(pc.data.type, T) + '  ·  ' + this.config.boostDuration + 's', w / 2, by + 100 * s);
      } else {
        ctx.save();
        ctx.translate(w / 2, by + 56 * s);
        var rr = 22 * s;
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        if (this.config.glow) { ctx.shadowColor = color; ctx.shadowBlur = 16; }
        ctx.beginPath();
        ctx.arc(0, 0, rr, this.time * 3, this.time * 3 + Math.PI * 1.35);
        ctx.stroke();
        ctx.restore();
      }

      ctx.font = this.font(19 * s, '900');
      ctx.fillStyle = '#ffffff';
      ctx.fillText(title, w / 2, by + 134 * s);

      ctx.font = this.font(11.5 * s, '600');
      ctx.fillStyle = 'rgba(190,215,255,0.8)';
      ctx.fillText(T.challengeHint, w / 2, by + 158 * s);

      ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(this.time * 3));
      ctx.font = this.font(10.5 * s, '700');
      ctx.fillStyle = color;
      ctx.fillText(T.waiting, w / 2, by + 184 * s);
      ctx.globalAlpha = 1;

    } else if (this.state === 'gameover') {
      var pw = Math.min(w * 0.88, 430), ph = 250 * s;
      var px = (w - pw) / 2, pyy = h * 0.5 - ph / 2;
      this._panel(ctx, px, pyy, pw, ph, '#ff5d73');

      ctx.textBaseline = 'middle';
      ctx.font = this.font(28 * s, '900');
      ctx.fillStyle = '#ffd9e0';
      if (this.config.glow) { ctx.shadowColor = '#ff3c5a'; ctx.shadowBlur = 20; }
      ctx.fillText(T.gameOver, w / 2, pyy + 46 * s);
      ctx.shadowBlur = 0;

      ctx.font = this.font(10 * s, '700');
      ctx.fillStyle = 'rgba(160,190,235,0.7)';
      ctx.fillText(T.score, w / 2, pyy + 82 * s);
      ctx.font = this.font(34 * s, '900');
      ctx.fillStyle = '#ffffff';
      ctx.fillText(String(this.score), w / 2, pyy + 112 * s);

      ctx.font = this.font(11 * s, '700');
      ctx.fillStyle = 'rgba(160,190,235,0.75)';
      ctx.fillText(T.level + ' ' + this.level + '   ·   ' + T.best + ' ' + Math.max(this.best, this.score), w / 2, pyy + 148 * s);

      ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(this.time * 2.4));
      ctx.font = this.font(15 * s, '900');
      ctx.fillStyle = '#ffe066';
      if (this.config.glow) { ctx.shadowColor = '#ff9f1c'; ctx.shadowBlur = 14; }
      ctx.fillText(T.tapToRetry, w / 2, pyy + 196 * s);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  };

  /* ==========================================================================
   * 7. EXPORT PÚBLICO
   * ======================================================================= */
  var instance = new AsteroidGameEngine();

  instance.VERSION = VERSION;
  instance.BOOST_TYPES = BOOST_KEYS.slice();
  instance.BOOST_DEFS = BOOST_DEFS;
  instance.DEFAULT_CONFIG = DEFAULT_CONFIG;
  instance.Engine = AsteroidGameEngine;
  instance.create = function (container, callbacks, config) {
    var g = new AsteroidGameEngine();
    g.init(container, callbacks, config);
    return g;
  };

  global.AsteroidGame = instance;

  if (typeof module !== 'undefined' && module.exports) module.exports = instance;

})(typeof window !== 'undefined' ? window : this);