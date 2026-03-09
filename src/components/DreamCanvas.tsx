"use client";

import { useEffect, useRef, useCallback, useMemo } from "react";
import { DreamPhase } from "@/lib/types";

interface DreamCanvasProps {
  phase: DreamPhase;
  seed: string;
}

interface Node {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  radius: number;
  opacity: number;
  pulseOffset: number;
  velocityX: number;
  velocityY: number;
  cluster: number;
  alive: boolean;
  spawnTime: number;
}

interface Connection {
  from: number;
  to: number;
  strength: number;
  targetStrength: number;
  curved: boolean;
}

const PHASE_LABELS: Record<string, string> = {
  IDLE: "",
  DESCENT: "descending",
  SHIFT: "shifting",
  FORK: "forking",
  LOOP: "looping",
  DEEP: "deep",
  DISSOLVE: "dissolving",
  COMPLETE: "",
};

const COLOR_NODE_CORE = "#C4B5FD";
const COLOR_NODE_GLOW = "#8B5CF6";
const COLOR_ACCENT = "#7C3AED";
const COLOR_CONNECTION = "139, 92, 246";

const NODE_CAP_DESKTOP = 70;
const NODE_CAP_MOBILE = 45;
const CONNECTION_CAP_DESKTOP = 120;
const CONNECTION_CAP_MOBILE = 70;
const CONNECTION_DISTANCE = 180;
const MIN_PHASE_DURATION_MS = 3000;

function isMobile(): boolean {
  return typeof window !== "undefined" && window.innerWidth < 768;
}

export default function DreamCanvas({ phase, seed }: DreamCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<Node[]>([]);
  const connectionsRef = useRef<Connection[]>([]);
  const frameRef = useRef<number>(0);
  const timeRef = useRef<number>(0);
  const phaseRef = useRef<DreamPhase>("IDLE");
  const activePhaseRef = useRef<DreamPhase>("IDLE");
  const phaseStartRef = useRef<number>(Date.now());
  const pendingPhaseRef = useRef<DreamPhase | null>(null);
  const fadeRef = useRef<number>(1);
  const sizeRef = useRef({ width: 0, height: 0 });
  const dprRef = useRef<number>(1);

  const nodeCap = useMemo(() => (isMobile() ? NODE_CAP_MOBILE : NODE_CAP_DESKTOP), []);
  const connectionCap = useMemo(() => (isMobile() ? CONNECTION_CAP_MOBILE : CONNECTION_CAP_DESKTOP), []);

  const createNode = useCallback((width: number, height: number, fromTop = false): Node => {
    const x = fromTop ? Math.random() * width : Math.random() * width;
    const y = fromTop ? -20 : Math.random() * height;
    return {
      x,
      y,
      targetX: Math.random() * width,
      targetY: Math.random() * height,
      radius: 1.5 + Math.random() * 2.5,
      opacity: 0,
      pulseOffset: Math.random() * Math.PI * 2,
      velocityX: (Math.random() - 0.5) * 0.3,
      velocityY: (Math.random() - 0.5) * 0.3,
      cluster: Math.random() > 0.5 ? 0 : 1,
      alive: true,
      spawnTime: Date.now(),
    };
  }, []);

  const getTargetNodeCount = useCallback((p: DreamPhase): number => {
    switch (p) {
      case "IDLE": return 6;
      case "DESCENT": return Math.min(40, nodeCap);
      case "SHIFT": return Math.min(50, nodeCap);
      case "FORK": return Math.min(55, nodeCap);
      case "LOOP": return Math.min(60, nodeCap);
      case "DEEP": return Math.min(nodeCap, nodeCap);
      case "DISSOLVE": return 0;
      case "COMPLETE": return 0;
      default: return 6;
    }
  }, [nodeCap]);

  const updatePhase = useCallback(() => {
    const now = Date.now();
    const elapsed = now - phaseStartRef.current;

    if (pendingPhaseRef.current && elapsed >= MIN_PHASE_DURATION_MS) {
      activePhaseRef.current = pendingPhaseRef.current;
      pendingPhaseRef.current = null;
      phaseStartRef.current = now;
    }

    if (phaseRef.current !== phase) {
      phaseRef.current = phase;
      if (elapsed < MIN_PHASE_DURATION_MS) {
        pendingPhaseRef.current = phase;
      } else {
        activePhaseRef.current = phase;
        phaseStartRef.current = now;
        pendingPhaseRef.current = null;
      }
    }
  }, [phase]);

  const updateNodes = useCallback((width: number, height: number, time: number) => {
    const nodes = nodesRef.current;
    const active = activePhaseRef.current;
    const target = getTargetNodeCount(active);
    const centerX = width / 2;
    const centerY = height / 2;

    while (nodes.length < target) {
      nodes.push(createNode(width, height, active === "DESCENT"));
    }

    for (let i = nodes.length - 1; i >= 0; i--) {
      const node = nodes[i];

      if (active === "DISSOLVE" || active === "COMPLETE") {
        node.opacity = Math.max(0, node.opacity - 0.008);
        node.velocityX += (Math.random() - 0.5) * 0.05;
        node.velocityY -= 0.02;
        if (node.opacity <= 0) {
          nodes.splice(i, 1);
          continue;
        }
      } else {
        const age = (Date.now() - node.spawnTime) / 1000;
        const targetOpacity = Math.min(1, age / 1.5);
        node.opacity += (targetOpacity - node.opacity) * 0.03;
      }

      if (i >= target && active !== "DISSOLVE" && active !== "COMPLETE") {
        node.opacity -= 0.02;
        if (node.opacity <= 0) {
          nodes.splice(i, 1);
          continue;
        }
      }

      switch (active) {
        case "DESCENT":
          node.targetY += 0.15;
          if (node.targetY > height + 20) node.targetY = -20;
          break;
        case "SHIFT": {
          const shiftAngle = time * 0.0003 + i * 0.5;
          node.targetX += Math.cos(shiftAngle) * 0.8;
          node.targetY += Math.sin(shiftAngle) * 0.4;
          break;
        }
        case "FORK": {
          const clusterCenterX = node.cluster === 0 ? width * 0.3 : width * 0.7;
          const clusterCenterY = centerY;
          node.targetX += (clusterCenterX - node.targetX) * 0.005;
          node.targetY += (clusterCenterY - node.targetY) * 0.005;
          break;
        }
        case "LOOP": {
          const angle = (i / Math.max(nodes.length, 1)) * Math.PI * 2 + time * 0.0004;
          const loopRadius = Math.min(width, height) * 0.3;
          node.targetX = centerX + Math.cos(angle) * loopRadius;
          node.targetY = centerY + Math.sin(angle) * loopRadius;
          break;
        }
        case "DEEP": {
          const pullStrength = 0.008;
          node.targetX += (centerX - node.targetX) * pullStrength;
          node.targetY += (centerY - node.targetY) * pullStrength;
          break;
        }
      }

      node.targetX = Math.max(0, Math.min(width, node.targetX));
      node.targetY = Math.max(0, Math.min(height, node.targetY));

      node.x += (node.targetX - node.x) * 0.02 + node.velocityX;
      node.y += (node.targetY - node.y) * 0.02 + node.velocityY;

      node.velocityX *= 0.98;
      node.velocityY *= 0.98;

      const drift = Math.sin(time * 0.001 + node.pulseOffset) * 0.15;
      node.x += drift;
      node.y += Math.cos(time * 0.0008 + node.pulseOffset) * 0.1;
    }
  }, [createNode, getTargetNodeCount]);

  const updateConnections = useCallback(() => {
    const nodes = nodesRef.current;
    const conns = connectionsRef.current;
    const active = activePhaseRef.current;

    if (active === "IDLE" || active === "COMPLETE") {
      for (const conn of conns) conn.targetStrength = 0;
    } else if (active === "DISSOLVE") {
      for (const conn of conns) conn.targetStrength = 0;
    } else {
      const newConns: Connection[] = [];
      const maxDist = active === "DEEP" ? CONNECTION_DISTANCE * 1.5 : CONNECTION_DISTANCE;

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          if (newConns.length >= connectionCap) break;
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDist) {
            let strength = 1 - dist / maxDist;

            if (active === "FORK" && nodes[i].cluster !== nodes[j].cluster) {
              strength *= 0.15;
            }
            if (active === "SHIFT") {
              strength *= 0.6;
            }

            const curved = active === "LOOP";
            newConns.push({ from: i, to: j, strength: 0, targetStrength: strength, curved });
          }
        }
        if (newConns.length >= connectionCap) break;
      }

      const existing = new Map<string, Connection>();
      for (const conn of conns) {
        existing.set(`${conn.from}-${conn.to}`, conn);
      }

      for (const nc of newConns) {
        const key = `${nc.from}-${nc.to}`;
        const old = existing.get(key);
        if (old) {
          old.targetStrength = nc.targetStrength;
          old.curved = nc.curved;
        } else {
          conns.push(nc);
        }
      }

      const newKeys = new Set(newConns.map((c) => `${c.from}-${c.to}`));
      for (const conn of conns) {
        if (!newKeys.has(`${conn.from}-${conn.to}`)) {
          conn.targetStrength = 0;
        }
      }
    }

    for (let i = conns.length - 1; i >= 0; i--) {
      conns[i].strength += (conns[i].targetStrength - conns[i].strength) * 0.05;
      if (conns[i].strength < 0.005 && conns[i].targetStrength === 0) {
        conns.splice(i, 1);
      }
    }
  }, [connectionCap]);

  const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => {
    const nodes = nodesRef.current;
    const conns = connectionsRef.current;
    const active = activePhaseRef.current;
    const dpr = dprRef.current;

    ctx.clearRect(0, 0, width * dpr, height * dpr);
    ctx.save();
    ctx.scale(dpr, dpr);

    if (active === "DEEP") {
      const elapsed = Date.now() - phaseStartRef.current;
      const intensity = Math.min(1, elapsed / 4000);
      const glowPulse = 0.5 + Math.sin(time * 0.002) * 0.3;
      const gradient = ctx.createRadialGradient(
        width / 2, height / 2, 0,
        width / 2, height / 2, Math.min(width, height) * 0.4
      );
      gradient.addColorStop(0, `rgba(124, 58, 237, ${0.12 * intensity * glowPulse})`);
      gradient.addColorStop(0.5, `rgba(139, 92, 246, ${0.05 * intensity * glowPulse})`);
      gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }

    for (const conn of conns) {
      if (conn.strength < 0.01) continue;
      const nodeA = nodes[conn.from];
      const nodeB = nodes[conn.to];
      if (!nodeA || !nodeB) continue;

      const alpha = conn.strength * 0.25 * Math.min(nodeA.opacity, nodeB.opacity);
      ctx.strokeStyle = `rgba(${COLOR_CONNECTION}, ${alpha})`;
      ctx.lineWidth = 0.5 + conn.strength * 0.8;
      ctx.beginPath();

      if (conn.curved) {
        const midX = (nodeA.x + nodeB.x) / 2;
        const midY = (nodeA.y + nodeB.y) / 2;
        const dx = nodeB.x - nodeA.x;
        const dy = nodeB.y - nodeA.y;
        const cpX = midX - dy * 0.2;
        const cpY = midY + dx * 0.2;
        ctx.moveTo(nodeA.x, nodeA.y);
        ctx.quadraticCurveTo(cpX, cpY, nodeB.x, nodeB.y);
      } else {
        ctx.moveTo(nodeA.x, nodeA.y);
        ctx.lineTo(nodeB.x, nodeB.y);
      }

      ctx.stroke();
    }

    for (const node of nodes) {
      if (node.opacity < 0.01) continue;

      const pulse = Math.sin(time * 0.003 + node.pulseOffset) * 0.3 + 0.7;
      const glowRadius = (node.radius + 6) * pulse;

      const gradient = ctx.createRadialGradient(
        node.x, node.y, 0,
        node.x, node.y, glowRadius
      );
      gradient.addColorStop(0, `rgba(139, 92, 246, ${0.15 * node.opacity * pulse})`);
      gradient.addColorStop(1, "rgba(139, 92, 246, 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(node.x, node.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(196, 181, 253, ${node.opacity * pulse})`;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius * (0.8 + pulse * 0.2), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      dprRef.current = dpr;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      sizeRef.current = { width: rect.width, height: rect.height };
    };

    resize();
    window.addEventListener("resize", resize);

    const seedNodes = () => {
      const { width, height } = sizeRef.current;
      nodesRef.current = [];
      connectionsRef.current = [];
      for (let i = 0; i < 6; i++) {
        nodesRef.current.push(createNode(width, height));
      }
    };
    seedNodes();

    const animate = (timestamp: number) => {
      timeRef.current = timestamp;
      const { width, height } = sizeRef.current;

      updatePhase();
      updateNodes(width, height, timestamp);
      updateConnections();

      if (activePhaseRef.current === "COMPLETE") {
        fadeRef.current = Math.max(0, fadeRef.current - 0.015);
      } else {
        fadeRef.current = Math.min(1, fadeRef.current + 0.02);
      }

      canvas.style.opacity = String(fadeRef.current);

      draw(ctx, width, height, timestamp);
      frameRef.current = requestAnimationFrame(animate);
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [createNode, updatePhase, updateNodes, updateConnections, draw]);

  const phaseLabel = PHASE_LABELS[phase] || "";

  return (
    <div className="relative w-full" style={{ height: "clamp(350px, 55vh, 700px)" }}>
      <div ref={containerRef} className="absolute inset-0">
        <canvas ref={canvasRef} className="w-full h-full transition-opacity duration-1000" />
      </div>

      {phaseLabel && (
        <div className="absolute top-6 left-0 right-0 flex justify-center pointer-events-none">
          <span
            className="font-body text-[10px] tracking-[0.25em] uppercase text-accent-soft/40 transition-opacity duration-700"
          >
            {phaseLabel}
          </span>
        </div>
      )}

      {seed && (
        <div className="absolute bottom-6 left-0 right-0 flex justify-center pointer-events-none">
          <p className="font-body text-[11px] text-muted/25 italic max-w-xs text-center leading-relaxed">
            {seed}
          </p>
        </div>
      )}
    </div>
  );
}
