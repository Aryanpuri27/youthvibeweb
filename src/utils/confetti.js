import confetti from "canvas-confetti";

export const triggerSideCannonConfetti = () => {
  const end = Date.now() + 3 * 1000; // 3 seconds
  const colors = ["#FF6B35", "#00D9FF", "#FFD23F", "#EE4266", "#A855F7", "#10B981"];

  const frame = () => {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.6 },
      colors: colors,
      zIndex: 1000,
    });

    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.6 },
      colors: colors,
      zIndex: 1000,
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  };

  frame();
};

export const triggerCenterConfetti = () => {
  const count = 200;
  const defaults = {
    origin: { y: 0.5, x: 0.5 },
    zIndex: 999,
  };

  const fire = (particleRatio, opts) => {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
      colors: ["#FF6B35", "#00D9FF", "#FFD23F", "#EE4266", "#A855F7", "#10B981"],
    });
  };

  fire(0.25, {
    spread: 26,
    startVelocity: 55,
  });

  fire(0.2, {
    spread: 60,
  });

  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
  });

  fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    scalar: 1.2,
  });

  fire(0.1, {
    spread: 120,
    startVelocity: 45,
  });
};
