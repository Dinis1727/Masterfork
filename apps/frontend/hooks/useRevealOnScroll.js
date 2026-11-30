"use client";
import { useEffect } from "react";

// Progressive enhancement: content remains visible before hydration and without JS.
export default function useRevealOnScroll() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const seen = new WeakSet();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          if (!motion.matches)
            target.animate(
              [
                { opacity: 0.45, transform: "translateY(14px)" },
                { opacity: 1, transform: "translateY(0)" },
              ],
              { duration: 420, easing: "ease-out" },
            );
          observer.unobserve(target);
        });
      },
      { threshold: 0.05 },
    );
    const register = () =>
      document.querySelectorAll("[data-reveal]").forEach((element) => {
        if (seen.has(element)) return;
        seen.add(element);
        element.classList.remove("opacity-0", "translate-y-6");
        element.dataset.revealReady = "true";
        observer.observe(element);
      });
    register();
    const mutations = new MutationObserver(register);
    mutations.observe(document.body, { childList: true, subtree: true });
    const stopAnimations = () => {
      if (motion.matches)
        document
          .querySelectorAll("[data-reveal]")
          .forEach((element) =>
            element.getAnimations().forEach((animation) => animation.cancel()),
          );
    };
    motion.addEventListener("change", stopAnimations);
    return () => {
      observer.disconnect();
      mutations.disconnect();
      motion.removeEventListener("change", stopAnimations);
    };
  }, []);
}
