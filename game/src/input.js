// Turkey Run — input: keyboard and pointer, one shared shape.
// The world reads { jump, left, right } each frame; jump is an edge:
// it is true for exactly one step after a press, then clears itself.

export function createInput(canvas) {
  const state = {
    jump: false,
    left: false,
    right: false,
    muted: false,
  };
  const held = new Set();

  function pressJump() {
    state.jump = true;
  }

  function keyName(event) {
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') return 'jump';
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') return 'left';
    if (event.code === 'ArrowRight' || event.code === 'KeyD') return 'right';
    return null;
  }

  function onKeyDown(event) {
    const action = keyName(event);
    if (event.code === 'KeyM') {
      state.muted = !state.muted;
      return;
    }
    if (!action) return;
    event.preventDefault();
    if (action === 'jump') {
      if (!event.repeat) pressJump();
    } else if (!held.has(action)) {
      held.add(action);
      state[action] = true;
    }
  }

  function onKeyUp(event) {
    const action = keyName(event);
    if (!action || action === 'jump') return;
    held.delete(action);
    state[action] = false;
  }

  function onPointer(event) {
    event.preventDefault();
    pressJump();
  }

  // Clicking the canvas also wakes the audio context on first use;
  // the sound module listens for the same gesture separately.

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointer);
  canvas.addEventListener('touchstart', onPointer, { passive: false });

  return {
    state,
    actions() {
      return { jump: state.jump, left: state.left, right: state.right };
    },
    clearJump() {
      state.jump = false;
    },
  };
}
