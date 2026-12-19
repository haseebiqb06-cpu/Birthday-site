/**
 * Dual-Layer Crimson Ambient & Blazing Nonstop Skyrocket Fireworks Engine
 * - bgCanvas (z-index: 1): soft drifting crimson petals, orbs & sparkles behind content
 * - fxCanvas (z-index: 8): blazing additive-glow skyrocketing fireworks & celebration bursts
 * Mobile-optimized for 60fps across iPhone, Android, iPad, and Mac.
 */

const PALETTE = {
  vivid: '#FF0000',
  brightRed: '#FF3B3B',
  ruby: '#BC0202',
  crimson: '#830000',
  black: '#000000',
  spark: '#FFD6D6',
  gold: '#FFE699',
  amber: '#FF9E2C',
  white: '#FFFFFF',
};

export class ParticleEngine {
  constructor(bgCanvas, fxCanvas) {
    this.bgCanvas = bgCanvas;
    this.bgCtx = bgCanvas.getContext('2d', { alpha: true });
    this.fxCanvas = fxCanvas || bgCanvas;
    this.fxCtx = this.fxCanvas.getContext('2d', { alpha: true });

    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.ambient = [];
    this.bursts = [];
    this.rockets = [];
    this.fwSparks = [];
    this.rings = [];
    this.pointer = { x: -999, y: -999, active: false };
    this.rafId = null;

    this.resize();
    this.seedAmbient();
    this.bindEvents();
    this.loop();
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    [this.bgCanvas, this.fxCanvas].forEach((c) => {
      c.width = Math.floor(this.width * this.dpr);
      c.height = Math.floor(this.height * this.dpr);
    });

    this.bgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.fxCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  seedAmbient() {
    const isMobile = this.width < 640;
    const count = isMobile ? 22 : 38;
    this.ambient = Array.from({ length: count }, () => this.createAmbientParticle(true));
  }

  createAmbientParticle(randomY = false) {
    const kind = Math.random();
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : this.height + 24,
      size: kind < 0.25 ? 2 + Math.random() * 2.4 : 4 + Math.random() * 7.5,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(0.22 + Math.random() * 0.52),
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.01 + Math.random() * 0.02,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.025,
      alpha: 0.2 + Math.random() * 0.48,
      shape: kind < 0.35 ? 'spark' : kind < 0.72 ? 'petal' : 'orb',
      color:
        kind < 0.28
          ? PALETTE.spark
          : kind < 0.65
            ? PALETTE.vivid
            : kind < 0.88
              ? PALETTE.ruby
              : PALETTE.black,
    };
  }

  /**
   * Confetti / seal burst at (x, y)
   */
  burst(x = this.width / 2, y = this.height / 2, count = 48) {
    const colors = [PALETTE.vivid, PALETTE.gold, PALETTE.white, PALETTE.ruby, PALETTE.black];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 3 + Math.random() * 8;
      this.bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.6,
        gravity: 0.14 + Math.random() * 0.08,
        drag: 0.965,
        size: 3.2 + Math.random() * 5.2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        alpha: 1,
        decay: 0.014 + Math.random() * 0.012,
        color: colors[i % colors.length],
        shape: i % 3 === 0 ? 'diamond' : i % 3 === 1 ? 'ribbon' : 'dot',
      });
    }
  }

  /**
   * Picks sky coordinates that frame the hero beautifully (upper sky + left/right flanks)
   */
  pickSkyTarget() {
    const zone = Math.random();
    if (zone < 0.48) {
      // High sky band across top
      return {
        x: this.width * (0.1 + Math.random() * 0.8),
        y: this.height * (0.08 + Math.random() * 0.22),
      };
    }
    if (zone < 0.74) {
      // Left flank
      return {
        x: this.width * (0.07 + Math.random() * 0.2),
        y: this.height * (0.16 + Math.random() * 0.42),
      };
    }
    // Right flank
    return {
      x: this.width * (0.73 + Math.random() * 0.2),
      y: this.height * (0.16 + Math.random() * 0.42),
    };
  }

  /**
   * Launches a real skyrocketing firework from bottom that streaks upward and explodes!
   */
  launchFirework(targetX, targetY, { scale = 1.15 } = {}) {
    const fallback = this.pickSkyTarget();
    const tx = targetX ?? fallback.x;
    const ty = targetY ?? fallback.y;
    const startX = tx + (Math.random() - 0.5) * Math.min(130, this.width * 0.24);
    const startY = this.height + 18;

    const dx = tx - startX;
    const dy = ty - startY;
    const steps = 20 + Math.floor(Math.random() * 10);

    this.rockets.push({
      x: startX,
      y: startY,
      targetX: tx,
      targetY: ty,
      vx: dx / steps,
      vy: dy / steps,
      life: steps,
      scale,
      trail: [],
      color: Math.random() < 0.5 ? PALETTE.gold : PALETTE.white,
      glow: Math.random() < 0.5 ? PALETTE.vivid : PALETTE.amber,
    });
  }

  /**
   * Explodes a blazing multi-ring firework shell with luminous trails & crackling core!
   */
  explodeFirework(x, y, scale = 1.15) {
    const isMobile = this.width < 640;
    const outerCount = Math.floor((isMobile ? 42 : 64) * scale);
    const innerCount = Math.floor((isMobile ? 20 : 30) * scale);

    // Keep particle count smooth at 60fps on phones
    const cap = isMobile ? 460 : 780;
    if (this.fwSparks.length > cap) {
      this.fwSparks.splice(0, this.fwSparks.length - cap + 140);
    }

    // Bright shockwave flash ring
    this.rings.push({
      x,
      y,
      radius: 6,
      maxRadius: (isMobile ? 88 : 135) * scale,
      alpha: 0.95,
      color: Math.random() < 0.55 ? PALETTE.gold : PALETTE.white,
    });

    const themes = [
      [PALETTE.gold, PALETTE.white, PALETTE.amber],
      [PALETTE.white, PALETTE.brightRed, PALETTE.gold],
      [PALETTE.gold, PALETTE.spark, PALETTE.vivid],
      [PALETTE.amber, PALETTE.white, PALETTE.brightRed],
    ];
    const theme = themes[Math.floor(Math.random() * themes.length)];

    // Outer huge willow / chrysanthemum streaks
    for (let i = 0; i < outerCount; i++) {
      const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.12;
      const speed = (4.2 + Math.random() * 5.8) * scale * (isMobile ? 0.85 : 1);
      this.fwSparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        drag: 0.952,
        gravity: 0.095,
        alpha: 1,
        decay: 0.012 + Math.random() * 0.01,
        lineWidth: (isMobile ? 2.4 : 2.9) + Math.random() * 1.4,
        color: theme[i % theme.length],
        twinkle: Math.random() < 0.55,
        trail: [{ x, y }],
        maxTrail: isMobile ? 7 : 10,
      });
    }

    // Inner bright hot-white & gold star ring
    for (let i = 0; i < innerCount; i++) {
      const angle = (Math.PI * 2 * i) / innerCount + Math.random() * 0.2;
      const speed = (1.8 + Math.random() * 3.0) * scale * (isMobile ? 0.85 : 1);
      this.fwSparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        drag: 0.94,
        gravity: 0.07,
        alpha: 1,
        decay: 0.017 + Math.random() * 0.011,
        lineWidth: 2 + Math.random() * 1.1,
        color: i % 2 === 0 ? PALETTE.white : PALETTE.gold,
        twinkle: true,
        trail: [{ x, y }],
        maxTrail: 6,
      });
    }
  }

  /**
   * Fires a grand celebratory barrage of rockets across the sky
   */
  launchSalvo(count = 7) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const ratio = count > 1 ? i / (count - 1) : 0.5;
        const spreadX = this.width * (0.1 + 0.8 * ratio + (Math.random() - 0.5) * 0.06);
        const spreadY = this.height * (0.1 + Math.random() * 0.26);
        this.launchFirework(
          Math.max(36, Math.min(this.width - 36, spreadX)),
          spreadY,
          { scale: 1.05 + Math.random() * 0.35 }
        );
      }, i * 135);
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.resize();
      this.seedAmbient();
    });

    const onMove = (x, y) => {
      this.pointer.x = x;
      this.pointer.y = y;
      this.pointer.active = true;
    };

    window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY), { passive: true });
    window.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );
    window.addEventListener('touchend', () => {
      this.pointer.active = false;
    });
  }

  drawPetal(ctx, size) {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.9, -size * 0.4, size * 0.7, size * 0.9, 0, size);
    ctx.bezierCurveTo(-size * 0.7, size * 0.9, -size * 0.9, -size * 0.4, 0, -size);
    ctx.fill();
  }

  drawDiamond(ctx, size) {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.65, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.65, 0);
    ctx.closePath();
    ctx.fill();
  }

  loop() {
    const bg = this.bgCtx;
    const fx = this.fxCtx;

    bg.clearRect(0, 0, this.width, this.height);
    if (fx !== bg) {
      fx.clearRect(0, 0, this.width, this.height);
    }

    // 1. Background Ambient Crimson Petals & Bokeh
    for (let i = 0; i < this.ambient.length; i++) {
      const p = this.ambient[i];
      p.wobble += p.wobbleSpeed;
      p.x += p.vx + Math.sin(p.wobble) * 0.28;
      p.y += p.vy;
      p.rotation += p.rotSpeed;

      if (this.pointer.active) {
        const dx = p.x - this.pointer.x;
        const dy = p.y - this.pointer.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 11000 && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / 105) * 0.55;
          p.x += (dx / dist) * force;
          p.y += (dy / dist) * force;
        }
      }

      if (p.y < -30 || p.x < -40 || p.x > this.width + 40) {
        this.ambient[i] = this.createAmbientParticle(false);
        continue;
      }

      bg.save();
      bg.globalAlpha = p.alpha;
      bg.translate(p.x, p.y);
      bg.rotate(p.rotation);
      bg.fillStyle = p.color;

      if (p.shape === 'orb') {
        const grad = bg.createRadialGradient(0, 0, 0, 0, 0, p.size * 1.8);
        grad.addColorStop(0, p.color);
        grad.addColorStop(1, 'rgba(255, 0, 0, 0)');
        bg.fillStyle = grad;
        bg.beginPath();
        bg.arc(0, 0, p.size * 1.8, 0, Math.PI * 2);
        bg.fill();
      } else if (p.shape === 'petal') {
        this.drawPetal(bg, p.size);
      } else {
        this.drawDiamond(bg, p.size);
      }
      bg.restore();
    }

    // =================================================================
    // FOREGROUND BLAZING FIREWORKS LAYER (Additive Glow Blending!)
    // =================================================================
    fx.save();
    fx.globalCompositeOperation = 'lighter';

    // 2. Rising Firework Rockets with Fiery Comet Tails
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 11) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;
      r.life -= 1;

      if (r.trail.length > 1) {
        fx.lineCap = 'round';
        for (let t = 1; t < r.trail.length; t++) {
          const ratio = t / r.trail.length;
          // Outer fiery halo
          fx.strokeStyle = r.glow;
          fx.globalAlpha = ratio * 0.65;
          fx.lineWidth = ratio * 6.5;
          fx.beginPath();
          fx.moveTo(r.trail[t - 1].x, r.trail[t - 1].y);
          fx.lineTo(r.trail[t].x, r.trail[t].y);
          fx.stroke();

          // White-gold hot core
          fx.strokeStyle = r.color;
          fx.globalAlpha = ratio * 0.95;
          fx.lineWidth = ratio * 2.6;
          fx.beginPath();
          fx.moveTo(r.trail[t - 1].x, r.trail[t - 1].y);
          fx.lineTo(r.trail[t].x, r.trail[t].y);
          fx.stroke();
        }

        // Blazing rocket head
        const headGlow = fx.createRadialGradient(r.x, r.y, 0, r.x, r.y, 12);
        headGlow.addColorStop(0, 'rgba(255, 255, 255, 1)');
        headGlow.addColorStop(0.4, 'rgba(255, 230, 150, 0.85)');
        headGlow.addColorStop(1, 'rgba(255, 0, 0, 0)');
        fx.fillStyle = headGlow;
        fx.globalAlpha = 1;
        fx.beginPath();
        fx.arc(r.x, r.y, 12, 0, Math.PI * 2);
        fx.fill();
      }

      if (r.life <= 0) {
        this.explodeFirework(r.x, r.y, r.scale);
        this.rockets.splice(i, 1);
      }
    }

    // 3. Firework Explosion Flash & Shockwave Rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const ring = this.rings[i];
      ring.radius += (ring.maxRadius - ring.radius) * 0.22;
      ring.alpha -= 0.042;
      if (ring.alpha <= 0) {
        this.rings.splice(i, 1);
        continue;
      }

      // Radiant burst flash glow
      const flash = fx.createRadialGradient(ring.x, ring.y, 0, ring.x, ring.y, ring.radius * 1.15);
      flash.addColorStop(0, `rgba(255, 255, 240, ${ring.alpha * 0.85})`);
      flash.addColorStop(0.35, `rgba(255, 200, 90, ${ring.alpha * 0.45})`);
      flash.addColorStop(0.7, `rgba(255, 30, 30, ${ring.alpha * 0.2})`);
      flash.addColorStop(1, 'rgba(255, 0, 0, 0)');
      fx.fillStyle = flash;
      fx.globalAlpha = 1;
      fx.beginPath();
      fx.arc(ring.x, ring.y, ring.radius * 1.15, 0, Math.PI * 2);
      fx.fill();

      // Crisp shockwave ring
      fx.strokeStyle = ring.color;
      fx.globalAlpha = ring.alpha * 0.8;
      fx.lineWidth = 2.6;
      fx.beginPath();
      fx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      fx.stroke();
    }

    // 4. Exploding Firework Streaking Sparks
    fx.lineCap = 'round';
    for (let i = this.fwSparks.length - 1; i >= 0; i--) {
      const s = this.fwSparks[i];
      s.vx *= s.drag;
      s.vy = s.vy * s.drag + s.gravity;
      s.x += s.vx;
      s.y += s.vy;
      s.alpha -= s.decay;

      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > s.maxTrail) s.trail.shift();

      if (s.alpha <= 0) {
        this.fwSparks.splice(i, 1);
        continue;
      }

      const flicker = s.twinkle && Math.random() < 0.25 ? 0.35 : 1;
      const drawAlpha = Math.max(0, s.alpha * flicker);

      if (s.trail.length > 1) {
        // Luminous colored trail
        fx.strokeStyle = s.color;
        fx.globalAlpha = drawAlpha * 0.92;
        fx.lineWidth = s.lineWidth * Math.min(1, s.alpha + 0.35);
        fx.beginPath();
        fx.moveTo(s.trail[0].x, s.trail[0].y);
        for (let t = 1; t < s.trail.length; t++) {
          fx.lineTo(s.trail[t].x, s.trail[t].y);
        }
        fx.stroke();

        // White-hot glowing spark head
        fx.fillStyle = PALETTE.white;
        fx.globalAlpha = drawAlpha;
        fx.beginPath();
        fx.arc(s.x, s.y, s.lineWidth * 0.72, 0, Math.PI * 2);
        fx.fill();
      }
    }

    fx.restore();

    // 5. Confetti / seal bursts (normal blending so black & red confetti stay crisp)
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.vx *= b.drag;
      b.vy = b.vy * b.drag + b.gravity;
      b.x += b.vx;
      b.y += b.vy;
      b.rotation += b.rotSpeed;
      b.alpha -= b.decay;

      if (b.alpha <= 0) {
        this.bursts.splice(i, 1);
        continue;
      }

      fx.save();
      fx.globalAlpha = Math.max(0, b.alpha);
      fx.translate(b.x, b.y);
      fx.rotate(b.rotation);
      fx.fillStyle = b.color;

      if (b.shape === 'diamond') {
        this.drawDiamond(fx, b.size);
      } else if (b.shape === 'ribbon') {
        fx.fillRect(-b.size, -b.size * 0.42, b.size * 2, b.size * 0.84);
      } else {
        fx.beginPath();
        fx.arc(0, 0, b.size * 0.55, 0, Math.PI * 2);
        fx.fill();
      }
      fx.restore();
    }

    this.rafId = requestAnimationFrame(() => this.loop());
  }
}
