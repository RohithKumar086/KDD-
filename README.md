# UPI Mule Account Detection via Graph Mining (KDD-AAT1 Dashboard)

Interactive forensic analytics dashboard presenting the **Knowledge Discovery (24AM5PEKDD)** Alternative Assessment Tool (`KDD-AAT1`) report from **B. M. S. College of Engineering (Department of Machine Learning)**.

## Scope & Grounded Report Data

- **Dataset:** PaySim Mobile Money Financial Dataset (`nrows = 200,000` sample from 6,362,620 transactions across 744 hourly steps)
- **Channel Profile:** `PAYMENT` (73,427), `CASH_OUT` (66,488), `CASH_IN` (41,579), `TRANSFER` (16,836), `DEBIT` (1,670) — zero missing or duplicate rows
- **Graph & Modeling:**
  - Directed transfer graph `G = (V, E)` in NetworkX with node degrees, transaction volume/frequency summaries, balance-delta features (`bal_diff_orig`, `bal_diff_dest`), and `active_span`
  - Unsupervised baseline: `IsolationForest(contamination=0.05, random_state=42)`
  - Supervised classifier: `RandomForestClassifier(n_estimators=150, class_weight="balanced", random_state=42)` on a stratified 70/30 node split
- **Held-Out Test Metrics:** Accuracy `99.43%` | Precision `50.00%` (10 / 20 flagged) | Recall `23.26%` (10 / 43 mules)
- **Flagged Ego-Subgraph:** 13-node fan-in cluster around central collector hub `C1590550415`

## Dashboard Modules

1. **Overview & KDD Funnel:** Test-split metric ledger, interactive 5-stage Fayyad KDD pipeline inspector, channel filtering breakdown, and decision-support recommendations.
2. **Graph & Motif Lab:** Draggable/zoomable interactive SVG ego-network around `C1590550415` (report spring layout & concentric fan-in ring), digitized report histograms (degree, log10 amount, balance drain), and live Table 10/11 toy transfer simulator.
3. **Models & Features:** Isolation Forest vs. Random Forest comparison, 2×2 test confusion matrix, illustrative threshold sensitivity slider, 13-feature dictionary, and Section 7 Python snippets.
4. **Governance & Team:** Interactive 6-week Gantt chart, Table 14 modifications log, literature survey, tool stack, and CO/PO/SDG mapping.

## Development & Vercel Deployment

```bash
npm install
npm run dev
```

Build verification:

```bash
npm run build
```

This repository uses standard Next.js App Router (`next build`) and deploys zero-config on Vercel.
