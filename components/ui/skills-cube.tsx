"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface SkillsCubeProps {
  intervalMs?: number;
}

export const SkillsCube: React.FC<SkillsCubeProps> = ({
  intervalMs = 2800,
}) => {
  const cubeSize = 180;
  const half = cubeSize / 2;
  const pedestalWidth = 220;
  const pedestalHeight = 72;
  const pedestalHalf = pedestalWidth / 2;

  const [step, setStep] = useState(0);
  const [dragRotation, setDragRotation] = useState<{
    x: number;
    y: number;
  } | null>(null);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    baseRotX: number;
    baseRotY: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!dragRef.current && !document.hidden) {
        setStep((prev) => prev + 1);
      }
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  const targetRotateY = 45 - step * 90;
  const rotX = dragRotation ? dragRotation.x : -30;
  const rotY = dragRotation ? dragRotation.y : targetRotateY;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      baseRotX: rotX,
      baseRotY: rotY,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 4) {
      drag.moved = true;
    }
    if (!drag.moved) return;

    const nextY = drag.baseRotY + dx * 0.55;
    const nextX = Math.max(-55, Math.min(-10, drag.baseRotX - dy * 0.35));
    setDragRotation({ x: nextX, y: nextY });
  };

  const handlePointerEnd = () => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;

    if (drag.moved && dragRotation) {
      setStep(Math.round((45 - dragRotation.y) / 90));
    }
    setDragRotation(null);
  };

  return (
    <div
      className="relative w-full h-[380px] sm:h-[420px] flex items-center justify-center select-none cursor-grab active:cursor-grabbing touch-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      {/* Subtle Isometric Diamond Grid (no outer border/clip) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "repeating-linear-gradient(30deg, rgba(57, 72, 103, 0.08) 0 1px, transparent 1px 44px), repeating-linear-gradient(-30deg, rgba(57, 72, 103, 0.08) 0 1px, transparent 1px 44px)",
          maskImage:
            "radial-gradient(circle at 50% 50%, black 30%, transparent 72%)",
          WebkitMaskImage:
            "radial-gradient(circle at 50% 50%, black 30%, transparent 72%)",
        }}
      />

      {/* 3D Isometric Stage */}
      <div
        className="relative flex items-center justify-center"
        style={{
          perspective: "1200px",
          width: "300px",
          height: "360px",
        }}
      >
        {/* Fixed Hollow Wireframe Pedestal Base */}
        <div
          aria-hidden="true"
          className="absolute pointer-events-none"
          style={{
            width: pedestalWidth,
            height: pedestalHeight,
            bottom: 42,
            transformStyle: "preserve-3d",
            transform: "rotateX(-30deg) rotateY(45deg)",
          }}
        >
          {/* Pedestal Top Face + Soft Shadow under Cube */}
          <div
            className="absolute inset-0 border border-[#394867]/45 bg-[#F1F6F9]/15"
            style={{
              width: pedestalWidth,
              height: pedestalWidth,
              transform: `rotateX(90deg) translateZ(${pedestalHalf}px)`,
            }}
          >
            <div className="absolute inset-2.5 border border-dashed border-[#394867]/35" />
            <motion.div
              animate={{ scale: [0.92, 1.06, 0.92], opacity: [0.22, 0.35, 0.22] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-6 rounded-full bg-[#212A3E]/30 blur-lg"
            />
          </div>

          {/* Pedestal Bottom Face */}
          <div
            className="absolute inset-0 border border-[#394867]/35 bg-transparent"
            style={{
              width: pedestalWidth,
              height: pedestalWidth,
              transform: `rotateX(-90deg) translateZ(${pedestalHeight - pedestalHalf}px)`,
            }}
          />

          {/* Pedestal 4 Hollow Wireframe Sides */}
          {[0, 90, 180, -90].map((angle) => (
            <div
              key={angle}
              className="absolute inset-0 border border-[#394867]/45 bg-[#F1F6F9]/10"
              style={{
                width: pedestalWidth,
                height: pedestalHeight,
                transform: `rotateY(${angle}deg) translateZ(${pedestalHalf}px)`,
              }}
            >
              <div className="absolute inset-2 border border-dashed border-[#394867]/30" />
              <span className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full border border-[#394867]/60 bg-[#F1F6F9]" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full border border-[#394867]/60 bg-[#F1F6F9]" />
              <span className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 rounded-full border border-[#394867]/60 bg-[#F1F6F9]" />
              <span className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rounded-full border border-[#394867]/60 bg-[#F1F6F9]" />
            </div>
          ))}
        </div>

        {/* Floating Hollow Cube + Centered Pulsing Ball Wrapper */}
        <motion.div
          animate={{ y: [-6, 4, -6] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="relative flex items-center justify-center"
          style={{
            width: cubeSize,
            height: cubeSize,
            marginBottom: "84px",
            transformStyle: "preserve-3d",
          }}
        >
          {/* Pulsing 3D Ball Centered Inside the Cube */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <motion.div
              animate={{
                scale: [0.88, 1.12, 0.88],
                boxShadow: [
                  "0 0 20px rgba(33,42,62,0.35), inset -8px -10px 18px rgba(15,23,42,0.65)",
                  "0 0 42px rgba(57,72,103,0.65), inset -8px -10px 18px rgba(15,23,42,0.65)",
                  "0 0 20px rgba(33,42,62,0.35), inset -8px -10px 18px rgba(15,23,42,0.65)",
                ],
              }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              className="w-12 h-12 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 30% 28%, #FFFFFF 0%, #CBD5E1 16%, #475569 48%, #212A3E 78%, #0F172A 100%)",
              }}
            />
          </div>

          <motion.div
            animate={{ rotateX: rotX, rotateY: rotY }}
            transition={
              dragRotation
                ? { duration: 0 }
                : { type: "spring", stiffness: 120, damping: 18 }
            }
            className="w-full h-full relative"
            style={{ transformStyle: "preserve-3d" }}
          >

            {/* Hollow Top Face */}
            <div
              className="absolute inset-0 border border-[#212A3E]/60 bg-[#F1F6F9]/20 flex items-center justify-center pointer-events-none"
              style={{
                width: cubeSize,
                height: cubeSize,
                transform: `rotateX(90deg) translateZ(${half}px)`,
                backgroundImage:
                  "linear-gradient(135deg, rgba(255, 255, 255, 0.35) 0%, transparent 55%), linear-gradient(to right, rgba(57, 72, 103, 0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(57, 72, 103, 0.18) 1px, transparent 1px)",
                backgroundSize: "100% 100%, 24px 24px, 24px 24px",
              }}
            >
              <div className="w-[calc(100%-16px)] h-[calc(100%-16px)] border border-dashed border-[#394867]/35" />
              <span className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full border border-[#394867]/60 bg-[#F1F6F9]" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full border border-[#394867]/60 bg-[#F1F6F9]" />
              <span className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 rounded-full border border-[#394867]/60 bg-[#F1F6F9]" />
              <span className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rounded-full border border-[#394867]/60 bg-[#F1F6F9]" />
            </div>

            {/* Hollow Bottom Face */}
            <div
              className="absolute inset-0 border border-[#394867]/40 bg-[#F1F6F9]/10 pointer-events-none"
              style={{
                width: cubeSize,
                height: cubeSize,
                transform: `rotateX(-90deg) translateZ(${half}px)`,
                backgroundImage:
                  "linear-gradient(to right, rgba(57, 72, 103, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(57, 72, 103, 0.1) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            >
              <div className="w-[calc(100%-16px)] h-[calc(100%-16px)] m-2 border border-dashed border-[#394867]/25" />
            </div>

            {/* 4 Clean Hollow Wireframe Side Faces */}
            {[0, 90, 180, 270].map((angle) => (
              <div
                key={angle}
                className="absolute inset-0 cursor-grab active:cursor-grabbing border border-[#212A3E]/60 bg-[#F1F6F9]/15 backdrop-blur-[1px] transition-colors duration-200 hover:border-[#212A3E]"
                style={{
                  width: cubeSize,
                  height: cubeSize,
                  transform: `rotateY(${angle}deg) translateZ(${half}px)`,
                  backgroundImage:
                    "linear-gradient(135deg, rgba(255, 255, 255, 0.28) 0%, transparent 55%), linear-gradient(to right, rgba(57, 72, 103, 0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(57, 72, 103, 0.18) 1px, transparent 1px)",
                  backgroundSize: "100% 100%, 24px 24px, 24px 24px",
                }}
              >
                <div className="absolute inset-2.5 border border-dashed border-[#394867]/35 pointer-events-none" />
                <span className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full border border-[#394867]/65 bg-[#F1F6F9] pointer-events-none" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full border border-[#394867]/65 bg-[#F1F6F9] pointer-events-none" />
                <span className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 rounded-full border border-[#394867]/65 bg-[#F1F6F9] pointer-events-none" />
                <span className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rounded-full border border-[#394867]/65 bg-[#F1F6F9] pointer-events-none" />
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};
