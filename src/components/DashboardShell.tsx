"use client";

import React, { useState } from "react";
import { REPORT_META } from "@/data/reportData";
import { OverviewView } from "@/components/OverviewView";
import { NetworkLabView } from "@/components/NetworkLabView";
import { ModelsFeaturesView } from "@/components/ModelsFeaturesView";
import { ProjectGovernanceView } from "@/components/ProjectGovernanceView";
import {
  Activity,
  FileText,
  GitFork,
  Layers,
  Menu,
  Network,
  Users,
  X,
} from "lucide-react";

type TabId = "overview" | "network" | "models" | "project";

const NAV_ITEMS: {
  id: TabId;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "overview",
    label: "Overview & KDD Funnel",
    sublabel: "Channel audit & findings",
    icon: Activity,
  },
  {
    id: "network",
    label: "Graph & Motif Lab",
    sublabel: "Hub C1590550415 & toy sim",
    icon: Network,
  },
  {
    id: "models",
    label: "Models & Features",
    sublabel: "IsoForest, RF & Python cells",
    icon: Layers,
  },
  {
    id: "project",
    label: "Governance & Team",
    sublabel: "Gantt, Table 14 & CO/PO",
    icon: Users,
  },
];

export function DashboardShell() {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#F5F4EF] text-[#14171A] lg:flex">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#E2DFD7] bg-white lg:flex">
        <div>
          {/* Institution & Course Brand */}
          <div className="border-b border-[#E2DFD7] px-5 py-4">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-sm bg-[#14171A] text-white">
                <GitFork className="h-4 w-4" />
              </div>
              <div>
                <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#14171A]">
                  {REPORT_META.courseCode}
                </div>
                <div className="text-[11px] text-[#6E7681]">KDD-AAT1 Report Desk</div>
              </div>
            </div>
            <h1 className="mt-3 text-sm font-semibold leading-snug text-[#14171A]">
              {REPORT_META.title}
            </h1>
            <p className="mt-1 text-[11px] text-[#6E7681]">
              {REPORT_META.institution} · Dept. of ML
            </p>
          </div>

          {/* Primary Views */}
          <nav className="space-y-1 p-3" aria-label="Dashboard sections">
            <div className="px-2 pb-1 pt-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6E7681]">
              Analytical Modules
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-start gap-2.5 rounded px-3 py-2.5 text-left transition-colors ${
                    isActive
                      ? "bg-[#14171A] text-white"
                      : "text-[#4A525D] hover:bg-[#F5F4EF] hover:text-[#14171A]"
                  }`}
                >
                  <Icon
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      isActive ? "text-white" : "text-[#6E7681]"
                    }`}
                  />
                  <div>
                    <div className="text-xs font-semibold">{item.label}</div>
                    <div
                      className={`text-[11px] ${
                        isActive ? "text-[#CBD5E1]" : "text-[#6E7681]"
                      }`}
                    >
                      {item.sublabel}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Dataset & Provenance Ledger */}
        <div className="m-3 rounded border border-[#E2DFD7] bg-[#FAF9F6] p-3.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6E7681]">
            <FileText className="h-3.5 w-3.5" />
            Dataset Provenance
          </div>
          <dl className="mt-2 space-y-1.5 text-[11px]">
            <div className="flex justify-between">
              <dt className="text-[#6E7681]">Corpus</dt>
              <dd className="font-mono font-medium text-[#14171A]">PaySim (Kaggle)</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E7681]">Sample Rows</dt>
              <dd className="font-mono font-medium text-[#14171A] tabular-nums">
                200,000
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E7681]">Flagged Hub</dt>
              <dd className="font-mono font-semibold text-[#C62828]">
                {REPORT_META.hubAccountId}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E7681]">Faculty</dt>
              <dd className="font-medium text-[#14171A]">{REPORT_META.facultyInCharge}</dd>
            </div>
          </dl>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Context Bar */}
        <header className="sticky top-0 z-20 border-b border-[#E2DFD7] bg-white/95 backdrop-blur-xs">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="rounded border border-[#CBC6BA] p-1.5 text-[#14171A] lg:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
                    {currentNav.label}
                  </span>
                  <span className="hidden text-xs text-[#9CA3AF] sm:inline">·</span>
                  <span className="hidden text-xs text-[#6E7681] sm:inline">
                    {REPORT_META.assessment}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab("network")}
                className="inline-flex items-center gap-1.5 rounded border border-[#F6CACA] bg-[#FDF2F2] px-2.5 py-1 font-mono text-[11px] font-medium text-[#C62828] transition-colors hover:bg-[#FCE8E8]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#C62828]" />
                Hub {REPORT_META.hubAccountId}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="border-t border-[#E2DFD7] bg-white px-4 py-2 lg:hidden">
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center gap-2 rounded px-3 py-2 text-left text-xs font-medium ${
                        active
                          ? "bg-[#14171A] text-white"
                          : "text-[#4A525D] hover:bg-[#F5F4EF]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </header>

        {/* Active View Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {activeTab === "overview" && <OverviewView onNavigate={setActiveTab} />}
          {activeTab === "network" && <NetworkLabView />}
          {activeTab === "models" && <ModelsFeaturesView />}
          {activeTab === "project" && <ProjectGovernanceView />}
        </main>

        {/* Crisp Footer */}
        <footer className="border-t border-[#E2DFD7] bg-white px-6 py-3 text-xs text-[#6E7681]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <span>
              {REPORT_META.institution} · {REPORT_META.department} ({REPORT_META.academicYear})
            </span>
            <span className="font-mono text-[11px]">
              Data grounded strictly in KDD-AAT-Report.pdf · Anonymized PaySim IDs only
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
