/**
 * Main App Orchestrator — Ayesha's 19th Birthday Celebration
 * Wires the ParticleEngine, TransitionEngine, and all 5 complete sections.
 */

import { ParticleEngine } from './particles.js';
import { TransitionEngine } from './transitions.js';
import { initSection1 } from './section1.js';
import { initSection2 } from './section2.js';
import { initSection3 } from './section3.js';
import { initSection4 } from './section4.js';
import { initSection5 } from './section5.js';

const bgCanvas = document.getElementById('bg-canvas');
const fxCanvas = document.getElementById('fx-canvas');
const curtainEl = document.getElementById('transition-curtain');
const bloomEl = document.getElementById('transition-bloom');

const particles = new ParticleEngine(bgCanvas, fxCanvas);

const sections = {};

const engine = new TransitionEngine({
  curtainEl,
  bloomEl,
  onBeforeLeave: async (fromIndex, targetIndex) => {
    const handler = sections[fromIndex];
    if (handler && handler.onBeforeLeave) {
      await handler.onBeforeLeave(targetIndex);
    }
  },
  onEnter: (toIndex, fromIndex) => {
    const prev = sections[fromIndex];
    if (prev && prev.onLeave) {
      prev.onLeave();
    }

    const next = sections[toIndex];
    if (next && next.onEnter) {
      next.onEnter();
    }
  },
});

sections[0] = initSection1({ particles, engine });
sections[1] = initSection2({ particles, engine });
sections[2] = initSection3({ particles, engine });
sections[3] = initSection4({ particles, engine });
sections[4] = initSection5({ particles, engine });
