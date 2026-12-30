"use client";

import React, { useState } from "react";
import {
  CHANNEL_BREAKDOWN,
  KNOWLEDGE_OUTCOMES,
  MODEL_RESULTS,
  PIPELINE_STAGES,
  REPORT_META,
} from "@/data/reportData";
import { ArrowRight, CheckCircle2, Info, ShieldAlert } from "lucide-react";

interface OverviewViewProps {
  onNavigate: (tab: "overview" | "network" | "models" | "project") => void;
}

export function OverviewView({ onNavigate }: OverviewViewProps) {
  const [selectedStageId, setSelectedStageId] = useState<string>(PIPELINE_STAGES[3].id);
  const [channelMode, setChannelMode] = useState<"all" | "filtered">("all");
  const [hoveredChannel, setHoveredChannel] = useState<string | null>(null);

  const activeStage =
    PIPELINE_STAGES.find((s) => s.id === selectedStageId) ?? PIPELINE_STAGES[0];

  const displayedChannels =
    channelMode === "all"
      ? CHANNEL_BREAKDOWN
      : CHANNEL_BREAKDOWN.filter((c) => c.isMuleChannel);

  const maxChannelCount = Math.max(...CHANNEL_BREAKDOWN.map((c) => c.count));

  return (
    <div className="space-y-6">
      {/* Executive Metric Ledger */}
      <section className="rounded border border-[#E2DFD7] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DFD7] bg-[#F9F8F4] px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-[#C62828]" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#4A525D]">
              Test-Split Detection Readout · Random Forest (150 Trees, Balanced)
            </h2>
          </div>
          <span className="font-mono text-xs text-[#6E7681]">
            Source: Report Table 13 &amp; Section 8.4 · Stratified 70/30 Split
          </span>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#E2DFD7] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          <div className="p-5">
            <div className="text-xs font-medium uppercase tracking-[0.06em] text-[#6E7681]">
              Held-out Accuracy
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-semibold tracking-tight text-[#14171A] tabular-nums">
                {MODEL_RESULTS.supervised.accuracyPct.toFixed(2)}%
              </span>
              <span className="rounded border border-[#E2DFD7] bg-[#F5F4EF] px-1.5 py-0.5 font-mono text-[11px] text-[#4A525D]">
                Imbalanced
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#4A525D]">
              High overall accuracy reflects extreme minority prevalence (~
              {MODEL_RESULTS.supervised.derivedPrevalencePct}% fraud nodes in test split).
            </p>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium uppercase tracking-[0.06em] text-[#6E7681]">
              Alert Precision
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-semibold tracking-tight text-[#117A5B] tabular-nums">
                {MODEL_RESULTS.supervised.precisionPct.toFixed(2)}%
              </span>
              <span className="font-mono text-xs text-[#4A525D] tabular-nums">
                10 / 20 flagged
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#4A525D]">
              Half of all Random Forest positive alerts are confirmed true mule accounts (TP = 10, FP = 10).
            </p>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium uppercase tracking-[0.06em] text-[#6E7681]">
              True Mule Recall
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-semibold tracking-tight text-[#C62828] tabular-nums">
                {MODEL_RESULTS.supervised.recallPct.toFixed(2)}%
              </span>
              <span className="font-mono text-xs text-[#4A525D] tabular-nums">
                10 / 43 mules
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#4A525D]">
              33 subtle test mules missed (FN = 33); Section 8.5 recommends probability threshold tuning.
            </p>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium uppercase tracking-[0.06em] text-[#6E7681]">
              Sampled Corpus Profile
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-semibold tracking-tight text-[#1D4ED8] tabular-nums">
                200,000
              </span>
              <span className="font-mono text-xs text-[#4A525D] tabular-nums">
                of 6.36M rows
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#4A525D]">
              0 missing cells, 0 duplicates across 11 columns; isolated to TRANSFER &amp; CASH_OUT paths.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive 5-Stage KDD Framework (Section 5.1) */}
      <section className="rounded border border-[#E2DFD7] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DFD7] bg-[#F9F8F4] px-5 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[#14171A]">
              Fayyad KDD Methodology Adapted for Directed Payment Graphs
            </h2>
            <p className="text-xs text-[#6E7681]">
              Select any stage from Section 5.1 to inspect its inputs, transformations, and Python execution logic.
            </p>
          </div>
          <button
            onClick={() => onNavigate("models")}
            className="inline-flex items-center gap-1.5 rounded border border-[#CBC6BA] bg-white px-3 py-1.5 text-xs font-medium text-[#14171A] transition-colors hover:bg-[#F5F4EF]"
          >
            Inspect Full Code &amp; Models
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="p-5">
          {/* Step selector strip */}
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-5">
            {PIPELINE_STAGES.map((stage, idx) => {
              const isSelected = stage.id === activeStage.id;
              return (
                <button
                  key={stage.id}
                  onClick={() => setSelectedStageId(stage.id)}
                  className={`group relative flex flex-col justify-between rounded border p-3.5 text-left transition-colors ${
                    isSelected
                      ? "border-[#1D4ED8] bg-[#EFF4FF]"
                      : "border-[#E2DFD7] bg-[#FAF9F6] hover:border-[#CBC6BA] hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${
                        isSelected ? "text-[#1D4ED8]" : "text-[#6E7681]"
                      }`}
                    >
                      {stage.stepLabel}
                    </span>
                    <span className="font-mono text-[11px] text-[#9CA3AF]">
                      {idx < 4 ? "→" : "✓"}
                    </span>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-[#14171A]">
                    {stage.title}
                  </div>
                  <div className="mt-1 text-[11px] text-[#6E7681]">{stage.kddPhase}</div>
                </button>
              );
            })}
          </div>

          {/* Stage detail inspector */}
          <div className="mt-4 grid grid-cols-1 gap-4 rounded border border-[#E2DFD7] bg-[#FAF9F6] p-4 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-6">
              <div className="flex items-center gap-2">
                <span className="rounded bg-[#1D4ED8] px-2 py-0.5 font-mono text-[11px] font-medium text-white">
                  {activeStage.stepLabel}
                </span>
                <h3 className="text-sm font-semibold text-[#14171A]">
                  {activeStage.title}
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-[#4A525D]">
                {activeStage.summary}
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded border border-[#E2DFD7] bg-white p-2.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#6E7681]">
                    Input Artifact
                  </div>
                  <div className="mt-1 font-mono text-xs text-[#14171A]">
                    {activeStage.inputs}
                  </div>
                </div>
                <div className="rounded border border-[#E2DFD7] bg-white p-2.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#6E7681]">
                    Output Artifact
                  </div>
                  <div className="mt-1 font-mono text-xs text-[#117A5B]">
                    {activeStage.outputs}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#6E7681]">
                  Pipeline Implementation Snippet
                </span>
                <span className="font-mono text-[11px] text-[#6E7681]">
                  Python · NetworkX / scikit-learn
                </span>
              </div>
              <pre className="overflow-x-auto rounded border border-[#232B35] bg-[#10151C] p-3.5 font-mono text-xs leading-relaxed text-[#E5E7EB]">
                <code>{activeStage.codeRef}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Channel Filtering Funnel + Knowledge Discovered */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 7 cols: PaySim Channel Distribution */}
        <section className="rounded border border-[#E2DFD7] bg-white lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DFD7] bg-[#F9F8F4] px-5 py-3">
            <div>
              <h2 className="text-sm font-semibold text-[#14171A]">
                PaySim Channel Counts (200,000-Row Sample)
              </h2>
              <p className="text-xs text-[#6E7681]">
                Exact row counts from Section 2.3 Colab console log
              </p>
            </div>
            <div className="inline-flex rounded border border-[#CBC6BA] bg-white p-0.5">
              <button
                onClick={() => setChannelMode("all")}
                className={`rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${
                  channelMode === "all"
                    ? "bg-[#14171A] text-white"
                    : "text-[#4A525D] hover:text-[#14171A]"
                }`}
              >
                All 5 Channels
              </button>
              <button
                onClick={() => setChannelMode("filtered")}
                className={`rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${
                  channelMode === "filtered"
                    ? "bg-[#1D4ED8] text-white"
                    : "text-[#4A525D] hover:text-[#14171A]"
                }`}
              >
                Mule Paths Only
              </button>
            </div>
          </div>

          <div className="space-y-4 p-5">
            <div className="space-y-3">
              {displayedChannels.map((item) => {
                const widthPct = (item.count / maxChannelCount) * 100;
                const isHovered = hoveredChannel === item.channel;
                return (
                  <div
                    key={item.channel}
                    onMouseEnter={() => setHoveredChannel(item.channel)}
                    onMouseLeave={() => setHoveredChannel(null)}
                    className={`rounded border p-3 transition-colors ${
                      isHovered
                        ? "border-[#CBC6BA] bg-[#FAF9F6]"
                        : "border-transparent bg-transparent"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-[#14171A]">
                          {item.channel}
                        </span>
                        {item.isMuleChannel ? (
                          <span className="rounded border border-[#C7D7FE] bg-[#EFF4FF] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#1D4ED8]">
                            MULE CHANNEL
                          </span>
                        ) : (
                          <span className="rounded border border-[#E2DFD7] bg-[#F5F4EF] px-1.5 py-0.5 font-mono text-[10px] text-[#6E7681]">
                            FILTERED OUT
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 font-mono tabular-nums">
                        <span className="text-[#6E7681]">{item.sharePct.toFixed(2)}%</span>
                        <span className="w-16 text-right font-semibold text-[#14171A]">
                          {item.count.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-sm bg-[#EFEDE6]">
                      <div
                        className={`h-full transition-all duration-300 ${
                          item.isMuleChannel ? "bg-[#1D4ED8]" : "bg-[#B8C2CC]"
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#6E7681]">{item.note}</p>
                  </div>
                );
              })}
            </div>

            {/* Data reconciliation audit note */}
            <div className="flex items-start gap-2.5 rounded border border-[#E2DFD7] bg-[#F9F8F4] p-3 text-xs text-[#4A525D]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
              <div className="leading-relaxed">
                <span className="font-semibold text-[#14171A]">Console Audit Note:</span>{" "}
                In the 200,000-row sample, <code className="font-mono">CASH_OUT</code> (66,488) +{" "}
                <code className="font-mono">TRANSFER</code> (16,836) equals{" "}
                <span className="font-mono font-semibold tabular-nums">83,324</span> rows (41.66%),
                summarized in report prose as ~87,300. Because Section 7.1 filters{" "}
                <code className="font-mono">&quot;CASH-OUT&quot;</code> with a hyphen, the report&apos;s
                retained-edge bar chart (p. 7) and log10 histogram (p. 16) reflect the{" "}
                <span className="font-mono font-semibold tabular-nums">16,836</span>{" "}
                <code className="font-mono">TRANSFER</code> edges.
              </div>
            </div>
          </div>
        </section>

        {/* Right 5 cols: Decision Support & Limitations */}
        <section className="flex flex-col justify-between rounded border border-[#E2DFD7] bg-white lg:col-span-5">
          <div>
            <div className="border-b border-[#E2DFD7] bg-[#F9F8F4] px-5 py-3">
              <h2 className="text-sm font-semibold text-[#14171A]">
                Knowledge Discovered &amp; Decision Support
              </h2>
              <p className="text-xs text-[#6E7681]">
                Operational fraud workflows from Sections 8.5 &amp; 8.6
              </p>
            </div>

            <div className="divide-y divide-[#E2DFD7]">
              {KNOWLEDGE_OUTCOMES.decisionSupport.map((item, idx) => (
                <div key={item.title} className="p-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#117A5B]" />
                    <span className="font-mono text-[11px] font-semibold text-[#6E7681]">
                      0{idx + 1}
                    </span>
                    <h3 className="text-sm font-semibold text-[#14171A]">{item.title}</h3>
                  </div>
                  <p className="mt-1.5 pl-6 text-xs leading-relaxed text-[#4A525D]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#E2DFD7] bg-[#FDF6F6] p-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[#C62828]" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C62828]">
                Reported Limitations &amp; Next Scope
              </h3>
            </div>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#4A525D]">
              {KNOWLEDGE_OUTCOMES.limitations.map((lim) => (
                <li key={lim} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#C62828]" />
                  <span>{lim}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => onNavigate("network")}
                className="inline-flex items-center gap-1.5 rounded border border-[#C62828]/30 bg-white px-3 py-1.5 text-xs font-medium text-[#C62828] transition-colors hover:bg-[#FDF2F2]"
              >
                Explore Hub {REPORT_META.hubAccountId} Subgraph
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
