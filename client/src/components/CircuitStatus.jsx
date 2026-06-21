import { useState, useEffect, useRef } from "react";
import api from "../services/api";

/**
 * Ship floating on water — server status indicator.
 * Ship sails smoothly when connected, stops when offline.
 */
export default function CircuitStatus() {
  const [status, setStatus] = useState("checking");
  const [latency, setLatency] = useState(null);
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const timeRef = useRef(0);
  const shipXRef = useRef(0);

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      const start = Date.now();
      try {
        await api.get("/health");
        if (mounted) { setStatus("live"); setLatency(Date.now() - start); }
      } catch {
        if (mounted) { setStatus("offline"); setLatency(null); }
      }
    };
    check();
    const interval = setInterval(check, 30000);
    return () => { mounted = false; clearInterval(interval); };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width, h = rect.height;
      ctx.clearRect(0, 0, w, h);
      timeRef.current += 0.02;
      const t = timeRef.current;
      const isLive = status === "live";

      // Move ship
      if (isLive || status === "checking") {
        shipXRef.current += 0.6;
        if (shipXRef.current > w + 40) shipXRef.current = -40;
      }
      const shipX = shipXRef.current;
      const waterY = h * 0.55;

      // Wave function
      const wave = (x, offset = 0) =>
        Math.sin((x * 0.02) + t * 2 + offset) * 3 +
        Math.sin((x * 0.01) + t * 1.3 + offset) * 2;

      // Draw water — multiple wave layers
      for (let layer = 0; layer < 3; layer++) {
        const yOff = layer * 5;
        const alpha = 0.06 - layer * 0.015;
        ctx.beginPath();
        ctx.moveTo(0, waterY + yOff);
        for (let x = 0; x <= w; x += 2) {
          ctx.lineTo(x, waterY + yOff + wave(x, layer * 1.5));
        }
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fillStyle = isLive
          ? `rgba(61, 217, 168, ${alpha})`
          : `rgba(239, 68, 68, ${alpha * 0.7})`;
        ctx.fill();
      }

      // Wave line
      ctx.beginPath();
      ctx.moveTo(0, waterY);
      for (let x = 0; x <= w; x += 2) {
        ctx.lineTo(x, waterY + wave(x, 0));
      }
      ctx.strokeStyle = isLive ? "rgba(61,217,168,0.25)" : "rgba(239,68,68,0.2)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Ship position (bobbing on wave)
      const bobY = waterY + wave(shipX, 0) - 10;
      const tilt = (wave(shipX + 5, 0) - wave(shipX - 5, 0)) * 0.02;

      ctx.save();
      ctx.translate(shipX, bobY);
      ctx.rotate(tilt);

      // Hull
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(-10, 5);
      ctx.lineTo(10, 5);
      ctx.lineTo(12, 0);
      ctx.closePath();
      ctx.fillStyle = isLive ? "rgba(61,217,168,0.8)" : "rgba(239,68,68,0.6)";
      ctx.fill();

      // Mast
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -14);
      ctx.strokeStyle = isLive ? "rgba(61,217,168,0.6)" : "rgba(239,68,68,0.4)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Sail
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(8 + Math.sin(t * 3) * 1.5, -7);
      ctx.lineTo(0, -2);
      ctx.closePath();
      ctx.fillStyle = isLive ? "rgba(61,217,168,0.35)" : "rgba(239,68,68,0.25)";
      ctx.fill();

      // Flag
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(4 + Math.sin(t * 4) * 1, -15);
      ctx.lineTo(0, -12);
      ctx.fillStyle = isLive ? "rgba(61,217,168,0.7)" : "rgba(239,68,68,0.5)";
      ctx.fill();

      ctx.restore();

      // Wake trail behind ship (when sailing)
      if (isLive && shipX > 0) {
        for (let i = 1; i < 6; i++) {
          const wx = shipX - i * 12;
          const wy = waterY + wave(wx, 0);
          const alpha = 0.15 - i * 0.025;
          ctx.beginPath();
          ctx.arc(wx, wy, 2 - i * 0.3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(61,217,168,${Math.max(0, alpha)})`;
          ctx.fill();
        }
      }

      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      window.removeEventListener("resize", resize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [status]);

  const statusLabel = status === "live" ? "Server Connected" : status === "offline" ? "Server Offline" : "Connecting...";
  const statusColor = status === "live" ? "text-success" : status === "offline" ? "text-danger" : "text-txt-muted";

  return (
    <div className="relative w-full flex items-center" style={{ height: "40px" }}>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ pointerEvents: "none" }} />
      <div className="absolute right-4 flex items-center gap-2 z-10">
        <div className="w-1.5 h-1.5 rounded-full" style={{
          background: status === "live" ? "var(--color-success)" : status === "offline" ? "var(--color-danger)" : "var(--color-txt-muted)",
          boxShadow: status === "live" ? "0 0 6px rgba(61,217,168,0.5)" : "none",
        }} />
        <span className={`text-[10px] font-medium ${statusColor}`}>{statusLabel}</span>
        {latency !== null && <span className="text-[9px] text-txt-muted font-mono">({latency}ms)</span>}
      </div>
    </div>
  );
}
