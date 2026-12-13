"use client";

import { useEffect, useRef, useState, type ReactNode, type ElementType } from "react";

/** Adds .is-in when the element scrolls into view (once). */
export function useInView<T extends Element>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

export function Reveal({ children, className = "", delay = 0, as: Tag = "div" }: { children: ReactNode; className?: string; delay?: 0 | 1 | 2 | 3; as?: ElementType }) {
  const { ref, inView } = useInView<HTMLDivElement>(0.15);
  return (
    <Tag ref={ref} className={`reveal ${delay ? `reveal-d${delay}` : ""} ${inView ? "is-in" : ""} ${className}`}>
      {children}
    </Tag>
  );
}
