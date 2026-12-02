import { useId, useLayoutEffect, useRef, useState } from 'react';

import { createLensMap } from '@/lib/lens-map';

interface LensProps {
  /** Width of the curved rim, in pixels. */
  bezel?: number;
  /**
   * How far the rim bends what is behind it, in pixels. Well above half the
   * bezel, the image folds over and shows up mirrored.
   */
  strength?: number;
}

/** Put inside an element with the `glass` class to bend what scrolls behind. */
export function Lens({ bezel = 16, strength = 11 }: LensProps) {
  const id = `lens${useId().replace(/\W/g, '')}`;
  const ref = useRef<HTMLSpanElement>(null);
  const [map, setMap] = useState<{ w: number; h: number; url: string }>();

  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => {
      const w = Math.round(ref.current?.offsetWidth ?? 0);
      const h = Math.round(ref.current?.offsetHeight ?? 0);
      if (w && h) setMap({ w, h, url: createLensMap(w, h, bezel) });
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [bezel]);

  return (
    <span
      ref={ref}
      aria-hidden
      className="lens"
      style={
        map && {
          backdropFilter: `blur(var(--lens-blur)) url(#${id}) saturate(1.5)`,
        }
      }
    >
      {map && (
        <svg width="0" height="0" className="absolute">
          <filter
            id={id}
            filterUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={map.w}
            height={map.h}
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={map.url}
              x="0"
              y="0"
              width={map.w}
              height={map.h}
              preserveAspectRatio="none"
              result="map"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={strength * 2}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      )}
    </span>
  );
}
