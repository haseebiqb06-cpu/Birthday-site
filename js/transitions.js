/**
 * Full-Screen Cinematic Transition Engine
 * Supports velvet-curtain, radial crimson bloom, and 3D depth-slide transitions
 * across iPhone, Android, iPad, and Desktop.
 */

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class TransitionEngine {
  constructor({ curtainEl, bloomEl, onBeforeLeave, onEnter } = {}) {
    this.scenes = Array.from(document.querySelectorAll('.scene'));
    this.dots = Array.from(document.querySelectorAll('.scene-dot'));
    this.curtain = curtainEl;
    this.bloom = bloomEl;
    this.currentIndex = 0;
    this.isTransitioning = false;
    this.onBeforeLeave = onBeforeLeave || null;
    this.onEnter = onEnter || null;

    this.touchStartY = 0;
    this.touchStartX = 0;
    this.lastWheelTime = 0;

    this.bindNavigation();
  }

  bindNavigation() {
    this.dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.goto);
        if (!Number.isNaN(idx)) {
          const style = idx === 0 || this.currentIndex === 0 ? 'curtain' : 'bloom';
          this.goTo(idx, { style });
        }
      });
    });

    // Touch swipe (iPhone / Android) — respects internal scrollable letter containers
    window.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return;
        this.touchStartY = e.touches[0].clientY;
        this.touchStartX = e.touches[0].clientX;
        this.touchTarget = e.target;
      },
      { passive: true }
    );

    window.addEventListener(
      'touchend',
      (e) => {
        if (this.isTransitioning || !e.changedTouches[0]) return;
        const dy = this.touchStartY - e.changedTouches[0].clientY;
        const dx = Math.abs(this.touchStartX - e.changedTouches[0].clientX);

        // If user is scrolling inside a scrollable letter card, let them read freely
        const scroller = this.touchTarget && this.touchTarget.closest('.scrollable-area');
        if (scroller && scroller.scrollHeight > scroller.clientHeight + 4) {
          const atTop = scroller.scrollTop <= 2;
          const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
          if ((dy < 0 && !atTop) || (dy > 0 && !atBottom)) return;
        }

        if (Math.abs(dy) > 54 && Math.abs(dy) > dx * 1.3) {
          if (dy > 0) this.next();
          else this.prev();
        }
      },
      { passive: true }
    );

    // Desktop wheel / Mac trackpad
    window.addEventListener(
      'wheel',
      (e) => {
        const scroller = e.target && e.target.closest && e.target.closest('.scrollable-area');
        if (scroller && scroller.scrollHeight > scroller.clientHeight + 4) {
          const atTop = scroller.scrollTop <= 2;
          const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
          if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atBottom)) return;
        }

        const now = Date.now();
        if (this.isTransitioning || now - this.lastWheelTime < 950) return;
        if (Math.abs(e.deltaY) < 28) return;
        this.lastWheelTime = now;
        if (e.deltaY > 0) this.next();
        else this.prev();
      },
      { passive: true }
    );

    // Keyboard navigation
    window.addEventListener('keydown', (e) => {
      if (this.isTransitioning) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') this.next();
      if (e.key === 'ArrowUp' || e.key === 'PageUp') this.prev();
    });
  }

  next() {
    if (this.currentIndex < this.scenes.length - 1) {
      const style = this.currentIndex === 0 ? 'curtain' : 'bloom';
      this.goTo(this.currentIndex + 1, { style });
    }
  }

  prev() {
    if (this.currentIndex > 0) {
      const style = this.currentIndex === 1 ? 'curtain' : 'bloom';
      this.goTo(this.currentIndex - 1, { style });
    }
  }

  updateDots(index) {
    this.dots.forEach((dot, i) => {
      dot.classList.toggle('scene-dot--active', i === index);
    });
  }

  async goTo(targetIndex, { style = 'curtain' } = {}) {
    if (
      this.isTransitioning ||
      targetIndex === this.currentIndex ||
      targetIndex < 0 ||
      targetIndex >= this.scenes.length
    ) {
      return;
    }

    this.isTransitioning = true;
    const fromIndex = this.currentIndex;
    const fromScene = this.scenes[fromIndex];
    const toScene = this.scenes[targetIndex];
    const direction = targetIndex > fromIndex ? 'up' : 'down';

    if (this.onBeforeLeave) {
      await this.onBeforeLeave(fromIndex, targetIndex);
    }

    if (style === 'curtain' && this.curtain) {
      this.curtain.classList.add('is-closing');
      await wait(520);

      this.curtain.classList.add('is-flash');
      await wait(160);

      fromScene.classList.remove('scene--active', 'scene--exiting-up', 'scene--exiting-down');
      toScene.classList.add('scene--active');
      this.currentIndex = targetIndex;
      this.updateDots(targetIndex);

      if (this.onEnter) {
        this.onEnter(targetIndex, fromIndex);
      }

      await wait(120);

      this.curtain.classList.remove('is-flash');
      this.curtain.classList.remove('is-closing');
      await wait(560);
    } else if (style === 'bloom' && this.bloom) {
      // Radial Crimson Bloom transition
      this.bloom.classList.add('is-blooming');
      await wait(440);

      fromScene.classList.remove('scene--active', 'scene--exiting-up', 'scene--exiting-down');
      toScene.classList.add('scene--active');
      this.currentIndex = targetIndex;
      this.updateDots(targetIndex);

      if (this.onEnter) {
        this.onEnter(targetIndex, fromIndex);
      }

      await wait(100);
      this.bloom.classList.remove('is-blooming');
      await wait(520);
    } else {
      fromScene.classList.add(direction === 'up' ? 'scene--exiting-up' : 'scene--exiting-down');
      fromScene.classList.remove('scene--active');
      await wait(240);

      toScene.classList.add('scene--active');
      this.currentIndex = targetIndex;
      this.updateDots(targetIndex);

      if (this.onEnter) {
        this.onEnter(targetIndex, fromIndex);
      }

      await wait(560);
      fromScene.classList.remove('scene--exiting-up', 'scene--exiting-down');
    }

    this.isTransitioning = false;
  }
}
