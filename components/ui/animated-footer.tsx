"use client";

import * as React from "react";
import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

/**
 * Animated Footer
 *
 * A reveal-on-scroll footer: two source images (or procedural ASCII art
 * silhouettes) are drawn as live ASCII art on <canvas>, light up in clusters
 * around the cursor, and drift with a soft parallax.
 */

export interface AnimatedFooterLink {
  label: string;
  href: string;
}

export interface AnimatedFooterProps {
  /** The large display words along the bottom edge. */
  headingLines?: string[];
  /** Left image URL, sampled into ASCII art. Must be same-origin or CORS-enabled. */
  leftImage?: string;
  /** Right image URL, sampled into ASCII art. Must be same-origin or CORS-enabled. */
  rightImage?: string;

  /** Footer background color. */
  background?: string;
  /** Text color for links, copy and headings. */
  textColor?: string;

  /** Character ramp, ordered dark -> light, used to render the ASCII art. */
  asciiChars?: string;
  /** Color of the ASCII glyphs. */
  charColor?: string;
  /** Fill color of a highlighted (hovered) cell. */
  hoverColor?: string;
  /** Glyph color inside a highlighted cell. */
  hoverCharColor?: string;
  /** Number of columns each image is sampled to. Defaults to 80. */
  columns?: number;
  /** Pixel size of each ASCII cell. Defaults to 20. */
  cellSize?: number;
  /** Font size (px) of the ASCII glyphs. Defaults to 18. */
  fontSize?: number;

  /** Pointer parallax strength in px; set to 0 to disable. Defaults to 20. */
  parallaxStrength?: number;
  /** Cursor influence radius, in cells, for the hover highlight. Defaults to 8. */
  hoverRadius?: number;

  /** Play the reveal when the footer scrolls into view (else it shows immediately). */
  revealOnScroll?: boolean;
  /** Controlled reveal override. */
  revealed?: boolean;

  /** Extra class names for the root element. */
  className?: string;
}

const DEFAULT_ASCII_CHARS = "........:::=+xX#0369";

const HIGHLIGHT_LIFETIME = 300;
const CLUSTER_SIZE = 10;
const PARALLAX_EASE = 0.05;

interface Cell {
  col: number;
  row: number;
  char: string;
  highlightEndTime: number;
}

interface Hand {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  cells: Map<string, Cell>;
  cellList: Cell[];
  rows: number;
  columns: number;
  cellSize: number;
  baselineOffset: number;
  direction: 1 | -1;
}

function sampleCanvasToCells(
  sampler: HTMLCanvasElement,
  columns: number,
  rows: number,
  asciiChars: string,
): Map<string, Cell> {
  const sampleCtx = sampler.getContext("2d");
  const cells = new Map<string, Cell>();
  if (!sampleCtx) return cells;

  const pixels = sampleCtx.getImageData(0, 0, columns, rows).data;
  const backgroundCharIndex = asciiChars.lastIndexOf(".");

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const offset = (row * columns + col) * 4;
      const brightness =
        (pixels[offset] * 0.299 +
          pixels[offset + 1] * 0.587 +
          pixels[offset + 2] * 0.114) /
        255;
      const charIndex = Math.min(
        asciiChars.length - 1,
        Math.floor((1 - brightness) * asciiChars.length),
      );
      if (charIndex <= backgroundCharIndex) continue;

      cells.set(`${col},${row}`, {
        col,
        row,
        char: asciiChars[charIndex],
        highlightEndTime: 0,
      });
    }
  }

  return cells;
}

/** Build the ASCII cell grid for one image by sampling its brightness. */
function buildHandCells(
  image: HTMLImageElement,
  columns: number,
  asciiChars: string,
): { rows: number; cells: Map<string, Cell> } {
  const rows = Math.max(
    1,
    Math.round(columns / (image.naturalWidth / image.naturalHeight || 1)),
  );

  const sampler = document.createElement("canvas");
  sampler.width = columns;
  sampler.height = rows;
  const sampleCtx = sampler.getContext("2d");
  if (!sampleCtx) return { rows, cells: new Map() };

  sampleCtx.drawImage(image, 0, 0, columns, rows);
  return {
    rows,
    cells: sampleCanvasToCells(sampler, columns, rows, asciiChars),
  };
}

/** Procedural fallback ASCII silhouette when no external hand image is present. */
function buildProceduralHandCells(
  columns: number,
  direction: 1 | -1,
  asciiChars: string,
): { rows: number; cells: Map<string, Cell> } {
  const rows = Math.max(1, Math.round(columns * 0.65));
  const sampler = document.createElement("canvas");
  sampler.width = columns;
  sampler.height = rows;
  const ctx = sampler.getContext("2d");
  if (!ctx) return { rows, cells: new Map() };

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, columns, rows);

  ctx.save();
  if (direction === -1) {
    ctx.translate(columns, 0);
    ctx.scale(-1, 1);
  }

  const grad = ctx.createRadialGradient(
    columns * 0.25,
    rows * 0.55,
    columns * 0.04,
    columns * 0.35,
    rows * 0.55,
    columns * 0.62,
  );
  grad.addColorStop(0, "#101010");
  grad.addColorStop(0.5, "#454545");
  grad.addColorStop(1, "#ffffff");

  ctx.fillStyle = grad;
  // Arm & palm
  ctx.beginPath();
  ctx.ellipse(
    columns * 0.22,
    rows * 0.62,
    columns * 0.34,
    rows * 0.22,
    -0.18,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  // Reaching fingers
  const fingers = [
    { y: 0.32, len: 0.72, angle: -0.22, r: 0.055 },
    { y: 0.42, len: 0.84, angle: -0.1, r: 0.058 },
    { y: 0.53, len: 0.88, angle: -0.02, r: 0.058 },
    { y: 0.65, len: 0.78, angle: 0.06, r: 0.052 },
    { y: 0.78, len: 0.58, angle: 0.25, r: 0.055 },
  ];
  for (const f of fingers) {
    ctx.save();
    ctx.translate(columns * 0.35, rows * f.y);
    ctx.rotate(f.angle);
    ctx.beginPath();
    ctx.roundRect(
      0,
      -rows * f.r,
      columns * (f.len - 0.32),
      rows * f.r * 2,
      rows * f.r,
    );
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  return {
    rows,
    cells: sampleCanvasToCells(sampler, columns, rows, asciiChars),
  };
}

/** Light up a wandering cluster of cells starting from `startCell`. */
function highlightCluster(cells: Map<string, Cell>, startCell: Cell) {
  const now = Date.now();
  startCell.highlightEndTime = now + HIGHLIGHT_LIFETIME;

  const steps = Math.floor(Math.random() * CLUSTER_SIZE) + 1;
  const litCells = [startCell];
  let current = startCell;

  for (let step = 0; step < steps; step++) {
    const neighbours: Cell[] = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const neighbour = cells.get(`${current.col + dx},${current.row + dy}`);
        if (neighbour && !litCells.includes(neighbour))
          neighbours.push(neighbour);
      }
    }
    if (neighbours.length === 0) break;

    const next = neighbours[Math.floor(Math.random() * neighbours.length)];
    next.highlightEndTime = now + HIGHLIGHT_LIFETIME + step * 10;
    litCells.push(next);
    current = next;
  }
}

/** Nearest scrollable ancestor — used as the reveal's IntersectionObserver root. */
function getScrollParent(node: HTMLElement | null): HTMLElement | null {
  let el = node?.parentElement ?? null;
  while (el) {
    const overflowY = getComputedStyle(el).overflowY;
    if (
      overflowY === "auto" ||
      overflowY === "scroll" ||
      overflowY === "overlay"
    )
      return el;
    el = el.parentElement;
  }
  return null;
}

export function AnimatedFooter({
  headingLines = ["0xKaizen"],
  leftImage = "/animated-footer/hand-left.jpg",
  rightImage = "/animated-footer/hand-right.jpg",
  background = "#0f0f0f",
  textColor = "#ffffff",
  charColor = "#803500",
  hoverColor = "#ff6a00",
  hoverCharColor = "#0f0f0f",
  asciiChars = DEFAULT_ASCII_CHARS,
  columns = 80,
  cellSize = 20,
  fontSize = 18,
  parallaxStrength = 20,
  hoverRadius = 8,
  revealOnScroll = true,
  revealed,
  className,
}: AnimatedFooterProps) {
  const rootRef = useRef<HTMLElement>(null);
  const leftWrapRef = useRef<HTMLDivElement>(null);
  const rightWrapRef = useRef<HTMLDivElement>(null);
  const leftCanvasRef = useRef<HTMLCanvasElement>(null);
  const rightCanvasRef = useRef<HTMLCanvasElement>(null);

  const animateInRef = useRef<() => void>(() => { });
  const animateOutRef = useRef<() => void>(() => { });

  const liveRef = useRef({
    charColor,
    hoverColor,
    hoverCharColor,
    parallaxStrength,
    hoverRadius,
  });
  useEffect(() => {
    liveRef.current = {
      charColor,
      hoverColor,
      hoverCharColor,
      parallaxStrength,
      hoverRadius,
    };
  }, [charColor, hoverColor, hoverCharColor, parallaxStrength, hoverRadius]);

  const sig = useMemo(
    () =>
      JSON.stringify({
        leftImage,
        rightImage,
        columns,
        cellSize,
        fontSize,
        asciiChars,
        revealOnScroll,
        headingLines,
      }),
    [
      leftImage,
      rightImage,
      columns,
      cellSize,
      fontSize,
      asciiChars,
      revealOnScroll,
      headingLines,
    ],
  );

  useEffect(() => {
    const root = rootRef.current;
    const leftWrap = leftWrapRef.current;
    const rightWrap = rightWrapRef.current;
    if (!root || !leftWrap || !rightWrap) return;

    const hands: Hand[] = [];
    const wrappers = [leftWrap, rightWrap];

    const setupHandFromCells = (
      rows: number,
      cells: Map<string, Cell>,
      canvas: HTMLCanvasElement,
      direction: 1 | -1,
    ) => {
      if (cells.size === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = columns * cellSize * dpr;
      canvas.height = rows * cellSize * dpr;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${fontSize}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";

      const metrics = ctx.measureText("X");
      const glyphHeight =
        metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
      const baselineOffset =
        cellSize / 2 + glyphHeight / 2 - metrics.actualBoundingBoxDescent;

      hands.push({
        canvas,
        ctx,
        cells,
        cellList: Array.from(cells.values()),
        rows,
        columns,
        cellSize,
        baselineOffset,
        direction,
      });
    };

    const loadHand = (
      src: string | undefined,
      canvas: HTMLCanvasElement,
      direction: 1 | -1,
    ) => {
      if (!src) {
        const { rows, cells } = buildProceduralHandCells(
          columns,
          direction,
          asciiChars,
        );
        setupHandFromCells(rows, cells, canvas, direction);
        return;
      }

      const image = new Image();
      image.crossOrigin = "anonymous";
      let initialized = false;
      const init = () => {
        if (initialized) return;
        initialized = true;
        const { rows, cells } = buildHandCells(image, columns, asciiChars);
        setupHandFromCells(rows, cells, canvas, direction);
      };
      image.onload = init;
      image.onerror = () => {
        if (initialized) return;
        initialized = true;
        const { rows, cells } = buildProceduralHandCells(
          columns,
          direction,
          asciiChars,
        );
        setupHandFromCells(rows, cells, canvas, direction);
      };
      image.src = src;
      if (image.complete && image.naturalWidth) init();
    };

    if (leftCanvasRef.current) loadHand(leftImage, leftCanvasRef.current, 1);
    if (rightCanvasRef.current)
      loadHand(rightImage, rightCanvasRef.current, -1);

    const renderHand = (hand: Hand, now: number) => {
      const {
        ctx,
        cellList,
        cellSize: cs,
        baselineOffset,
        columns: cols,
        rows,
      } = hand;
      const { charColor: cc, hoverColor: hc, hoverCharColor: hcc } =
        liveRef.current;
      ctx.clearRect(0, 0, cols * cs, rows * cs);

      for (const cell of cellList) {
        const x = cell.col * cs;
        const y = cell.row * cs;
        const isHighlighted = cell.highlightEndTime > now;

        if (isHighlighted) {
          ctx.fillStyle = hc;
          ctx.fillRect(x, y, cs, cs);
        }
        ctx.fillStyle = isHighlighted ? hcc : cc;
        ctx.fillText(cell.char, x + cs / 2, y + baselineOffset);
      }
    };

    const pointer = { x: 0, y: 0 };
    const drift = { x: 0, y: 0 };
    const curtain = { offset: revealOnScroll ? 125 : 0 };

    const hoverHand = (hand: Hand, clientX: number, clientY: number) => {
      const rect = hand.canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const mouseCol = ((clientX - rect.left) / rect.width) * hand.columns;
      const mouseRow = ((clientY - rect.top) / rect.height) * hand.rows;

      let closest: Cell | null = null;
      let closestDist = Infinity;
      for (const cell of hand.cellList) {
        const dx = mouseCol - cell.col;
        const dy = mouseRow - cell.row;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < closestDist) {
          closestDist = dist;
          closest = cell;
        }
      }
      if (closest && closestDist <= liveRef.current.hoverRadius) {
        highlightCluster(hand.cells, closest);
      }
    };

    const onMouseMove = (event: MouseEvent) => {
      const strength = liveRef.current.parallaxStrength;
      const rect = root.getBoundingClientRect();
      const w = rect.width || 1;
      const h = rect.height || 1;
      pointer.x = ((event.clientX - rect.left) / w - 0.5) * strength * 2;
      pointer.y = ((event.clientY - rect.top) / h - 0.5) * strength * 2;
      for (const hand of hands) hoverHand(hand, event.clientX, event.clientY);
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    let rafId = 0;
    const frame = () => {
      if (!document.hidden) {
        const now = Date.now();
        for (const hand of hands) renderHand(hand, now);

        drift.x += (pointer.x - drift.x) * PARALLAX_EASE;
        drift.y += (pointer.y - drift.y) * PARALLAX_EASE;
        const strength = liveRef.current.parallaxStrength;
        const scale = 1 + (strength * 2) / 200;

        wrappers.forEach((wrapper, i) => {
          const dir = i === 0 ? 1 : -1;
          const revealX = i === 0 ? -curtain.offset : curtain.offset;
          const x = drift.x * dir || 0;
          const y = -drift.y || 0;
          wrapper.style.transform = `translateX(${revealX}%) translate(${x}px, ${y}px) scale(${scale})`;
        });
      }
      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);

    const chars = gsap.utils.toArray<HTMLElement>(
      root.querySelectorAll("[data-af-char]"),
    );

    const animateIn = () => {
      gsap.to(curtain, {
        offset: 0,
        duration: 1,
        ease: "power3.out",
        overwrite: true,
      });
      gsap.to(chars, {
        yPercent: 0,
        duration: 1,
        ease: "power3.out",
        stagger: { each: 0.04, from: "center" },
        overwrite: true,
      });
    };

    const animateOut = () => {
      gsap.to(curtain, {
        offset: 125,
        duration: 0.4,
        ease: "power2.in",
        overwrite: true,
      });
      gsap.to(chars, {
        yPercent: 125,
        duration: 0.4,
        ease: "power2.in",
        stagger: { each: 0.01, from: "center" },
        overwrite: true,
      });
    };

    animateInRef.current = animateIn;
    animateOutRef.current = animateOut;

    const maskAll = () => {
      gsap.set(chars, { yPercent: 125 });
    };
    const showAll = () => {
      gsap.set(chars, { yPercent: 0 });
    };

    let observer: IntersectionObserver | null = null;

    if (revealed !== undefined) {
      curtain.offset = revealed ? 0 : 125;
      if (revealed) showAll();
      else maskAll();
    } else if (revealOnScroll) {
      maskAll();
      let isRevealed = false;
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && !isRevealed) {
              isRevealed = true;
              animateIn();
            } else if (!entry.isIntersecting && isRevealed) {
              isRevealed = false;
              animateOut();
            }
          }
        },
        { root: getScrollParent(root), threshold: 0.2 },
      );
      observer.observe(root);
    } else {
      showAll();
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      observer?.disconnect();
      gsap.killTweensOf([curtain, ...chars]);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);

  useEffect(() => {
    if (revealed === undefined) return;
    if (revealed) animateInRef.current();
    else animateOutRef.current();
  }, [revealed]);

  const startsHidden = revealed !== undefined ? !revealed : revealOnScroll;
  const offEdge = startsHidden ? 125 : 0;

  return (
    <div
      ref={rootRef as React.RefObject<HTMLDivElement>}
      className={cn(
        "relative h-full w-full overflow-hidden",
        className,
      )}
      style={{
        backgroundColor: background,
        color: textColor,
        containerType: "inline-size",
      }}
    >
      {/* ASCII hands */}
      <div className="pointer-events-none absolute inset-x-0 top-0 bottom-28 md:bottom-36 flex items-center justify-between">
        <div
          ref={leftWrapRef}
          className="relative w-2/5 min-w-[200px] will-change-transform"
          style={{ transform: `translateX(-${offEdge}%)` }}
        >
          <canvas ref={leftCanvasRef} className="block h-auto w-full" />
        </div>
        <div
          ref={rightWrapRef}
          className="relative w-2/5 min-w-[200px] will-change-transform"
          style={{ transform: `translateX(${offEdge}%)` }}
        >
          <canvas ref={rightCanvasRef} className="block h-auto w-full" />
        </div>
      </div>

      {/* Display headings */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-center gap-4 p-6 md:p-8">
        {headingLines.map((word, wi) => (
          <h2
            key={`${word}-${wi}`}
            aria-label={word}
            className="overflow-hidden font-bold leading-none tracking-tight whitespace-nowrap pb-[0.15em] -mb-[0.15em]"
            style={{ fontSize: "clamp(1.5rem, 7.5cqw, 6.5rem)" }}
          >
            {Array.from(word).map((ch, ci) => (
              <span
                key={ci}
                data-af-char
                aria-hidden="true"
                className="inline-block"
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            ))}
          </h2>
        ))}
      </div>
    </div>
  );
}

export default AnimatedFooter;
