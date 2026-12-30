import { useEffect, useRef } from "react";
import type { ArtSquare, Scene } from "@/lib/liquid/liquid";

type Props = {
  scene: Scene;
  /** Places the art square inside the canvas. Must be stable between renders. */
  artSquare: (rect: DOMRect, canvas: HTMLCanvasElement) => ArtSquare;
};

/**
 * Hosts a liquid scene and fills its positioned parent. The renderer is its own
 * chunk, fetched when the canvas comes near the viewport; without WebGL2 the
 * canvas stays empty and the page reads the same.
 */
export default function LiquidCanvas({ scene, artSquare }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || typeof IntersectionObserver === "undefined") return;
    let stop: (() => void) | null = null;
    let gone = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import("@/lib/liquid/liquid").then(({ startLiquid }) => {
          if (!gone) stop = startLiquid(canvas, scene, (rect) => artSquare(rect, canvas));
        });
      },
      { rootMargin: "300px" }
    );
    near.observe(canvas);
    return () => {
      gone = true;
      near.disconnect();
      stop?.();
    };
  }, [scene, artSquare]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
