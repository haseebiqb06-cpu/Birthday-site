/**
 * Section 4 — Interactive 3D Flip Cards ("Why You're So Special, Ayesha")
 * Tap cards to flip in 3D, cascade-reveal all cards, and trigger celebration fireworks once all 6 are unlocked.
 */

export function initSection4({ particles, engine }) {
  const section4 = document.getElementById('section-4');
  const cards = Array.from(section4.querySelectorAll('.s4-card'));
  const progressEl = document.getElementById('s4-progress');
  const revealBtn = document.getElementById('s4-reveal-btn');
  const revealBtnText = document.getElementById('s4-reveal-text');
  const nextBtn = document.getElementById('s4-next-btn');

  const unlocked = new Set();
  let completed = false;
  let timers = [];

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function updateProgress() {
    const count = unlocked.size;
    if (count === 0) {
      progressEl.textContent = `0 of ${cards.length} unlocked — tap any card to flip!`;
    } else if (count < cards.length) {
      progressEl.textContent = `${count} of ${cards.length} unlocked — keep flipping, Ayesha!`;
    } else {
      progressEl.textContent = '✨ ALL 6 UNLOCKED — YOU ARE ONE IN A MILLION, MREE PYARI AYESHA! ✨';
    }
  }

  function celebrateAllUnlocked() {
    completed = true;
    section4.classList.add('is-complete');
    revealBtnText.textContent = 'FLIP CARDS BACK';
    revealBtn.classList.remove('cta-btn--blink');
    nextBtn.classList.add('cta-btn--blink');

    particles.launchSalvo(6);
    if (navigator.vibrate) {
      navigator.vibrate([20, 30, 45]);
    }
  }

  function toggleCard(card, idx, forceFlip = null) {
    const willFlip = forceFlip !== null ? forceFlip : !card.classList.contains('is-flipped');
    card.classList.toggle('is-flipped', willFlip);
    card.setAttribute('aria-pressed', String(willFlip));

    if (willFlip) {
      const rect = card.getBoundingClientRect();
      particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);

      if (navigator.vibrate) {
        navigator.vibrate(15);
      }

      unlocked.add(idx);
      updateProgress();

      if (unlocked.size === cards.length && !completed) {
        celebrateAllUnlocked();
      }
    }
  }

  // Individual card tap
  cards.forEach((card, idx) => {
    card.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleCard(card, idx);
    });
  });

  // Cascade Reveal All / Flip Back button
  revealBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    clearTimers();

    const allCurrentlyFlipped = cards.every((c) => c.classList.contains('is-flipped'));
    if (allCurrentlyFlipped) {
      cards.forEach((card, idx) => {
        const id = setTimeout(() => {
          card.classList.remove('is-flipped');
          card.setAttribute('aria-pressed', 'false');
        }, idx * 80);
        timers.push(id);
      });
      revealBtnText.textContent = 'REVEAL ALL CARDS';
      return;
    }

    cards.forEach((card, idx) => {
      if (!card.classList.contains('is-flipped')) {
        const id = setTimeout(() => {
          toggleCard(card, idx, true);
        }, idx * 120);
        timers.push(id);
      }
    });
    revealBtnText.textContent = 'FLIP CARDS BACK';
  });

  // Advance to Section 5
  nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const rect = nextBtn.getBoundingClientRect();
    particles.explodeFirework(rect.left + rect.width / 2, rect.top + rect.height / 2, 0.95);
    engine.goTo(4, { style: 'bloom' });
  });

  return {
    onEnter: () => {
      section4.classList.remove('is-entered');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          section4.classList.add('is-entered');
        });
      });
    },
    onLeave: () => {
      clearTimers();
      section4.classList.remove('is-entered');
    },
  };
}
