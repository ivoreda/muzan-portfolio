// Turns the mouse position (or phone tilt) into --vx / --vy, from -1 to 1,
// on every [data-view-angle] element. The CSS uses them to rotate things in 3D.
const REST = { x: -0.55, y: 0 };
const TILT_RANGE_DEG = 25;

const clamp = (value) => Math.max(-1, Math.min(1, value));

let look = null;

export const initViewAngle = (root) => {
  const targets = root.querySelectorAll("[data-view-angle]");
  const current = { ...REST };
  let goal = { ...REST };
  let frame = 0;

  const draw = () => {
    current.x += (goal.x - current.x) * 0.12;
    current.y += (goal.y - current.y) * 0.12;
    const settled =
      Math.abs(goal.x - current.x) + Math.abs(goal.y - current.y) < 0.002;

    targets.forEach((target) => {
      target.style.setProperty("--vx", current.x.toFixed(4));
      target.style.setProperty("--vy", current.y.toFixed(4));
    });
    frame = settled ? 0 : requestAnimationFrame(draw);
  };

  const lookAt = (x, y) => {
    goal = { x: clamp(x), y: clamp(y) };
    if (!frame) {
      frame = requestAnimationFrame(draw);
    }
  };

  const onPointerMove = (event) => {
    if (event.pointerType === "mouse") {
      lookAt(
        (event.clientX / window.innerWidth) * 2 - 1,
        (event.clientY / window.innerHeight) * 2 - 1,
      );
    }
  };
  const onPointerLeave = () => lookAt(REST.x, REST.y);

  look = lookAt;
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.documentElement.addEventListener("mouseleave", onPointerLeave);

  return () => {
    look = null;
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("deviceorientation", onDeviceTilt);
    document.documentElement.removeEventListener("mouseleave", onPointerLeave);
  };
};

let tiltStart = null;

function onDeviceTilt({ gamma, beta }) {
  if (gamma === null || beta === null) {
    return;
  }
  tiltStart ??= { gamma, beta };
  look?.(
    (gamma - tiltStart.gamma) / TILT_RANGE_DEG,
    (beta - tiltStart.beta) / TILT_RANGE_DEG,
  );
}

export const canUsePhoneTilt = () =>
  "DeviceOrientationEvent" in window &&
  window.matchMedia("(pointer: coarse)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// iPhones only allow this from a tap, after the visitor agrees.
export const enablePhoneTilt = async () => {
  const { requestPermission } = window.DeviceOrientationEvent;
  if (requestPermission) {
    const answer = await requestPermission
      .call(window.DeviceOrientationEvent)
      .catch(() => "denied");
    if (answer !== "granted") {
      return;
    }
  }
  tiltStart = null;
  window.addEventListener("deviceorientation", onDeviceTilt);
};
