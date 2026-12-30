"use client";

import React, { useMemo, useState } from "react";
import {
  BALANCE_DRAIN_BINS,
  DEGREE_DISTRIBUTION,
  LOG10_AMOUNT_BINS,
  TOY_TRANSACTIONS,
  ToyTransaction,
} from "@/data/reportData";
import { EgoGraphCanvas } from "@/components/EgoGraphCanvas";
import { Plus, RotateCcw } from "lucide-react";

type DistributionTab = "degree" | "amount" | "drain";

export function NetworkLabView() {
  const [distTab, setDistTab] = useState<DistributionTab>("degree");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Worked Toy Example Simulator (Tables 10 & 11, Pages 12–13)
  const [toyTxns, setToyTxns] = useState<ToyTransaction[]>(TOY_TRANSACTIONS);
  const [disabledIds, setDisabledIds] = useState<Set<string>>(new Set());
  const [newSender, setNewSender] = useState("E");
  const [newReceiver, setNewReceiver] = useState("H");
  const [newAmount, setNewAmount] = useState("240");
  const [newFraud, setNewFraud] = useState<0 | 1>(1);

  const activeToyTxns = useMemo(
    () => toyTxns.filter((t) => !disabledIds.has(t.id)),
    [toyTxns, disabledIds]
  );

  const toyNodeMetrics = useMemo(() => {
    const map: Record<
      string,
      {
        node: string;
        inDegree: number;
        outDegree: number;
        inSum: number;
        outSum: number;
        balDiffOrig: number;
        fraudTouch: boolean;
      }
    > = {};

    const ensure = (id: string) => {
      if (!map[id]) {
        map[id] = {
          node: id,
          inDegree: 0,
          outDegree: 0,
          inSum: 0,
          outSum: 0,
          balDiffOrig: 0,
          fraudTouch: false,
        };
      }
      return map[id];
    };

    const inEdgesSeen = new Set<string>();
    const outEdgesSeen = new Set<string>();

    activeToyTxns.forEach((tx) => {
      const s = ensure(tx.sender);
      const r = ensure(tx.receiver);
      const edgeKey = `${tx.sender}->${tx.receiver}`;
      if (!outEdgesSeen.has(edgeKey)) {
        s.outDegree += 1;
        outEdgesSeen.add(edgeKey);
      }
      if (!inEdgesSeen.has(edgeKey)) {
        r.inDegree += 1;
        inEdgesSeen.add(edgeKey);
      }
      s.outSum += tx.amount;
      s.balDiffOrig += tx.balDiffOrig;
      r.inSum += tx.amount;
      if (tx.isFraud === 1) {
        s.fraudTouch = true;
        r.fraudTouch = true;
      }
    });

    return Object.values(map)
      .map((n) => {
        let role = "Normal participant";
        if (n.inDegree >= 3) {
          role = "Central fan-in collector hub";
        } else if (n.inDegree >= 1 && n.outDegree >= 1) {
          role = "Pass-through intermediary";
        } else if (n.outDegree >= 2) {
          role = "Fan-out distributor";
        } else if (n.outSum > 0 && n.outSum === n.balDiffOrig && n.fraudTouch) {
          role = "Full-balance drain / feeder";
        } else if (n.outDegree > 0) {
          role = "Feeder account";
        } else if (n.inDegree > 0) {
          role = "Destination / cash-out sink";
        }
        return { ...n, role };
      })
      .sort((a, b) => b.inDegree + b.outDegree - (a.inDegree + a.outDegree));
  }, [activeToyTxns]);

  const toggleToyTxn = (id: string) => {
    setDisabledIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addToyTxn = (e: React.FormEvent) => {
    e.preventDefault();
    const s = newSender.trim().toUpperCase();
    const r = newReceiver.trim().toUpperCase();
    const amt = Number(newAmount);
    if (!s || !r || !Number.isFinite(amt) || amt <= 0) return;
    const id = `T${toyTxns.length + 1}`;
    setToyTxns((prev) => [
      ...prev,
      {
        id,
        sender: s,
        receiver: r,
        amount: amt,
        balDiffOrig: amt,
        isFraud: newFraud,
        note: "Interactive scenario transfer",
      },
    ]);
  };

  const resetToy = () => {
    setToyTxns(TOY_TRANSACTIONS);
    setDisabledIds(new Set());
  };

  const activeBars = useMemo(() => {
    if (distTab === "degree") {
      return DEGREE_DISTRIBUTION.map((d) => ({
        label: `Deg ${d.degree}`,
        shortLabel: d.degree,
        value: d.accounts,
        detail: d.note,
      }));
    }
    if (distTab === "amount") {
      return LOG10_AMOUNT_BINS.map((b) => ({
        label: `log10 ${b.label}`,
        shortLabel: b.rangeStart.toFixed(1),
        value: b.count,
        detail: `TRANSFER transactions with log10(Amount + 1) in ${b.label}`,
      }));
    }
    return BALANCE_DRAIN_BINS.map((b) => ({
      label: `log10 ${b.label}`,
      shortLabel: b.rangeStart.toFixed(1),
      value: b.count,
      detail: `Accounts with log10(out_bal_diff + 1) in ${b.label}`,
    }));
  }, [distTab]);

  const maxDistVal = Math.max(...activeBars.map((b) => b.value), 1);

  return (
    <div className="space-y-6">
      {/* Interactive Ego-Subgraph Canvas */}
      <EgoGraphCanvas />

      {/* Digitized Report Distributions (Section 8.2 & 8.3) */}
      <section className="rounded border border-[#E2DFD7] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DFD7] bg-[#F9F8F4] px-5 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[#14171A]">
              Topological &amp; Balance-Depletion Distributions
            </h2>
            <p className="text-xs text-[#6E7681]">
              Digitized from Report Section 8.2–8.3 Matplotlib figures (Pages 16–17). Hover bars for exact bin readouts.
            </p>
          </div>
          <div className="inline-flex flex-wrap rounded border border-[#CBC6BA] bg-white p-0.5">
            <button
              onClick={() => {
                setDistTab("degree");
                setHoveredIdx(null);
              }}
              className={`rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${
                distTab === "degree"
                  ? "bg-[#1D4ED8] text-white"
                  : "text-[#4A525D] hover:text-[#14171A]"
              }`}
            >
              Total Degree (10+)
            </button>
            <button
              onClick={() => {
                setDistTab("amount");
                setHoveredIdx(null);
              }}
              className={`rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${
                distTab === "amount"
                  ? "bg-[#D97706] text-white"
                  : "text-[#4A525D] hover:text-[#14171A]"
              }`}
            >
              Log10 Amount
            </button>
            <button
              onClick={() => {
                setDistTab("drain");
                setHoveredIdx(null);
              }}
              className={`rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${
                distTab === "drain"
                  ? "bg-[#117A5B] text-white"
                  : "text-[#4A525D] hover:text-[#14171A]"
              }`}
            >
              Sender Drain (log10)
            </button>
          </div>
        </div>

        <div className="p-5">
          {/* Interactive Bar Chart SVG / Flex chart */}
          <div className="rounded border border-[#E2DFD7] bg-[#FAF9F6] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#14171A]">
                {distTab === "degree"
                  ? "Node Total Degree Distribution (in_degree + out_degree, capped at 10+)"
                  : distTab === "amount"
                    ? "Log10(Amount + 1) Distribution — Filtered TRANSFER Channel (16,836 rows)"
                    : "Sender Balance Drain Distribution — log10(out_bal_diff + 1)"}
              </span>
              <span className="font-mono text-xs text-[#4A525D] tabular-nums">
                {hoveredIdx !== null && activeBars[hoveredIdx]
                  ? `${activeBars[hoveredIdx].label}: ${activeBars[hoveredIdx].value.toLocaleString()} ${
                      distTab === "amount" ? "txns" : "accounts"
                    }`
                  : "Hover any bar to inspect exact bin"}
              </span>
            </div>

            <div className="pt-2">
              <div className="flex items-stretch">
                {/* Y-axis labels column */}
                <div className="relative h-48 w-11 shrink-0 select-none">
                  {[1, 0.75, 0.5, 0.25, 0].map((frac) => (
                    <span
                      key={frac}
                      className="absolute right-2 translate-y-1/2 font-mono text-[10px] text-[#6E7681] tabular-nums"
                      style={{ bottom: `${frac * 100}%` }}
                    >
                      {Math.round(maxDistVal * frac).toLocaleString()}
                    </span>
                  ))}
                </div>

                {/* Plot gridlines + bars sharing exact 100% coordinate space */}
                <div className="relative h-48 flex-1 border-b border-l border-[#D5D1C8]">
                  {[1, 0.75, 0.5, 0.25].map((frac) => (
                    <div
                      key={frac}
                      className="pointer-events-none absolute left-0 right-0 h-px bg-[#E2DFD7]"
                      style={{ bottom: `${frac * 100}%` }}
                    />
                  ))}

                  <div className="relative z-10 flex h-full items-end gap-1 px-1">
                    {activeBars.map((bar, idx) => {
                      const pct = (bar.value / maxDistVal) * 100;
                      const active = hoveredIdx === idx;
                      const barColor =
                        distTab === "degree"
                          ? active
                            ? "#1E40AF"
                            : "#2563EB"
                          : distTab === "amount"
                            ? active
                              ? "#B45309"
                              : "#E09F5A"
                            : active
                              ? "#0B5D44"
                              : "#4A8F6B";
                      return (
                        <div
                          key={bar.label}
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onMouseLeave={() => setHoveredIdx(null)}
                          className="relative flex h-full flex-1 flex-col justify-end"
                        >
                          <div
                            className="w-full rounded-t-[2px] transition-all duration-150"
                            style={{
                              height: `${Math.max(pct, 1.5)}%`,
                              backgroundColor: barColor,
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* X-axis tick labels */}
              <div className="mt-1.5 flex gap-1 pl-12 pr-1">
                {activeBars.map((bar, idx) => {
                  const showLabel =
                    distTab === "degree" || idx % 3 === 0 || idx === activeBars.length - 1;
                  return (
                    <div
                      key={bar.label}
                      className="flex-1 text-center font-mono text-[10px] text-[#6E7681] tabular-nums"
                    >
                      {showLabel ? bar.shortLabel : ""}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 border-t border-[#E2DFD7] pt-2.5 text-xs text-[#4A525D]">
              {hoveredIdx !== null && activeBars[hoveredIdx]
                ? activeBars[hoveredIdx].detail
                : distTab === "degree"
                  ? "Most accounts exhibit degree 1–2 (21,270 single-degree nodes), making high-degree collector hubs stand out as structural outliers."
                  : distTab === "amount"
                    ? "Filtered transfers concentrate tightly around 10^5 to 10^6.5 currency units, peaking near 10^6 (~2,515 transfers in peak bin)."
                    : "Sender depletion shows a secondary cluster around 10^2–10^3 and a dominant drain peak at 10^4–10^5.5."}
            </div>
          </div>
        </div>
      </section>

      {/* Worked Toy Example Simulator (Tables 10 & 11) */}
      <section className="rounded border border-[#E2DFD7] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DFD7] bg-[#F9F8F4] px-5 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[#14171A]">
              Worked Toy Example · Fan-In &amp; Balance-Depletion Scoring (Tables 10 &amp; 11)
            </h2>
            <p className="text-xs text-[#6E7681]">
              Toggle or append directed transfers to see how NetworkX degrees and <code className="font-mono">bal_diff_orig</code> classify hub H vs full-drain sender S.
            </p>
          </div>
          <button
            onClick={resetToy}
            className="inline-flex items-center gap-1.5 rounded border border-[#CBC6BA] bg-white px-2.5 py-1 text-xs font-medium text-[#4A525D] hover:bg-[#F5F4EF] hover:text-[#14171A]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Report Table 10
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-12">
          {/* Left: Toy Transfer Log + Add Row */}
          <div className="space-y-3 lg:col-span-6">
            <div className="overflow-x-auto rounded border border-[#E2DFD7]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2DFD7] bg-[#F9F8F4] font-mono text-[11px] uppercase text-[#6E7681]">
                  <tr>
                    <th className="px-3 py-2">Active</th>
                    <th className="px-3 py-2">Tx</th>
                    <th className="px-3 py-2">Edge</th>
                    <th className="px-3 py-2 text-right">Amount</th>
                    <th className="px-3 py-2 text-right">bal_diff</th>
                    <th className="px-3 py-2 text-center">isFraud</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DFD7] font-mono tabular-nums">
                  {toyTxns.map((tx) => {
                    const enabled = !disabledIds.has(tx.id);
                    return (
                      <tr
                        key={tx.id}
                        className={enabled ? "bg-white" : "bg-[#F5F4EF] opacity-55"}
                      >
                        <td className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={enabled}
                            onChange={() => toggleToyTxn(tx.id)}
                            aria-label={`Toggle ${tx.id}`}
                            className="h-3.5 w-3.5 accent-[#1D4ED8]"
                          />
                        </td>
                        <td className="px-3 py-2 font-semibold text-[#14171A]">
                          {tx.id}
                        </td>
                        <td className="px-3 py-2 text-[#1D4ED8]">
                          {tx.sender} → {tx.receiver}
                        </td>
                        <td className="px-3 py-2 text-right text-[#14171A]">
                          {tx.amount}
                        </td>
                        <td className="px-3 py-2 text-right text-[#4A525D]">
                          {tx.balDiffOrig}
                        </td>
                        <td className="px-3 py-2 text-center">
                          <span
                            className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              tx.isFraud === 1
                                ? "bg-[#FDF2F2] text-[#C62828]"
                                : "bg-[#ECF8F3] text-[#117A5B]"
                            }`}
                          >
                            {tx.isFraud}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Interactive transfer injector */}
            <form
              onSubmit={addToyTxn}
              className="flex flex-wrap items-end gap-2 rounded border border-[#E2DFD7] bg-[#FAF9F6] p-3"
            >
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#6E7681]">
                  Sender
                </label>
                <input
                  value={newSender}
                  onChange={(e) => setNewSender(e.target.value)}
                  maxLength={4}
                  className="mt-1 w-14 rounded border border-[#CBC6BA] bg-white px-2 py-1 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#6E7681]">
                  Receiver
                </label>
                <input
                  value={newReceiver}
                  onChange={(e) => setNewReceiver(e.target.value)}
                  maxLength={4}
                  className="mt-1 w-14 rounded border border-[#CBC6BA] bg-white px-2 py-1 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#6E7681]">
                  Amount
                </label>
                <input
                  type="number"
                  min={1}
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  className="mt-1 w-20 rounded border border-[#CBC6BA] bg-white px-2 py-1 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#6E7681]">
                  Fraud
                </label>
                <select
                  value={newFraud}
                  onChange={(e) => setNewFraud(Number(e.target.value) as 0 | 1)}
                  className="mt-1 rounded border border-[#CBC6BA] bg-white px-2 py-1 font-mono text-xs"
                >
                  <option value={1}>1</option>
                  <option value={0}>0</option>
                </select>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded bg-[#14171A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2B3036]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Edge
              </button>
            </form>
          </div>

          {/* Right: Live Recomputed Node Feature Matrix (Table 11) */}
          <div className="lg:col-span-6">
            <div className="overflow-x-auto rounded border border-[#E2DFD7]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2DFD7] bg-[#F9F8F4] font-mono text-[11px] uppercase text-[#6E7681]">
                  <tr>
                    <th className="px-3 py-2">Node</th>
                    <th className="px-3 py-2 text-right">in_deg</th>
                    <th className="px-3 py-2 text-right">out_deg</th>
                    <th className="px-3 py-2 text-right">in_sum</th>
                    <th className="px-3 py-2 text-right">out_sum</th>
                    <th className="px-3 py-2">Structural Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DFD7]">
                  {toyNodeMetrics.map((row) => (
                    <tr
                      key={row.node}
                      className={
                        row.inDegree >= 3
                          ? "bg-[#FDF2F2]"
                          : "bg-white"
                      }
                    >
                      <td className="px-3 py-2 font-mono font-semibold text-[#14171A]">
                        {row.node}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-[#14171A]">
                        {row.inDegree}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-[#14171A]">
                        {row.outDegree}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-[#4A525D]">
                        {row.inSum}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-[#4A525D]">
                        {row.outSum}
                      </td>
                      <td className="px-3 py-2 text-[#4A525D]">
                        <span
                          className={
                            row.inDegree >= 3
                              ? "font-semibold text-[#C62828]"
                              : row.node === "S"
                                ? "font-medium text-[#B45309]"
                                : ""
                          }
                        >
                          {row.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#6E7681]">
              Report insight (Page 13): High <code className="font-mono">in_degree</code> alone can occur in busy legitimate accounts, so the classifier pairs degrees with <code className="font-mono">bal_diff_orig</code>, <code className="font-mono">bal_diff_dest</code>, transaction sums, and <code className="font-mono">active_span</code>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
