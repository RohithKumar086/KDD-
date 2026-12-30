"use client";

import React, { useState } from "react";
import {
  GANTT_TASKS,
  KNOWLEDGE_OUTCOMES,
  MODIFICATIONS_LOG,
  RELATED_WORK,
  REPORT_META,
  TEAM_MEMBERS,
  TOOLS_STACK,
} from "@/data/reportData";

type RefTab = "modifications" | "literature" | "tools" | "academic";

export function ProjectGovernanceView() {
  const [selectedOwner, setSelectedOwner] = useState<string | null>(null);
  const [refTab, setRefTab] = useState<RefTab>("modifications");

  const weeks = ["Start", "Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6"];

  return (
    <div className="space-y-6">
      {/* 6-Week Project Gantt Chart + Team Roster (Section 4) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded border border-[#E2DFD7] bg-white lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DFD7] bg-[#F9F8F4] px-5 py-3">
            <div>
              <h2 className="text-sm font-semibold text-[#14171A]">
                6-Week Execution Timeline (Section 4 Gantt Chart)
              </h2>
              <p className="text-xs text-[#6E7681]">
                Click any member on the right to isolate their milestone ownership
              </p>
            </div>
            {selectedOwner && (
              <button
                onClick={() => setSelectedOwner(null)}
                className="rounded border border-[#CBC6BA] bg-white px-2 py-0.5 text-xs text-[#4A525D] hover:bg-[#F5F4EF]"
              >
                Clear Filter
              </button>
            )}
          </div>

          <div className="p-5">
            {/* Week axis header */}
            <div className="mb-2 grid grid-cols-12 items-center text-[10px] font-mono uppercase text-[#6E7681]">
              <div className="col-span-5">Deliverable / Phase</div>
              <div className="col-span-7 grid grid-cols-6 text-right">
                {weeks.slice(1).map((w) => (
                  <span key={w}>{w}</span>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {GANTT_TASKS.map((item) => {
                const isDimmed =
                  selectedOwner !== null &&
                  item.owner !== selectedOwner &&
                  item.owner !== "All members";
                const leftPct = (item.startWeek / 6) * 100;
                const widthPct = ((item.endWeek - item.startWeek) / 6) * 100;
                return (
                  <div
                    key={item.task}
                    className={`grid grid-cols-12 items-center gap-2 transition-opacity ${
                      isDimmed ? "opacity-30" : "opacity-100"
                    }`}
                  >
                    <div className="col-span-5 truncate pr-2 text-xs font-medium text-[#14171A]">
                      {item.task}
                    </div>
                    <div className="relative col-span-7 h-6 rounded-sm border border-[#E2DFD7] bg-[#FAF9F6]">
                      {/* Vertical week gridlines */}
                      {[1, 2, 3, 4, 5].map((wk) => (
                        <div
                          key={wk}
                          className="pointer-events-none absolute bottom-0 top-0 w-px bg-[#E2DFD7]"
                          style={{ left: `${(wk / 6) * 100}%` }}
                        />
                      ))}
                      <div
                        title={`${item.task} (${item.owner})`}
                        className="absolute bottom-1 top-1 flex items-center rounded-[2px] px-1.5 font-mono text-[10px] font-medium text-white"
                        style={{
                          left: `${leftPct}%`,
                          width: `${widthPct}%`,
                          backgroundColor: item.color,
                        }}
                      >
                        <span className="truncate">{item.owner.split(" ")[0]}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right 5 cols: Team Roster */}
        <section className="rounded border border-[#E2DFD7] bg-white lg:col-span-5">
          <div className="border-b border-[#E2DFD7] bg-[#F9F8F4] px-5 py-3">
            <h2 className="text-sm font-semibold text-[#14171A]">
              Team Roles &amp; Faculty Governance (Table 8)
            </h2>
            <p className="text-xs text-[#6E7681]">
              Faculty In-charge: {REPORT_META.facultyInCharge} · Dept. of ML
            </p>
          </div>

          <div className="divide-y divide-[#E2DFD7]">
            {TEAM_MEMBERS.map((m) => {
              const active = selectedOwner === m.name;
              return (
                <button
                  key={m.usn}
                  onClick={() =>
                    setSelectedOwner(active ? null : m.name)
                  }
                  className={`block w-full p-4 text-left transition-colors ${
                    active ? "bg-[#EFF4FF]" : "hover:bg-[#FAF9F6]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-sm"
                        style={{ backgroundColor: m.color }}
                      />
                      <span className="text-sm font-semibold text-[#14171A]">
                        {m.name}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-[#6E7681]">{m.usn}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4A525D]">
                    {m.role}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Reference Ledger Tabs: Modifications, Literature, Tools, CO/PO/SDG */}
      <section className="rounded border border-[#E2DFD7] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DFD7] bg-[#F9F8F4] px-5 py-3">
          <h2 className="text-sm font-semibold text-[#14171A]">
            Engineering Refinements &amp; Academic Traceability
          </h2>
          <div className="flex flex-wrap gap-1">
            {(
              [
                { id: "modifications", label: "Modifications Log (Table 14)" },
                { id: "literature", label: "Related Work (Table 6)" },
                { id: "tools", label: "Tools & APIs (Sec. 6)" },
                { id: "academic", label: "CO / PO / SDG Matrix" },
              ] as { id: RefTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setRefTab(tab.id)}
                className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                  refTab === tab.id
                    ? "border-[#14171A] bg-[#14171A] text-white"
                    : "border-[#CBC6BA] bg-white text-[#4A525D] hover:bg-[#F5F4EF]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5">
          {refTab === "modifications" && (
            <div className="overflow-x-auto rounded border border-[#E2DFD7]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2DFD7] bg-[#FAF9F6] font-mono text-[11px] uppercase text-[#6E7681]">
                  <tr>
                    <th className="px-4 py-2.5">#</th>
                    <th className="px-4 py-2.5">Change / Issue Observed</th>
                    <th className="px-4 py-2.5">Implementation Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DFD7]">
                  {MODIFICATIONS_LOG.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-3 font-mono font-semibold text-[#6E7681]">
                        0{row.id}
                      </td>
                      <td className="px-4 py-3 text-[#4A525D]">{row.issue}</td>
                      <td className="px-4 py-3 font-medium text-[#14171A]">
                        {row.update}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {refTab === "literature" && (
            <div className="overflow-x-auto rounded border border-[#E2DFD7]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2DFD7] bg-[#FAF9F6] font-mono text-[11px] uppercase text-[#6E7681]">
                  <tr>
                    <th className="px-4 py-2.5">Ref</th>
                    <th className="px-4 py-2.5">Authors &amp; Year</th>
                    <th className="px-4 py-2.5">Work</th>
                    <th className="px-4 py-2.5">Relevance to Project</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DFD7]">
                  {RELATED_WORK.map((r) => (
                    <tr key={r.ref}>
                      <td className="px-4 py-3 font-mono font-semibold text-[#1D4ED8]">
                        {r.ref}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#14171A]">
                        {r.authors}
                      </td>
                      <td className="px-4 py-3 italic text-[#4A525D]">{r.work}</td>
                      <td className="px-4 py-3 text-[#4A525D]">{r.relevance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {refTab === "tools" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TOOLS_STACK.map((t) => (
                <div
                  key={t.tool}
                  className="rounded border border-[#E2DFD7] bg-[#FAF9F6] p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#14171A]">
                      {t.tool}
                    </span>
                    <span className="rounded border border-[#CBC6BA] bg-white px-2 py-0.5 font-mono text-[11px] text-[#4A525D]">
                      {t.version}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4A525D]">
                    {t.usage}
                  </p>
                </div>
              ))}
            </div>
          )}

          {refTab === "academic" && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="space-y-2.5">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6E7681]">
                  Course Outcomes &amp; PO/PSO Mapping
                </h3>
                {KNOWLEDGE_OUTCOMES.cos.map((co) => (
                  <div
                    key={co.code}
                    className="rounded border border-[#E2DFD7] bg-[#FAF9F6] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-[#1D4ED8]">
                        {co.code}
                      </span>
                      <span className="font-mono text-[11px] text-[#6E7681]">
                        {co.level}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#4A525D]">{co.focus}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6E7681]">
                  UN SDG Alignment (PO6)
                </h3>
                {KNOWLEDGE_OUTCOMES.sdgs.map((sdg) => (
                  <div
                    key={sdg.code}
                    className="rounded border border-[#E2DFD7] bg-[#FAF9F6] p-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#117A5B] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                        {sdg.code}
                      </span>
                      <span className="text-xs font-semibold text-[#14171A]">
                        {sdg.name}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#4A525D]">{sdg.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
