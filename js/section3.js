/**
 * Section 3 — Interactive Luxury Birthday Cake for Ayesha
 * Tap individual candles to blow them out, or press "BLOW ALL CANDLES" for a sweeping breath + wish celebration!
 */

export function initSection3({ particles, engine }) {
  const section3 = document.getElementById('section-3');
  const candles = Array.from(section3.querySelectorAll('.s3-candle'));
  const statusEl = document.getElementById('s3-status');
  const blowAllBtn = document.getElementById('s3-blow-btn');
  const blowBtnText = document.getElementById('s3-blow-text');
  const nextBtn = document.getElementById('s3-next-btn');

  let blownCount = 0;
  let wishCompleted = false;
  let timers = [];

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function updateStatus() {
    const remaining = candles.length - blownCount;
    if (remaining === candles.length) {
      statusEl.textContent = 'Tap each glowing candle — or press Blow All to make your 19th birthday wish!';
    } else if (remaining > 1) {
      statusEl.textContent = `${remaining} candles still glowing — keep going, Mree Pyari Ayesha!`;
    } else if (remaining === 1) {
      statusEl.textContent = '1 last candle left — close your eyes and make a wish!';
    } else {
      statusEl.textContent = '✨ HAPPY 19TH BIRTHDAY, MREE PYARI AYESHA! ✨';
    }
  }

  function blowOutCandle(candle) {
    if (candle.classList.contains('is-out')) return;

    candle.classList.add('is-out');
    candle.setAttribute('aria-pressed', 'true');
    blownCount += 1;

    // Sparkle puff right at the flame
    const rect = candle.getBoundingClientRect();
    particles.burst(rect.left + rect.width / 2, rect.top + 14, 18);

    if (navigator.vibrate) {
      navigator.vibrate(18);
    }

    updateStatus();

    if (blownCount === candles.length && !wishCompleted) {
      celebrateWish();
    }
  }

  function celebrateWish() {
    wishCompleted = true;
    section3.classList.add('is-wished');

    // Swap button states: Blow All -> Relight, and highlight Next Surprise with blink!
    blowBtnText.textContent = 'RELIGHT CANDLES';
    blowAllBtn.classList.remove('cta-btn--blink');
    nextBtn.classList.add('cta-btn--blink');

    // Launch celebratory wish fireworks!
    particles.launchSalvo(7);
    const wave2 = setTimeout(() => {
      particles.launchSalvo(4);
    }, 950);
    timers.push(wave2);

    if (navigator.vibrate) {
      navigator.vibrate([25, 35, 50]);
    }
  }

  function relightAll() {
    clearTimers();
    blownCount = 0;
    wishCompleted = false;
    section3.classList.remove('is-wished');

    candles.forEach((c) => {
      c.classList.remove('is-out');
      c.setAttribute('aria-pressed', 'false');
    });

    blowBtnText.textContent = 'BLOW ALL CANDLES';
    blowAllBtn.classList.add('cta-btn--blink');
    nextBtn.classList.remove('cta-btn--blink');
    updateStatus();
  }

  // Individual candle tap/click
  candles.forEach((candle) => {
    candle.addEventListener('click', (e) => {
      e.stopPropagation();
      blowOutCandle(candle);
    });
  });

  // Blow All / Relight toggle button
  blowAllBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (wishCompleted) {
      relightAll();
      return;
    }

    // Sweeping breath left-to-right across all remaining lit candles!
    const lit = candles.filter((c) => !c.classList.contains('is-out'));
    lit.forEach((candle, idx) => {
      const id = setTimeout(() => {
        blowOutCandle(candle);
      }, idx * 140);
      timers.push(id);
    });
  });

  // Advance to Section 4
  nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const rect = nextBtn.getBoundingClientRect();
    particles.explodeFirework(rect.left + rect.width / 2, rect.top + rect.height / 2, 0.95);
    engine.goTo(3, { style: 'curtain' });
  });

  return {
    onEnter: () => {
      section3.classList.remove('is-entered');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          section3.classList.add('is-entered');
        });
      });
    },
    onLeave: () => {
      clearTimers();
      section3.classList.remove('is-entered');
    },
  };
}
