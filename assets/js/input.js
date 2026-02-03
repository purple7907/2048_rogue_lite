const keyMap = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  a: "left",
  A: "left",
  d: "right",
  D: "right",
  w: "up",
  W: "up",
  s: "down",
  S: "down",
};

const swipeThreshold = 24;

function getTouchById(touchList, id) {
  for (let i = 0; i < touchList.length; i += 1) {
    if (touchList[i].identifier === id) {
      return touchList[i];
    }
  }
  return null;
}

export function bindInput({ boardElement, buttons, onMove }) {
  function handleKey(event) {
    const direction = keyMap[event.key];
    if (!direction) {
      return;
    }
    event.preventDefault();
    onMove(direction);
  }

  function handleButton(event) {
    const direction = event.currentTarget.dataset.direction;
    if (direction) {
      onMove(direction);
    }
  }

  let startX = 0;
  let startY = 0;
  let touchId = null;
  let isTracking = false;

  function onTouchStart(event) {
    if (event.touches.length !== 1) {
      return;
    }
    const touch = event.touches[0];
    startX = touch.clientX;
    startY = touch.clientY;
    touchId = touch.identifier;
    isTracking = true;
  }

  function onTouchMove(event) {
    if (!isTracking) {
      return;
    }
    event.preventDefault();
  }

  function onTouchEnd(event) {
    if (!isTracking) {
      return;
    }
    const touch = getTouchById(event.changedTouches, touchId);
    if (!touch) {
      return;
    }

    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    isTracking = false;
    touchId = null;

    if (Math.abs(dx) < swipeThreshold && Math.abs(dy) < swipeThreshold) {
      return;
    }

    const direction =
      Math.abs(dx) > Math.abs(dy)
        ? dx > 0
          ? "right"
          : "left"
        : dy > 0
          ? "down"
          : "up";

    onMove(direction);
  }

  function onTouchCancel() {
    isTracking = false;
    touchId = null;
  }

  window.addEventListener("keydown", handleKey);

  buttons.forEach((button) => {
    button.addEventListener("click", handleButton);
  });

  if (boardElement) {
    boardElement.addEventListener("touchstart", onTouchStart, { passive: true });
    boardElement.addEventListener("touchmove", onTouchMove, { passive: false });
    boardElement.addEventListener("touchend", onTouchEnd);
    boardElement.addEventListener("touchcancel", onTouchCancel);
  }

  function destroy() {
    window.removeEventListener("keydown", handleKey);
    buttons.forEach((button) => {
      button.removeEventListener("click", handleButton);
    });
    if (boardElement) {
      boardElement.removeEventListener("touchstart", onTouchStart);
      boardElement.removeEventListener("touchmove", onTouchMove);
      boardElement.removeEventListener("touchend", onTouchEnd);
      boardElement.removeEventListener("touchcancel", onTouchCancel);
    }
  }

  return { destroy };
}
