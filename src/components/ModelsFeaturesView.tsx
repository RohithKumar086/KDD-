"use client";

import React, { useMemo, useState } from "react";
import {
  CODE_SNIPPETS,
  ENGINEERED_FEATURES,
  MODEL_RESULTS,
} from "@/data/reportData";
import { Check, Copy, SlidersHorizontal } from "lucide-react";

type FeatureFilter = "All" | "Degree" | "Volume & Frequency" | "Balance & Timing" | "Edge Delta";

export function ModelsFeaturesView() {
  const [featureFilter, setFeatureFilter] = useState<FeatureFilter>("All");
  const [activeCodeTab, setActiveCodeTab] = useState<string>(CODE_SNIPPETS[1].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [threshold, setThreshold] = useState<number>(0.5);

  const filteredFeatures = useMemo(() => {
    if (featureFilter === "All") return ENGINEERED_FEATURES;
    return ENGINEERED_FEATURES.filter((f) => f.group === featureFilter);
  }, [featureFilter]);

  const activeSnippet =
    CODE_SNIPPETS.find((s) => s.id === activeCodeTab) ?? CODE_SNIPPETS[0];

  // Illustrative post-report sensitivity curve anchored exactly at threshold = 0.50 -> TP=10, FP=10, FN=33
  const simulatedThreshold = useMemo(() => {
    if (Math.abs(threshold - 0.5) < 0.01) {
      return {
        tp: 10,
        fp: 10,
        fn: 33,
        flagged: 20,
        precision: 50.0,
        recall: 23.26,
        isBaseline: true,
      };
    }
    const delta = 0.5 - threshold; // positive when threshold lowered (< 0.50)
    const tp = Math.max(2, Math.min(41, Math.round(10 + delta * 52)));
    const fp = Math.max(1, Math.round(10 * Math.exp(delta * 4.6)));
    const fn = 43 - tp;
    const flagged = tp + fp;
    const precision = +((tp / flagged) * 100).toFixed(2);
    const recall = +((tp / 43) * 100).toFixed(2);
    return { tp, fp, fn, flagged, precision, recall, isBaseline: false };
  }, [threshold]);

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <div className="space-y-6">
      {/* Unsupervised vs Supervised Model Architecture Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded border border-[#E2DFD7] bg-white lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#E2DFD7] bg-[#F9F8F4] px-5 py-3">
            <h2 className="text-sm font-semibold text-[#14171A]">
              Baseline vs. Supervised Pipeline
            </h2>
            <span className="font-mono text-[11px] text-[#6E7681]">Section 5.2 &amp; 7.2</span>
          </div>

          <div className="divide-y divide-[#E2DFD7]">
            <div className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#B45309]">
                  Stage 5a · Unsupervised Outlier Baseline
                </span>
                <span className="rounded border border-[#F6DFB6] bg-[#FEF7EC] px-2 py-0.5 font-mono text-[10px] font-medium text-[#B45309]">
                  Label-Free
                </span>
              </div>
              <h3 className="mt-1.5 text-base font-semibold text-[#14171A]">
                {MODEL_RESULTS.unsupervised.algorithm}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4A525D]">
                {MODEL_RESULTS.unsupervised.role}
              </p>
              <div className="mt-3 rounded border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-2 font-mono text-[11px] text-[#14171A]">
                {MODEL_RESULTS.unsupervised.params} → {MODEL_RESULTS.unsupervised.signal}
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  Stage 5b · Supervised Mule Classifier
                </span>
                <span className="rounded border border-[#C7D7FE] bg-[#EFF4FF] px-2 py-0.5 font-mono text-[10px] font-medium text-[#1D4ED8]">
                  Class-Weighted
                </span>
              </div>
              <h3 className="mt-1.5 text-base font-semibold text-[#14171A]">
                {MODEL_RESULTS.supervised.algorithm}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4A525D]">
                Trained on {MODEL_RESULTS.supervised.split} using balanced tree weights so minority mule accounts are not overwhelmed by benign accounts.
              </p>
              <div className="mt-3 rounded border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-2 font-mono text-[11px] text-[#14171A]">
                {MODEL_RESULTS.supervised.params}
              </div>
            </div>
          </div>
        </section>

        {/* Right 7 cols: Confusion Matrix & Threshold Explorer */}
        <section className="rounded border border-[#E2DFD7] bg-white lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DFD7] bg-[#F9F8F4] px-5 py-3">
            <div>
              <h2 className="text-sm font-semibold text-[#14171A]">
                Held-Out Test Evaluation &amp; Class-Imbalance Tradeoff
              </h2>
              <p className="text-xs text-[#6E7681]">
                Reported test outcomes (Table 13) + illustrative threshold sensitivity (Section 8.5)
              </p>
            </div>
            <span className="rounded border border-[#E2DFD7] bg-white px-2 py-0.5 font-mono text-[11px] text-[#4A525D] tabular-nums">
              F1 Score: {MODEL_RESULTS.supervised.f1Pct}%
            </span>
          </div>

          <div className="space-y-5 p-5">
            {/* 2x2 Confusion Matrix */}
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#14171A]">
                  Random Forest Test-Split Confusion Matrix
                </span>
                <span className="font-mono text-[11px] text-[#6E7681]">
                  43 actual test mules · 20 flagged accounts
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="flex items-end justify-end pb-1 pr-2 font-mono text-[10px] uppercase text-[#6E7681]">
                  Actual \ Pred
                </div>
                <div className="rounded-t border border-[#E2DFD7] bg-[#F9F8F4] py-1.5 text-center font-mono text-[11px] font-semibold text-[#14171A]">
                  Pred: Normal (0)
                </div>
                <div className="rounded-t border border-[#E2DFD7] bg-[#F9F8F4] py-1.5 text-center font-mono text-[11px] font-semibold text-[#14171A]">
                  Pred: Mule (1)
                </div>

                <div className="flex items-center justify-end rounded-l border border-[#E2DFD7] bg-[#F9F8F4] px-3 font-mono text-[11px] font-semibold text-[#14171A]">
                  Actual: Normal (0)
                </div>
                <div className="rounded border border-[#E2DFD7] bg-[#FAF9F6] p-3">
                  <div className="font-mono text-lg font-semibold text-[#14171A] tabular-nums">
                    ~{MODEL_RESULTS.supervised.derivedTn.toLocaleString()}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#6E7681]">
                    TN (inferred from 99.43% acc)
                  </div>
                </div>
                <div className="rounded border border-[#F6DFB6] bg-[#FEF7EC] p-3">
                  <div className="font-mono text-lg font-semibold text-[#B45309] tabular-nums">
                    {MODEL_RESULTS.supervised.fp}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#B45309]">
                    FP (false alerts)
                  </div>
                </div>

                <div className="flex items-center justify-end rounded-l border border-[#E2DFD7] bg-[#F9F8F4] px-3 font-mono text-[11px] font-semibold text-[#14171A]">
                  Actual: Mule (1)
                </div>
                <div className="rounded border border-[#F6CACA] bg-[#FDF2F2] p-3">
                  <div className="font-mono text-lg font-semibold text-[#C62828] tabular-nums">
                    {MODEL_RESULTS.supervised.fn}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#C62828]">
                    FN (missed mules)
                  </div>
                </div>
                <div className="rounded border border-[#BCE3D5] bg-[#ECF8F3] p-3">
                  <div className="font-mono text-lg font-semibold text-[#117A5B] tabular-nums">
                    {MODEL_RESULTS.supervised.tp}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#117A5B]">
                    TP (caught mules)
                  </div>
                </div>
              </div>
            </div>

            {/* Threshold Tuning Explorer */}
            <div className="rounded border border-[#E2DFD7] bg-[#FAF9F6] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-[#1D4ED8]" />
                  <span className="text-xs font-semibold text-[#14171A]">
                    Threshold Tuning Tradeoff Simulator
                  </span>
                </div>
                <span className="rounded border border-[#CBC6BA] bg-white px-2 py-0.5 font-mono text-[10px] text-[#4A525D]">
                  {simulatedThreshold.isBaseline
                    ? "Report Baseline (τ = 0.50)"
                    : "Illustrative Sensitivity Projection"}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-4">
                <label className="font-mono text-xs text-[#4A525D] whitespace-nowrap">
                  Cutoff τ ={" "}
                  <span className="font-semibold text-[#14171A] tabular-nums">
                    {threshold.toFixed(2)}
                  </span>
                </label>
                <input
                  type="range"
                  min={0.2}
                  max={0.75}
                  step={0.05}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  aria-label="Probability threshold cutoff"
                  className="h-1.5 w-full cursor-pointer accent-[#1D4ED8]"
                />
                <button
                  onClick={() => setThreshold(0.5)}
                  className="rounded border border-[#CBC6BA] bg-white px-2 py-0.5 font-mono text-[11px] text-[#4A525D] hover:bg-[#F5F4EF]"
                >
                  0.50
                </button>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2.5">
                <div className="rounded border border-[#E2DFD7] bg-white p-2.5">
                  <div className="font-mono text-[10px] uppercase text-[#6E7681]">
                    Precision
                  </div>
                  <div className="mt-0.5 font-mono text-base font-semibold text-[#117A5B] tabular-nums">
                    {simulatedThreshold.precision.toFixed(2)}%
                  </div>
                </div>
                <div className="rounded border border-[#E2DFD7] bg-white p-2.5">
                  <div className="font-mono text-[10px] uppercase text-[#6E7681]">
                    Recall (of 43)
                  </div>
                  <div className="mt-0.5 font-mono text-base font-semibold text-[#C62828] tabular-nums">
                    {simulatedThreshold.recall.toFixed(2)}%
                  </div>
                </div>
                <div className="rounded border border-[#E2DFD7] bg-white p-2.5">
                  <div className="font-mono text-[10px] uppercase text-[#6E7681]">
                    Analyst Queue
                  </div>
                  <div className="mt-0.5 font-mono text-base font-semibold text-[#14171A] tabular-nums">
                    {simulatedThreshold.flagged} alerts
                  </div>
                </div>
              </div>
              <p className="mt-2 text-[11px] text-[#6E7681]">
                At τ = 0.50, exact report metrics hold (10 TP / 20 flagged = 50.00% precision, 10 / 43 = 23.26% recall). Lowering τ illustrates Section 8.5&apos;s recall-vs-workload tradeoff.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Engineered Feature Dictionary */}
      <section className="rounded border border-[#E2DFD7] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DFD7] bg-[#F9F8F4] px-5 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[#14171A]">
              Engineered Node &amp; Edge Feature Specification (13 Attributes)
            </h2>
            <p className="text-xs text-[#6E7681]">
              Exact graph topology, volume aggregations, balance deltas, and temporal span from Sections 5.2 &amp; 7.1
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {(
              [
                "All",
                "Degree",
                "Volume & Frequency",
                "Balance & Timing",
                "Edge Delta",
              ] as FeatureFilter[]
            ).map((group) => (
              <button
                key={group}
                onClick={() => setFeatureFilter(group)}
                className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                  featureFilter === group
                    ? "border-[#14171A] bg-[#14171A] text-white"
                    : "border-[#CBC6BA] bg-white text-[#4A525D] hover:bg-[#F5F4EF]"
                }`}
              >
                {group}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E2DFD7] bg-[#FAF9F6] font-mono text-[11px] uppercase text-[#6E7681]">
              <tr>
                <th className="px-5 py-2.5">Feature Name</th>
                <th className="px-4 py-2.5">Category</th>
                <th className="px-4 py-2.5">Level</th>
                <th className="px-4 py-2.5">Exact Formula</th>
                <th className="px-5 py-2.5">Fraud Detection Rationale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DFD7]">
              {filteredFeatures.map((feat) => (
                <tr key={feat.name} className="hover:bg-[#FAF9F6]">
                  <td className="px-5 py-2.5 font-mono font-semibold text-[#1D4ED8]">
                    {feat.name}
                  </td>
                  <td className="px-4 py-2.5 text-[#4A525D]">{feat.group}</td>
                  <td className="px-4 py-2.5">
                    <span className="rounded border border-[#E2DFD7] bg-[#F5F4EF] px-1.5 py-0.5 font-mono text-[10px] text-[#4A525D]">
                      {feat.target}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-[#14171A]">
                    {feat.formula}
                  </td>
                  <td className="px-5 py-2.5 text-[#4A525D]">{feat.rationale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 7 Code Reference */}
      <section className="rounded border border-[#E2DFD7] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DFD7] bg-[#F9F8F4] px-5 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[#14171A]">
              Report Section 7 · Reproducible Python Pipeline
            </h2>
            <p className="text-xs text-[#6E7681]">
              Exact Colab / scikit-learn / NetworkX cells documented in Pages 14–16
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CODE_SNIPPETS.map((snip) => (
              <button
                key={snip.id}
                onClick={() => setActiveCodeTab(snip.id)}
                className={`rounded border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  activeCodeTab === snip.id
                    ? "border-[#1D4ED8] bg-[#EFF4FF] font-semibold text-[#1D4ED8]"
                    : "border-[#CBC6BA] bg-white text-[#4A525D] hover:bg-[#F5F4EF]"
                }`}
              >
                {snip.id}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-[#14171A]">
                {activeSnippet.title}
              </div>
              <div className="font-mono text-[11px] text-[#6E7681]">
                {activeSnippet.section}
              </div>
            </div>
            <button
              onClick={() => handleCopy(activeSnippet.id, activeSnippet.code)}
              className="inline-flex items-center gap-1.5 rounded border border-[#CBC6BA] bg-white px-2.5 py-1 text-xs font-medium text-[#14171A] hover:bg-[#F5F4EF]"
            >
              {copiedId === activeSnippet.id ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#117A5B]" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Python
                </>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto rounded border border-[#232B35] bg-[#10151C] p-4 font-mono text-xs leading-relaxed text-[#E5E7EB]">
            <code>{activeSnippet.code}</code>
          </pre>
        </div>
      </section>
    </div>
  );
}
