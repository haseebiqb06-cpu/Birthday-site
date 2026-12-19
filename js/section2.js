/**
 * Section 2 — Welcome & Happiest Birthday Ayesha (Grand First Wish + Nonstop Fireworks)
 */

export function initSection2({ particles, engine }) {
  const section2 = document.getElementById('section-2');
  const sparkBtn = document.getElementById('s2-spark-btn');
  const nextBtn = document.getElementById('s2-next-btn');
  const balloons = Array.from(section2.querySelectorAll('.s2-balloon'));

  let burstTimers = [];
  let showInterval = null;

  function stopFireworkShow() {
    burstTimers.forEach((id) => clearTimeout(id));
    burstTimers = [];
    if (showInterval) {
      clearInterval(showInterval);
      showInterval = null;
    }
  }

  function startFireworkShow() {
    stopFireworkShow();

    // 1. Instant sky-filling explosions right as the curtain parts (zero delay!)
    const w = window.innerWidth;
    const h = window.innerHeight;
    particles.explodeFirework(w * 0.22, h * 0.2, 1.2);
    particles.explodeFirework(w * 0.78, h * 0.22, 1.2);

    // 2. Massive 8-rocket opening barrage across the whole sky
    particles.launchSalvo(8);

    const wave2 = setTimeout(() => {
      particles.launchSalvo(5);
    }, 1100);
    burstTimers.push(wave2);

    // 3. Nonstop celebratory fireworks show while Ayesha stays on Section 2
    showInterval = setInterval(() => {
      if (!section2.classList.contains('scene--active')) return;
      particles.launchFirework(undefined, undefined, { scale: 1.05 + Math.random() * 0.35 });

      const twin = setTimeout(() => {
        if (!section2.classList.contains('scene--active')) return;
        particles.launchFirework(undefined, undefined, { scale: 0.95 + Math.random() * 0.35 });
      }, 320);
      burstTimers.push(twin);
    }, 950);
  }

  // Interactive Poppable Balloons
  balloons.forEach((balloon) => {
    balloon.addEventListener('click', (e) => {
      e.stopPropagation();
      if (balloon.classList.contains('is-popped')) return;

      const rect = balloon.getBoundingClientRect();
      particles.explodeFirework(rect.left + rect.width / 2, rect.top + rect.height / 2, 1.05);

      if (navigator.vibrate) {
        navigator.vibrate(22);
      }

      balloon.classList.add('is-popped');

      setTimeout(() => {
        balloon.classList.remove('is-popped');
      }, 4500);
    });
  });

  // "MEGA FIREWORKS" button fires an 8-rocket barrage!
  sparkBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    particles.launchSalvo(8);
    if (navigator.vibrate) {
      navigator.vibrate([20, 25, 35]);
    }
  });

  // Tap anywhere on Section 2 to launch a rocket straight to that tap spot!
  section2.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    particles.launchFirework(e.clientX, e.clientY, { scale: 1.2 });
  });

  // Advance to Section 3
  nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const rect = nextBtn.getBoundingClientRect();
    particles.explodeFirework(rect.left + rect.width / 2, rect.top + rect.height / 2, 1.0);
    engine.goTo(2, { style: 'bloom' });
  });

  return {
    onEnter: () => {
      section2.classList.remove('is-entered');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          section2.classList.add('is-entered');
          startFireworkShow();
        });
      });
    },
    onLeave: () => {
      stopFireworkShow();
      section2.classList.remove('is-entered');
    },
  };
}
