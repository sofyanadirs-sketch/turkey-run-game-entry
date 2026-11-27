// Input keyboard + mouse. Satu aksi = satu panggilan balik, supaya
// main.js yang memutuskan apa arti tiap aksi di tiap layar.
// - confirm: mulai / main lagi (Enter, Space, klik)
// - jump: lompat (Space, ArrowUp, W, klik) — edge, sekali per tekan
// - slide: tahan seluncur (ArrowDown, S) — level, selama ditahan
// - pause: jeda (P, Escape) — edge
// - restart: mulai dari awal (R) — edge
// - mute: bisukan suara (M) — edge
export const ACTION_CONFIRM = 'confirm';
export const ACTION_JUMP = 'jump';
export const ACTION_SLIDE = 'slide';
export const ACTION_PAUSE = 'pause';
export const ACTION_RESTART = 'restart';
export const ACTION_MUTE = 'mute';

export function createInput(canvas, onAction) {
  const slideKeys = new Set();
  let slideHeld = false;

  function emit(action) {
    onAction(action);
  }

  function updateSlide() {
    const held = slideKeys.size > 0;
    if (held !== slideHeld) {
      slideHeld = held;
      onAction(ACTION_SLIDE, held);
    }
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    const key = event.key;
    if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') {
      event.preventDefault();
      emit(ACTION_JUMP);
      emit(ACTION_CONFIRM);
    } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
      event.preventDefault();
      slideKeys.add(key);
      updateSlide();
    } else if (key === 'Enter') {
      emit(ACTION_CONFIRM);
    } else if (key === 'p' || key === 'P' || key === 'Escape') {
      emit(ACTION_PAUSE);
    } else if (key === 'r' || key === 'R') {
      emit(ACTION_RESTART);
    } else if (key === 'm' || key === 'M') {
      emit(ACTION_MUTE);
    }
  }

  function onKeyUp(event) {
    const key = event.key;
    if (key === 'ArrowDown' || key === 's' || key === 'S') {
      slideKeys.delete(key);
      updateSlide();
    }
  }

  function onPointerDown(event) {
    event.preventDefault();
    emit(ACTION_JUMP);
    emit(ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    isSlideHeld() {
      return slideHeld;
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
    },
  };
}
