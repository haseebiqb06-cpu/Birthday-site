/**
 * Section 5 — Emotional Personal Birthday Letter & Grand Finale for Mree Pyari Ayesha
 */

export function initSection5({ particles, engine }) {
  const section5 = document.getElementById('section-5');
  const celebrateBtn = document.getElementById('s5-celebrate-btn');
  const replayBtn = document.getElementById('s5-replay-btn');
  const letterBody = section5.querySelector('.s5-letter-body');

  let timers = [];

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function runGrandFinaleShow() {
    clearTimers();
    section5.classList.add('is-celebrated');

    particles.launchSalvo(8);

    const wave2 = setTimeout(() => {
      particles.launchSalvo(6);
    }, 1000);

    const wave3 = setTimeout(() => {
      particles.launchSalvo(5);
    }, 2050);

    timers.push(wave2, wave3);

    if (navigator.vibrate) {
      navigator.vibrate([25, 40, 25, 40, 60]);
    }
  }

  celebrateBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    runGrandFinaleShow();
  });

  // Replay the entire 5-section experience from Section 1!
  replayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const rect = replayBtn.getBoundingClientRect();
    particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 32);
    engine.goTo(0, { style: 'curtain' });
  });

  return {
    onEnter: () => {
      clearTimers();
      section5.classList.remove('is-entered', 'is-celebrated');
      if (letterBody) letterBody.scrollTop = 0;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          section5.classList.add('is-entered');
          // Gentle romantic entrance firework burst in the upper corners
          const w = window.innerWidth;
          const h = window.innerHeight;
          const id = setTimeout(() => {
            particles.launchFirework(w * 0.18, h * 0.18, { scale: 1.0 });
            particles.launchFirework(w * 0.82, h * 0.18, { scale: 1.0 });
          }, 450);
          timers.push(id);
        });
      });
    },
    onLeave: () => {
      clearTimers();
      section5.classList.remove('is-entered', 'is-celebrated');
    },
  };
}
