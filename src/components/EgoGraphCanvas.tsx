"use client";

import React, { useMemo, useRef, useState } from "react";
import { EGO_EDGES, EGO_NODES, EgoNode } from "@/data/reportData";
import { RotateCcw, Search, ZoomIn, ZoomOut } from "lucide-react";

type LayoutMode = "spring" | "radial";

interface Point {
  x: number;
  y: number;
}

export function EgoGraphCanvas() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("spring");
  const [selectedId, setSelectedId] = useState<string>("C1590550415");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [zoom, setZoom] = useState<number>(1);
  const [customOffsets, setCustomOffsets] = useState<Record<string, Point>>({});
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const width = 760;
  const height = 470;

  const basePositions = useMemo(() => {
    const map: Record<string, Point> = {};
    const feeders = EGO_NODES.filter((n) => n.role === "feeder");
    EGO_NODES.forEach((node) => {
      if (layoutMode === "spring") {
        map[node.id] = {
          x: (node.springX / 100) * (width - 130) + 65,
          y: (node.springY / 100) * (height - 80) + 40,
        };
      } else {
        if (node.role === "hub") {
          map[node.id] = { x: width / 2, y: height / 2 };
        } else {
          const idx = feeders.findIndex((f) => f.id === node.id);
          const angle = (idx / feeders.length) * Math.PI * 2 - Math.PI / 2;
          const rx = 250;
          const ry = 175;
          map[node.id] = {
            x: width / 2 + Math.cos(angle) * rx,
            y: height / 2 + Math.sin(angle) * ry,
          };
        }
      }
    });
    return map;
  }, [layoutMode]);

  const getPosition = (id: string): Point => {
    return customOffsets[id] ?? basePositions[id];
  };

  const handlePointerDown = (id: string, e: React.PointerEvent<SVGGElement>) => {
    e.stopPropagation();
    setSelectedId(id);
    setDraggingId(id);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = width / rect.width;
    const scaleY = height / rect.height;
    const rawX = (e.clientX - rect.left) * scaleX;
    const rawY = (e.clientY - rect.top) * scaleY;
    // Account for zoom centered at (width/2, height/2)
    const cx = width / 2;
    const cy = height / 2;
    const x = Math.max(48, Math.min(width - 48, cx + (rawX - cx) / zoom));
    const y = Math.max(36, Math.min(height - 36, cy + (rawY - cy) / zoom));
    setCustomOffsets((prev) => ({ ...prev, [draggingId]: { x, y } }));
  };

  const handlePointerUp = () => {
    setDraggingId(null);
  };

  const resetCanvas = () => {
    setCustomOffsets({});
    setZoom(1);
  };

  const selectedNode: EgoNode =
    EGO_NODES.find((n) => n.id === selectedId) ?? EGO_NODES[0];

  const matchingIds = useMemo(() => {
    const q = searchQuery.trim().toUpperCase();
    if (!q) return new Set(EGO_NODES.map((n) => n.id));
    return new Set(EGO_NODES.filter((n) => n.id.includes(q)).map((n) => n.id));
  }, [searchQuery]);

  return (
    <section className="rounded border border-[#E2DFD7] bg-white">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DFD7] bg-[#F9F8F4] px-5 py-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-[#C62828]" />
            <h2 className="text-sm font-semibold text-[#14171A]">
              Flagged Ego-Subgraph Inspector · Collector Hub C1590550415
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#6E7681]">
            13 nodes (1 central collector + 12 incoming feeders) reproduced from Report Section 8.4 (Page 18). Click or drag any node.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E7681]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter account ID..."
              aria-label="Filter account ID"
              className="w-40 rounded border border-[#CBC6BA] bg-white py-1 pl-8 pr-2.5 font-mono text-xs text-[#14171A] placeholder:text-[#9CA3AF] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div className="inline-flex rounded border border-[#CBC6BA] bg-white p-0.5">
            <button
              onClick={() => {
                setLayoutMode("spring");
                setCustomOffsets({});
              }}
              className={`rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${
                layoutMode === "spring"
                  ? "bg-[#14171A] text-white"
                  : "text-[#4A525D] hover:text-[#14171A]"
              }`}
            >
              Spring (Report p.18)
            </button>
            <button
              onClick={() => {
                setLayoutMode("radial");
                setCustomOffsets({});
              }}
              className={`rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${
                layoutMode === "radial"
                  ? "bg-[#14171A] text-white"
                  : "text-[#4A525D] hover:text-[#14171A]"
              }`}
            >
              Fan-In Ring
            </button>
          </div>

          <div className="inline-flex items-center rounded border border-[#CBC6BA] bg-white">
            <button
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
              title="Zoom out"
              className="px-2 py-1 text-[#4A525D] hover:bg-[#F5F4EF] hover:text-[#14171A]"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="border-x border-[#E2DFD7] px-2 font-mono text-[11px] text-[#4A525D] tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(1.45, +(z + 0.15).toFixed(2)))}
              title="Zoom in"
              className="px-2 py-1 text-[#4A525D] hover:bg-[#F5F4EF] hover:text-[#14171A]"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={resetCanvas}
              title="Reset layout"
              className="border-l border-[#E2DFD7] px-2 py-1 text-[#4A525D] hover:bg-[#F5F4EF] hover:text-[#14171A]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Canvas + Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left 8 cols: Dark Vector Graph Canvas */}
        <div className="relative bg-[#10151C] lg:col-span-8">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${width} ${height}`}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="h-[420px] w-full select-none touch-none sm:h-[470px]"
          >
            <defs>
              <pattern
                id="forensic-grid"
                width="24"
                height="24"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 24 0 L 0 0 0 24"
                  fill="none"
                  stroke="#1C2430"
                  strokeWidth="1"
                />
              </pattern>
              <marker
                id="arrow-red"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerUnits="userSpaceOnUse"
                markerWidth="9"
                markerHeight="9"
                orient="auto"
              >
                <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#EF4444" />
              </marker>
              <marker
                id="arrow-amber"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerUnits="userSpaceOnUse"
                markerWidth="10"
                markerHeight="10"
                orient="auto"
              >
                <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#FBBF24" />
              </marker>
              <marker
                id="arrow-dim"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerUnits="userSpaceOnUse"
                markerWidth="8"
                markerHeight="8"
                orient="auto"
              >
                <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#475569" />
              </marker>
            </defs>

            <rect width={width} height={height} fill="url(#forensic-grid)" />

            <g
              transform={`translate(${width / 2}, ${height / 2}) scale(${zoom}) translate(${-width / 2}, ${-height / 2})`}
            >
              {/* Directed Edges */}
              {EGO_EDGES.map((edge) => {
                const p1 = getPosition(edge.source);
                const p2 = getPosition(edge.target);
                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const dist = Math.hypot(dx, dy) || 1;
                const ux = dx / dist;
                const uy = dy / dist;
                const startX = p1.x + ux * 13;
                const startY = p1.y + uy * 13;
                const endX = p2.x - ux * 20;
                const endY = p2.y - uy * 20;
                const isSelected =
                  selectedId === edge.source || selectedId === edge.target;
                const isDimmed =
                  searchQuery.trim().length > 0 &&
                  !matchingIds.has(edge.source) &&
                  !matchingIds.has(edge.target);
                const isHighlightedFeeder = selectedId === edge.source;

                return (
                  <line
                    key={edge.id}
                    x1={startX}
                    y1={startY}
                    x2={endX}
                    y2={endY}
                    stroke={
                      isDimmed
                        ? "#334155"
                        : isHighlightedFeeder
                          ? "#FBBF24"
                          : "#EF4444"
                    }
                    strokeWidth={isHighlightedFeeder ? 2.4 : isSelected ? 1.6 : 1.3}
                    strokeOpacity={isDimmed ? 0.35 : isHighlightedFeeder ? 1 : 0.85}
                    markerEnd={
                      isDimmed
                        ? "url(#arrow-dim)"
                        : isHighlightedFeeder
                          ? "url(#arrow-amber)"
                          : "url(#arrow-red)"
                    }
                  />
                );
              })}

              {/* Nodes */}
              {EGO_NODES.map((node) => {
                const pos = getPosition(node.id);
                const isHub = node.role === "hub";
                const isSelected = selectedId === node.id;
                const matches = matchingIds.has(node.id);
                const radius = isHub ? 17 : 12;

                return (
                  <g
                    key={node.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onPointerDown={(e) => handlePointerDown(node.id, e)}
                    className="cursor-grab active:cursor-grabbing"
                    opacity={matches ? 1 : 0.25}
                  >
                    {isSelected && (
                      <circle
                        r={radius + 6}
                        fill="none"
                        stroke="#FBBF24"
                        strokeWidth={1.75}
                        strokeDasharray="3 2"
                      />
                    )}
                    <circle
                      r={radius}
                      fill={isHub ? "#DC2626" : "#F59E0B"}
                      stroke={isHub ? "#FCA5A5" : "#FEF3C7"}
                      strokeWidth={isSelected ? 2.2 : 1.4}
                    />
                    <text
                      y={isHub ? radius + 14 : -radius - 6}
                      textAnchor="middle"
                      className="font-mono text-[10px] font-medium"
                      fill={isSelected ? "#FEF08A" : "#E2E8F0"}
                      style={{
                        paintOrder: "stroke",
                        stroke: "#10151C",
                        strokeWidth: "3.5px",
                      }}
                    >
                      {node.id}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Bottom-left Canvas Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1F2733] bg-[#0D1117] px-4 py-2 text-[11px] text-[#9CA3AF]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#DC2626] ring-1 ring-[#FCA5A5]" />
                Central Collector Hub (C1590550415)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#F59E0B] ring-1 ring-[#FEF3C7]" />
                Feeder Account (12 Nodes)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-4 bg-[#EF4444]" />
                Directed Transfer Edge (Feeder → Hub)
              </span>
            </div>
            <span className="font-mono text-[10px] text-[#6E7681]">
              nx.DiGraph · seed=42
            </span>
          </div>
        </div>

        {/* Right 4 cols: Node Forensics Inspector */}
        <div className="flex flex-col justify-between border-t border-[#E2DFD7] bg-[#FAF9F6] p-5 lg:col-span-4 lg:border-l lg:border-t-0">
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#6E7681]">
                  Selected Account Node
                </span>
                <span
                  className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                    selectedNode.role === "hub"
                      ? "border border-[#F6CACA] bg-[#FDF2F2] text-[#C62828]"
                      : "border border-[#F6DFB6] bg-[#FEF7EC] text-[#B45309]"
                  }`}
                >
                  {selectedNode.role === "hub" ? "Collector Hub" : "Feeder Node"}
                </span>
              </div>
              <div className="mt-1 font-mono text-lg font-semibold text-[#14171A]">
                {selectedNode.id}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4A525D]">
                {selectedNode.note}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded border border-[#E2DFD7] bg-white p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#6E7681]">
                  Subgraph In-Degree
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-[#14171A] tabular-nums">
                  {selectedNode.inDegreeSubgraph}
                </div>
              </div>
              <div className="rounded border border-[#E2DFD7] bg-white p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#6E7681]">
                  Subgraph Out-Degree
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-[#14171A] tabular-nums">
                  {selectedNode.outDegreeSubgraph}
                </div>
              </div>
            </div>

            <div className="rounded border border-[#E2DFD7] bg-white p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#6E7681]">
                Motif Classification
              </div>
              <div className="mt-1 text-xs font-medium text-[#14171A]">
                {selectedNode.role === "hub"
                  ? "Multi-edge Fan-In Concentrator (12 distinct predecessors)"
                  : `${selectedNode.id} → C1590550415 (1-hop funnel leg)`}
              </div>
            </div>

            <div>
              <div className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-[#6E7681]">
                All Subgraph Accounts (Click to Inspect)
              </div>
              <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded border border-[#E2DFD7] bg-white p-2.5">
                {EGO_NODES.map((n) => {
                  const active = n.id === selectedId;
                  return (
                    <button
                      key={n.id}
                      onClick={() => setSelectedId(n.id)}
                      className={`rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                        active
                          ? "border-[#14171A] bg-[#14171A] text-white"
                          : n.role === "hub"
                            ? "border-[#F6CACA] bg-[#FDF2F2] text-[#C62828] hover:bg-[#FCE8E8]"
                            : "border-[#E2DFD7] bg-[#FAF9F6] text-[#4A525D] hover:border-[#CBC6BA]"
                      }`}
                    >
                      {n.id}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 rounded border border-[#E2DFD7] bg-white p-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#6E7681]">
              NetworkX Extraction Rule (Sec. 7.2)
            </div>
            <pre className="mt-1.5 overflow-x-auto font-mono text-[11px] leading-snug text-[#14171A]">
              {`sub_nodes = list(G.predecessors("${selectedNode.role === "hub" ? selectedNode.id : "C1590550415"}")) + list(G.successors(...)) + [hub]`}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
