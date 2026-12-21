"use client";
import React, { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

const SPRING_CONFIG = { stiffness: 260, damping: 24, mass: 0.5 };

export const CometCard = ({
  rotateDepth = 17.5,
  translateDepth = 20,
  className,
  children,
}: {
  rotateDepth?: number;
  translateDepth?: number;
  className?: string;
  children: React.ReactNode;
}) => {
  const [isHovered, setIsHovered] = React.useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, SPRING_CONFIG);
  const mouseYSpring = useSpring(y, SPRING_CONFIG);

  const rotateX = useTransform(
    mouseYSpring,
    [-0.5, 0.5],
    [`-${rotateDepth}deg`, `${rotateDepth}deg`],
  );
  const rotateY = useTransform(
    mouseXSpring,
    [-0.5, 0.5],
    [`${rotateDepth}deg`, `-${rotateDepth}deg`],
  );

  const translateX = useTransform(
    mouseXSpring,
    [-0.5, 0.5],
    [`-${translateDepth}px`, `${translateDepth}px`],
  );
  const translateY = useTransform(
    mouseYSpring,
    [-0.5, 0.5],
    [`${translateDepth}px`, `-${translateDepth}px`],
  );

  // Move a pre-painted glare layer with GPU transforms instead of repainting radial-gradient every frame
  const glareX = useTransform(mouseXSpring, [-0.5, 0.5], ["-25%", "25%"]);
  const glareY = useTransform(mouseYSpring, [-0.5, 0.5], ["-25%", "25%"]);

  const measureRect = () => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    rectRef.current = {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    };
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    measureRect();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!rectRef.current) measureRect();
    const rect = rectRef.current;
    if (!rect || !rect.width || !rect.height) return;

    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;

    x.set(Math.max(-0.5, Math.min(0.5, xPct)));
    y.set(Math.max(-0.5, Math.min(0.5, yPct)));
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    rectRef.current = null;
    x.set(0);
    y.set(0);
  };

  return (
    <div
      className={cn("perspective-distant transform-3d", className)}
      style={{ perspective: "1000px" }}
    >
      <motion.div
        ref={ref}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          translateX,
          translateY,
          transformStyle: "preserve-3d",
          boxShadow:
            "0 20px 40px -15px rgba(34, 42, 53, 0.12), 0 0 20px 0 rgba(34, 42, 53, 0.05)",
        }}
        initial={{ scale: 1, z: 0 }}
        whileHover={{
          scale: 1.04,
          z: 40,
          transition: { duration: 0.2, ease: "easeOut" },
        }}
        className="relative rounded-2xl will-change-transform"
      >
        {children}
        <div className="pointer-events-none absolute inset-0 z-50 overflow-hidden rounded-[16px]">
          <motion.div
            className="pointer-events-none absolute -inset-1/2 h-[200%] w-[200%] mix-blend-soft-light will-change-transform"
            animate={{ opacity: isHovered ? 0.55 : 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            style={{
              x: glareX,
              y: glareY,
              background:
                "radial-gradient(circle at 50% 50%, rgba(241, 246, 249, 0.9) 0%, rgba(241, 246, 249, 0.35) 28%, rgba(241, 246, 249, 0) 62%)",
            }}
          />
        </div>
      </motion.div>
    </div>
  );
};
