import { gsap } from "gsap";
import { useCallback } from "react";

export function useEntrance(selector: string, stagger = 0) {
  return useCallback((scope: HTMLDivElement) => {
    // Each media match owns a scoped GSAP context, including its inline styles.
    const media = gsap.matchMedia(scope);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(selector, {
        opacity: 0.55,
        y: 6,
        duration: 0.32,
        ease: "power2.out",
        stagger,
        clearProps: "opacity,transform",
      });
    });

    return () => media.revert();
  }, [selector, stagger]);
}
