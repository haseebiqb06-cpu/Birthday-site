/**
 * Section 1 — The Velvet Seal (Opening Reveal for Ayesha)
 */

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function initSection1({ particles, engine }) {
  const section1 = document.getElementById('section-1');
  const envelopeBtn = document.getElementById('s1-envelope-btn');
  const enterBtn = document.getElementById('s1-enter-btn');

  async function playEnvelopeReveal() {
    if (section1.classList.contains('is-opening')) return;

    const rect = envelopeBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    particles.burst(cx, cy, 56);

    if (navigator.vibrate) {
      navigator.vibrate([18, 24, 32]);
    }

    section1.classList.add('is-opening');
    await wait(780);
  }

  function reset() {
    section1.classList.remove('is-opening', 'is-ready');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        section1.classList.add('is-ready');
      });
    });
  }

  const handleOpen = () => engine.goTo(1, { style: 'curtain' });
  envelopeBtn.addEventListener('click', handleOpen);
  enterBtn.addEventListener('click', handleOpen);

  // Trigger initial entrance
  requestAnimationFrame(() => {
    section1.classList.add('is-ready');
  });

  return {
    onBeforeLeave: async (targetIndex) => {
      if (targetIndex === 1) {
        await playEnvelopeReveal();
      }
    },
    onEnter: reset,
  };
}
