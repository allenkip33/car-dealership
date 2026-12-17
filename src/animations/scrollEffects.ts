import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reducedMotion } from "./carReveal";

/** Turns the car as its section scrolls away. `turn.value` runs from 0 to 1. */
export function turnWithScroll(section: Element, turn: { value: number }): () => void {
  if (reducedMotion()) return () => {};
  gsap.registerPlugin(ScrollTrigger);
  const tween = gsap.to(turn, {
    value: 1,
    ease: "none",
    scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: 0.6 },
  });
  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
  };
}
