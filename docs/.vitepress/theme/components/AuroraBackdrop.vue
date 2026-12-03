<template>
  <div class="aurora-ambient" aria-hidden="true">
    <div class="aurora-ribbon aurora-ribbon-1" />
    <div class="aurora-ribbon aurora-ribbon-2" />
    <div class="aurora-ribbon aurora-ribbon-3" />
  </div>
</template>

<style scoped>
.aurora-ambient {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.aurora-ribbon {
  position: absolute;
  border-radius: 50%;
  filter: blur(72px);
  will-change: transform, opacity;
  opacity: 0.42;
}

.dark .aurora-ribbon {
  opacity: 0.36;
}

.aurora-ribbon-1 {
  top: -18%;
  left: -12%;
  width: 72vw;
  height: 46vh;
  background: radial-gradient(
    ellipse at center,
    rgba(56, 189, 248, 0.55) 0%,
    rgba(20, 184, 166, 0.35) 45%,
    transparent 75%
  );
  animation: auroraDrift1 16s ease-in-out infinite alternate;
}

.aurora-ribbon-2 {
  top: -10%;
  right: -15%;
  width: 68vw;
  height: 50vh;
  background: radial-gradient(
    ellipse at center,
    rgba(52, 211, 153, 0.52) 0%,
    rgba(45, 212, 191, 0.32) 48%,
    transparent 76%
  );
  animation: auroraDrift2 21s ease-in-out infinite alternate;
}

.aurora-ribbon-3 {
  bottom: -20%;
  left: 15%;
  width: 75vw;
  height: 42vh;
  background: radial-gradient(
    ellipse at center,
    rgba(125, 211, 252, 0.42) 0%,
    rgba(94, 234, 212, 0.28) 50%,
    transparent 78%
  );
  animation: auroraDrift3 24s ease-in-out infinite alternate;
}

@keyframes auroraDrift1 {
  0% {
    transform: translate3d(-4%, -2%, 0) rotate(-6deg) scale(1);
  }
  50% {
    transform: translate3d(12%, 8%, 0) rotate(4deg) scale(1.1);
  }
  100% {
    transform: translate3d(22%, -4%, 0) rotate(10deg) scale(0.96);
  }
}

@keyframes auroraDrift2 {
  0% {
    transform: translate3d(5%, -4%, 0) rotate(8deg) scale(1.04);
  }
  50% {
    transform: translate3d(-14%, 10%, 0) rotate(-4deg) scale(0.95);
  }
  100% {
    transform: translate3d(-22%, 2%, 0) rotate(-12deg) scale(1.08);
  }
}

@keyframes auroraDrift3 {
  0% {
    transform: translate3d(-8%, 4%, 0) rotate(3deg) scale(0.96);
  }
  50% {
    transform: translate3d(10%, -8%, 0) rotate(-5deg) scale(1.08);
  }
  100% {
    transform: translate3d(-4%, -2%, 0) rotate(6deg) scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .aurora-ribbon {
    animation: none;
  }
}
</style>
