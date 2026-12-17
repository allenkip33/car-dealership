import gsap from "gsap";

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The showroom lights come on: a flicker, then full power. `power.value` runs from 0 to 1. */
export function lightsOn(power: { value: number }): () => void {
  if (reducedMotion()) {
    power.value = 1;
    return () => {};
  }
  const timeline = gsap
    .timeline({ delay: 0.25 })
    .to(power, { value: 0.35, duration: 0.07 })
    .to(power, { value: 0.06, duration: 0.12 })
    .to(power, { value: 0.5, duration: 0.07 })
    .to(power, { value: 0.2, duration: 0.14 })
    .to(power, { value: 1, duration: 1.5, ease: "power2.out" });
  return () => timeline.kill();
}
