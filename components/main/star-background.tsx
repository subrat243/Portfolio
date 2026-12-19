"use client";

import { useEffect, useRef } from "react";

interface Particle3D {
  x: number;
  y: number;
  z: number;
  radius: number;
  alpha: number;
}

const PARTICLE_COUNT = 400;
const SPHERE_RADIUS = 1.2;

function createParticles(): Particle3D[] {
  const particles: Particle3D[] = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    // Uniformly distribute points inside a unit sphere
    const u = Math.random();
    const v = Math.random();
    const theta = u * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * v - 1.0);
    const r = SPHERE_RADIUS * Math.cbrt(Math.random());

    particles.push({
      x: r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.sin(phi) * Math.sin(theta),
      z: r * Math.cos(phi),
      radius: 0.8 + Math.random() * 1.1,
      alpha: 0.3 + Math.random() * 0.45,
    });
  }
  return particles;
}

export const StarBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles = createParticles();
    let width = 0;
    let height = 0;
    let animId = 0;
    let rotX = 0;
    let rotY = 0;
    let lastTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const render = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        animId = requestAnimationFrame(render);
        return;
      }
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      rotX -= delta / 10;
      rotY -= delta / 15;

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);

      ctx.clearRect(0, 0, width, height);

      const fov = Math.min(width, height) * 0.75;
      const cx = width * 0.5;
      const cy = height * 0.5;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Rotate around Y then X
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const depth = z2 + 1.5;
        if (depth <= 0.1) continue;

        const scale = fov / depth;
        const sx = cx + x1 * scale;
        const sy = cy + y2 * scale;

        if (sx < -4 || sx > width + 4 || sy < -4 || sy > height + 4) continue;

        const size = p.radius * (1.2 / depth);
        ctx.fillStyle = `rgba(33, 42, 62, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, size, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="w-full h-full block pointer-events-none"
    />
  );
};

export const StarsCanvas = () => {
  return (
    <div className="w-full h-full fixed inset-0 z-[5] pointer-events-none opacity-50">
      <StarBackground />
    </div>
  );
};
