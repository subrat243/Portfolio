"use client";

import { forwardRef, useMemo, useRef, useEffect } from "react";
import "./variable-proximity.css";

interface VariableProximityProps extends React.HTMLAttributes<HTMLSpanElement> {
  label: string;
  fromFontVariationSettings: string;
  toFontVariationSettings: string;
  containerRef: React.RefObject<HTMLElement>;
  radius?: number;
  falloff?: "linear" | "exponential" | "gaussian";
}

const VariableProximity = forwardRef<HTMLSpanElement, VariableProximityProps>(
  (props, ref) => {
    const {
      label,
      fromFontVariationSettings,
      toFontVariationSettings,
      containerRef,
      radius = 50,
      falloff = "linear",
      className = "",
      onClick,
      style,
      ...restProps
    } = props;

    const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const letterCentersRef = useRef<{ x: number; y: number }[]>([]);
    const containerSizeRef = useRef({ width: 0, height: 0 });
    const isActiveRef = useRef(false);
    const rafRef = useRef(0);
    const pointerClientRef = useRef({ x: -9999, y: -9999 });

    const parsedSettings = useMemo(() => {
      const parseSettings = (settingsStr: string) =>
        new Map(
          settingsStr
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .map((s) => {
              const [name, value] = s.split(/\s+/);
              return [name.replace(/['"]/g, ""), parseFloat(value)];
            }),
        );

      const fromSettings = parseSettings(fromFontVariationSettings);
      const toSettings = parseSettings(toFontVariationSettings);

      return Array.from(fromSettings.entries()).map(([axis, fromValue]) => ({
        axis,
        fromValue,
        toValue: toSettings.get(axis) ?? fromValue,
      }));
    }, [fromFontVariationSettings, toFontVariationSettings]);

    useEffect(() => {
      // Initialize all letters to the base variation settings
      letterRefs.current.forEach((el) => {
        if (el) {
          el.style.fontVariationSettings = fromFontVariationSettings;
        }
      });

      const measure = () => {
        const container = containerRef.current;
        if (!container) return;
        const containerRect = container.getBoundingClientRect();
        containerSizeRef.current = {
          width: containerRect.width,
          height: containerRect.height,
        };
        letterCentersRef.current = letterRefs.current.map((el) => {
          if (!el) return { x: 0, y: 0 };
          const r = el.getBoundingClientRect();
          return {
            x: r.left + r.width / 2 - containerRect.left,
            y: r.top + r.height / 2 - containerRect.top,
          };
        });
      };

      const calculateFalloff = (distance: number) => {
        const norm = Math.min(Math.max(1 - distance / radius, 0), 1);
        switch (falloff) {
          case "exponential":
            return norm * norm;
          case "gaussian":
            return Math.exp(-((distance / (radius / 2)) ** 2) / 2);
          case "linear":
          default:
            return norm;
        }
      };

      const update = () => {
        rafRef.current = 0;
        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const x = pointerClientRef.current.x - rect.left;
        const y = pointerClientRef.current.y - rect.top;

        // Skip all work if pointer is outside the container + radius
        if (
          x < -radius ||
          y < -radius ||
          x > rect.width + radius ||
          y > rect.height + radius
        ) {
          if (isActiveRef.current) {
            isActiveRef.current = false;
            letterRefs.current.forEach((el) => {
              if (el) el.style.fontVariationSettings = fromFontVariationSettings;
            });
          }
          return;
        }

        if (
          letterCentersRef.current.length !== letterRefs.current.length ||
          Math.abs(containerSizeRef.current.width - rect.width) > 1
        ) {
          measure();
        }

        isActiveRef.current = true;
        const centers = letterCentersRef.current;

        for (let i = 0; i < letterRefs.current.length; i++) {
          const el = letterRefs.current[i];
          if (!el) continue;
          const c = centers[i];
          if (!c) continue;

          const distance = Math.hypot(x - c.x, y - c.y);
          if (distance >= radius) {
            el.style.fontVariationSettings = fromFontVariationSettings;
            continue;
          }

          const falloffValue = calculateFalloff(distance);
          const newSettings = parsedSettings
            .map(({ axis, fromValue, toValue }) => {
              const interpolated =
                fromValue + (toValue - fromValue) * falloffValue;
              return `'${axis}' ${interpolated.toFixed(2)}`;
            })
            .join(", ");

          el.style.fontVariationSettings = newSettings;
        }
      };

      const scheduleUpdate = (clientX: number, clientY: number) => {
        pointerClientRef.current.x = clientX;
        pointerClientRef.current.y = clientY;
        if (!rafRef.current) {
          rafRef.current = requestAnimationFrame(update);
        }
      };

      const handleMouseMove = (ev: MouseEvent) =>
        scheduleUpdate(ev.clientX, ev.clientY);
      const handleTouchMove = (ev: TouchEvent) => {
        const touch = ev.touches[0];
        if (touch) scheduleUpdate(touch.clientX, touch.clientY);
      };

      measure();
      const ro = new ResizeObserver(measure);
      if (containerRef.current) {
        ro.observe(containerRef.current);
      }
      document.fonts?.ready.then(measure).catch(() => {});

      window.addEventListener("mousemove", handleMouseMove, { passive: true });
      window.addEventListener("touchmove", handleTouchMove, { passive: true });

      return () => {
        cancelAnimationFrame(rafRef.current);
        ro.disconnect();
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("touchmove", handleTouchMove);
      };
    }, [
      containerRef,
      fromFontVariationSettings,
      parsedSettings,
      radius,
      falloff,
    ]);

    const words = label.split(" ");
    let letterIndex = 0;

    return (
      <span
        ref={ref}
        className={`${className} variable-proximity`}
        onClick={onClick}
        style={style}
        {...restProps}
      >
        {words.map((word, wordIndex) => (
          <span
            key={wordIndex}
            style={{ display: "inline-block", whiteSpace: "nowrap" }}
          >
            {word.split("").map((letter) => {
              const currentLetterIndex = letterIndex++;
              return (
                <span
                  key={currentLetterIndex}
                  ref={(el) => {
                    letterRefs.current[currentLetterIndex] = el;
                  }}
                  style={{
                    display: "inline-block",
                    fontVariationSettings: fromFontVariationSettings,
                  }}
                  aria-hidden="true"
                >
                  {letter}
                </span>
              );
            })}
            {wordIndex < words.length - 1 && (
              <span style={{ display: "inline-block" }}>&nbsp;</span>
            )}
          </span>
        ))}
        <span className="sr-only">{label}</span>
      </span>
    );
  },
);

VariableProximity.displayName = "VariableProximity";
export default VariableProximity;
