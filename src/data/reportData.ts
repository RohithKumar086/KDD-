export interface TeamMember {
  name: string;
  usn: string;
  coverUsnNote?: string;
  role: string;
  color: string;
}

export interface ChannelStat {
  channel: "PAYMENT" | "CASH_OUT" | "CASH_IN" | "TRANSFER" | "DEBIT";
  count: number;
  sharePct: number;
  isMuleChannel: boolean;
  note: string;
}

export interface DegreeBucket {
  degree: string;
  accounts: number;
  note: string;
}

export interface HistogramBin {
  label: string;
  rangeStart: number;
  rangeEnd: number;
  count: number;
}

export interface EgoNode {
  id: string;
  role: "hub" | "feeder";
  inDegreeSubgraph: number;
  outDegreeSubgraph: number;
  springX: number; // Normalized 0..100 matching Report Figure on Page 18
  springY: number; // Normalized 0..100 matching Report Figure on Page 18
  note: string;
}

export interface EgoEdge {
  id: string;
  source: string;
  target: string;
  directionLabel: string;
}

export interface ToyTransaction {
  id: string;
  sender: string;
  receiver: string;
  amount: number;
  balDiffOrig: number;
  isFraud: 0 | 1;
  note: string;
}

export interface EngineeredFeature {
  name: string;
  group: "Degree" | "Volume & Frequency" | "Balance & Timing" | "Edge Delta";
  formula: string;
  target: "Node" | "Edge";
  rationale: string;
}

export interface PipelineStage {
  id: string;
  stepLabel: string;
  title: string;
  kddPhase: string;
  summary: string;
  inputs: string;
  outputs: string;
  codeRef: string;
}

export interface GanttTask {
  task: string;
  owner: string;
  color: string;
  startWeek: number; // 0 = Start, 1..6 = Weeks
  endWeek: number;
}

export interface ModificationEntry {
  id: number;
  issue: string;
  update: string;
}

export const REPORT_META = {
  institution: "B. M. S. College of Engineering",
  affiliation: "Autonomous Institute, Affiliated to VTU, Belagavi",
  department: "Department of Machine Learning",
  program: "B.E. in Artificial Intelligence and Machine Learning",
  academicYear: "2026–27 | Sept 2026 – Dec 2026",
  courseCode: "24AM5PEKDD",
  courseName: "Knowledge Discovery",
  assessment: "KDD-AAT1 · Data-Driven Knowledge Discovery for Decision Support (50 Marks)",
  title: "UPI Mule Account Detection via Graph Mining",
  applicationArea:
    "Financial Technology (FinTech), Digital Payments Security, and Banking Fraud Analytics",
  facultyInCharge: "Vamshi M Jois",
  datasetName: "PaySim Mobile Money Financial Dataset",
  datasetCitation: "Lopez-Rojas, Elmir & Axelsson (2016), Kaggle",
  fullDatasetRows: 6_362_620,
  fullDatasetSteps: 744,
  sampleRows: 200_000,
  missingValues: 0,
  duplicateRows: 0,
  reportedFilteredApprox: 87_300,
  exactConsoleMuleChannelSum: 83_324, // 66,488 CASH_OUT + 16,836 TRANSFER
  hubAccountId: "C1590550415",
};

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "Monish M",
    usn: "1BM24AI090",
    role: "Dataset identification and collection, PaySim profiling, channel filtering, and data preprocessing",
    color: "#1D4ED8",
  },
  {
    name: "Mohammed Fahim",
    usn: "1BM24AI088",
    coverUsnNote: "Listed as 1BM24AAI088 on cover sheet",
    role: "Directed graph construction in NetworkX, degree feature calculation, and balance-delta engineering",
    color: "#C2410C",
  },
  {
    name: "Nishchal N Saligram",
    usn: "1BM24AI104",
    role: "Isolation Forest baseline, Random Forest classifier implementation, and hyperparameter tuning",
    color: "#6D28D9",
  },
  {
    name: "Rohith Kumar",
    usn: "1BM24AI129",
    role: "Evaluation metrics (accuracy, precision, recall), subgraph visualization, and result interpretation",
    color: "#B45309",
  },
];

// Exact transaction counts printed in the Google Colab console screenshot (Report Page 6)
export const CHANNEL_BREAKDOWN: ChannelStat[] = [
  {
    channel: "PAYMENT",
    count: 73_427,
    sharePct: 36.71,
    isMuleChannel: false,
    note: "Merchant consumer payments; excluded during mule-channel filtering",
  },
  {
    channel: "CASH_OUT",
    count: 66_488,
    sharePct: 33.24,
    isMuleChannel: true,
    note: "Primary exit channel where illicit funds are liquidated into cash",
  },
  {
    channel: "CASH_IN",
    count: 41_579,
    sharePct: 20.79,
    isMuleChannel: false,
    note: "Deposit inflows; zero fraud labels in the 200k PaySim sample",
  },
  {
    channel: "TRANSFER",
    count: 16_836,
    sharePct: 8.42,
    isMuleChannel: true,
    note: "Account-to-account routing channel forming mule fan-in/pass-through chains",
  },
  {
    channel: "DEBIT",
    count: 1_670,
    sharePct: 0.84,
    isMuleChannel: false,
    note: "Standard bank debits; excluded from the transfer graph",
  },
];

// Digitized from Report Page 17 left chart: "Node total degree distribution (capped at 10+)"
export const DEGREE_DISTRIBUTION: DegreeBucket[] = [
  { degree: "1", accounts: 21_270, note: "Majority single-edge accounts" },
  { degree: "2", accounts: 1_679, note: "Two-hop or paired transfers" },
  { degree: "3", accounts: 861, note: "Low fan-in / fan-out" },
  { degree: "4", accounts: 431, note: "Emerging multi-counterparty node" },
  { degree: "5", accounts: 215, note: "Elevated transfer connectivity" },
  { degree: "6", accounts: 129, note: "High-activity routing node" },
  { degree: "7", accounts: 43, note: "Sparse tail hub" },
  { degree: "8", accounts: 43, note: "Sparse tail hub" },
  { degree: "9", accounts: 18, note: "Sub-threshold tail bin" },
  { degree: "10+", accounts: 43, note: "Extreme collector hubs (e.g. C1590550415)" },
];

// Digitized from Report Page 16 right chart: "Log10 amount distribution (filtered channels)"
// Scaled proportionally to the 16,836 TRANSFER transactions visible in the report histogram.
export const LOG10_AMOUNT_BINS: HistogramBin[] = [
  { label: "3.0–3.2", rangeStart: 3.0, rangeEnd: 3.2, count: 23 },
  { label: "3.2–3.4", rangeStart: 3.2, rangeEnd: 3.4, count: 41 },
  { label: "3.4–3.6", rangeStart: 3.4, rangeEnd: 3.6, count: 70 },
  { label: "3.6–3.8", rangeStart: 3.6, rangeEnd: 3.8, count: 82 },
  { label: "3.8–4.0", rangeStart: 3.8, rangeEnd: 4.0, count: 135 },
  { label: "4.0–4.2", rangeStart: 4.0, rangeEnd: 4.2, count: 163 },
  { label: "4.2–4.4", rangeStart: 4.2, rangeEnd: 4.4, count: 268 },
  { label: "4.4–4.6", rangeStart: 4.4, rangeEnd: 4.6, count: 396 },
  { label: "4.6–4.8", rangeStart: 4.6, rangeEnd: 4.8, count: 537 },
  { label: "4.8–5.0", rangeStart: 4.8, rangeEnd: 5.0, count: 758 },
  { label: "5.0–5.2", rangeStart: 5.0, rangeEnd: 5.2, count: 1016 },
  { label: "5.2–5.4", rangeStart: 5.2, rangeEnd: 5.4, count: 1424 },
  { label: "5.4–5.6", rangeStart: 5.4, rangeEnd: 5.6, count: 1821 },
  { label: "5.6–5.8", rangeStart: 5.6, rangeEnd: 5.8, count: 2323 },
  { label: "5.8–6.0", rangeStart: 5.8, rangeEnd: 6.0, count: 2515 },
  { label: "6.0–6.2", rangeStart: 6.0, rangeEnd: 6.2, count: 2405 },
  { label: "6.2–6.4", rangeStart: 6.2, rangeEnd: 6.4, count: 1821 },
  { label: "6.4–6.6", rangeStart: 6.4, rangeEnd: 6.6, count: 875 },
  { label: "6.6–6.8", rangeStart: 6.6, rangeEnd: 6.8, count: 163 },
];

// Digitized from Report Page 17 right chart: "Sender balance drain distribution (log10)"
export const BALANCE_DRAIN_BINS: HistogramBin[] = [
  { label: "0.7–1.6", rangeStart: 0.7, rangeEnd: 1.6, count: 10 },
  { label: "1.6–1.8", rangeStart: 1.6, rangeEnd: 1.8, count: 16 },
  { label: "1.8–2.0", rangeStart: 1.8, rangeEnd: 2.0, count: 29 },
  { label: "2.0–2.2", rangeStart: 2.0, rangeEnd: 2.2, count: 124 },
  { label: "2.2–2.4", rangeStart: 2.2, rangeEnd: 2.4, count: 151 },
  { label: "2.4–2.6", rangeStart: 2.4, rangeEnd: 2.6, count: 122 },
  { label: "2.6–2.8", rangeStart: 2.6, rangeEnd: 2.8, count: 153 },
  { label: "2.8–3.1", rangeStart: 2.8, rangeEnd: 3.1, count: 190 },
  { label: "3.1–3.3", rangeStart: 3.1, rangeEnd: 3.3, count: 136 },
  { label: "3.3–3.5", rangeStart: 3.3, rangeEnd: 3.5, count: 144 },
  { label: "3.5–3.7", rangeStart: 3.5, rangeEnd: 3.7, count: 262 },
  { label: "3.7–4.0", rangeStart: 3.7, rangeEnd: 4.0, count: 361 },
  { label: "4.0–4.2", rangeStart: 4.0, rangeEnd: 4.2, count: 915 },
  { label: "4.2–4.4", rangeStart: 4.2, rangeEnd: 4.4, count: 1019 },
  { label: "4.4–4.6", rangeStart: 4.4, rangeEnd: 4.6, count: 887 },
  { label: "4.6–4.8", rangeStart: 4.6, rangeEnd: 4.8, count: 955 },
  { label: "4.8–5.0", rangeStart: 4.8, rangeEnd: 5.0, count: 810 },
  { label: "5.0–5.3", rangeStart: 5.0, rangeEnd: 5.3, count: 592 },
  { label: "5.3–5.5", rangeStart: 5.3, rangeEnd: 5.5, count: 598 },
  { label: "5.5–5.7", rangeStart: 5.5, rangeEnd: 5.7, count: 489 },
  { label: "5.7–5.9", rangeStart: 5.7, rangeEnd: 5.9, count: 311 },
  { label: "5.9–6.1", rangeStart: 5.9, rangeEnd: 6.1, count: 142 },
  { label: "6.1–6.3", rangeStart: 6.1, rangeEnd: 6.3, count: 45 },
  { label: "6.3–6.8", rangeStart: 6.3, rangeEnd: 6.8, count: 16 },
];

export const MODEL_RESULTS = {
  unsupervised: {
    algorithm: "Isolation Forest",
    params: "contamination = 0.05, random_state = 42",
    signal: "anomaly_score = -1",
    role: "Label-free baseline isolating extreme high-degree / high-volume structural outliers prior to supervised modeling.",
  },
  supervised: {
    algorithm: "Random Forest Classifier",
    params: "n_estimators = 150, class_weight = 'balanced', random_state = 42, n_jobs = -1",
    split: "Stratified 70% Train / 30% Test (stratify = y)",
    accuracyPct: 99.43,
    precisionPct: 50.0,
    recallPct: 23.26,
    f1Pct: 31.75, // 2 * 10 / (2 * 10 + 10 + 33)
    tp: 10,
    fp: 10,
    fn: 33,
    flaggedAccounts: 20,
    totalTestMules: 43,
    derivedTestNodes: 7_544, // Inferred: 43 errors / (1 - 0.9943)
    derivedTn: 7_501,
    derivedPrevalencePct: 0.57,
  },
};

// Exact 13-node ego-subgraph around C1590550415 extracted from Report Page 18
export const EGO_NODES: EgoNode[] = [
  {
    id: "C1590550415",
    role: "hub",
    inDegreeSubgraph: 12,
    outDegreeSubgraph: 0,
    springX: 40,
    springY: 70.5,
    note: "Central flagged fan-in collector hub aggregating transfers from 12 distinct feeder accounts.",
  },
  {
    id: "C1057507014",
    role: "feeder",
    inDegreeSubgraph: 0,
    outDegreeSubgraph: 1,
    springX: 10,
    springY: 71.5,
    note: "Direct feeder edge pointing into hub C1590550415.",
  },
  {
    id: "C396918327",
    role: "feeder",
    inDegreeSubgraph: 0,
    outDegreeSubgraph: 1,
    springX: 9.5,
    springY: 36.5,
    note: "Direct feeder edge pointing into hub C1590550415.",
  },
  {
    id: "C843299092",
    role: "feeder",
    inDegreeSubgraph: 0,
    outDegreeSubgraph: 1,
    springX: 22,
    springY: 11.5,
    note: "Direct feeder edge pointing into hub C1590550415.",
  },
  {
    id: "C1449772539",
    role: "feeder",
    inDegreeSubgraph: 0,
    outDegreeSubgraph: 1,
    springX: 31.5,
    springY: 25,
    note: "Direct feeder edge pointing into hub C1590550415.",
  },
  {
    id: "C1321115948",
    role: "feeder",
    inDegreeSubgraph: 0,
    outDegreeSubgraph: 1,
    springX: 53,
    springY: 10,
    note: "Direct feeder edge pointing into hub C1590550415.",
  },
  {
    id: "C1520267010",
    role: "feeder",
    inDegreeSubgraph: 0,
    outDegreeSubgraph: 1,
    springX: 46,
    springY: 40,
    note: "Direct feeder edge pointing into hub C1590550415.",
  },
  {
    id: "C2007599722",
    role: "feeder",
    inDegreeSubgraph: 0,
    outDegreeSubgraph: 1,
    springX: 63,
    springY: 30.5,
    note: "Direct feeder edge pointing into hub C1590550415.",
  },
  {
    id: "C1649847375",
    role: "feeder",
    inDegreeSubgraph: 0,
    outDegreeSubgraph: 1,
    springX: 78.5,
    springY: 33.5,
    note: "Direct feeder edge pointing into hub C1590550415.",
  },
  {
    id: "C106297322",
    role: "feeder",
    inDegreeSubgraph: 0,
    outDegreeSubgraph: 1,
    springX: 90.5,
    springY: 47,
    note: "Direct feeder edge pointing into hub C1590550415.",
  },
  {
    id: "C476579021",
    role: "feeder",
    inDegreeSubgraph: 0,
    outDegreeSubgraph: 1,
    springX: 64.5,
    springY: 74,
    note: "Direct feeder edge pointing into hub C1590550415.",
  },
  {
    id: "C412788346",
    role: "feeder",
    inDegreeSubgraph: 0,
    outDegreeSubgraph: 1,
    springX: 87,
    springY: 79.5,
    note: "Direct feeder edge pointing into hub C1590550415.",
  },
  {
    id: "C1495608502",
    role: "feeder",
    inDegreeSubgraph: 0,
    outDegreeSubgraph: 1,
    springX: 76,
    springY: 90,
    note: "Direct feeder edge pointing into hub C1590550415.",
  },
];

export const EGO_EDGES: EgoEdge[] = EGO_NODES.filter((n) => n.role === "feeder").map(
  (feeder, idx) => ({
    id: `E${idx + 1}`,
    source: feeder.id,
    target: "C1590550415",
    directionLabel: `${feeder.id} → C1590550415`,
  })
);

// Worked toy example from Report Tables 10 & 11 (Pages 12–13)
export const TOY_TRANSACTIONS: ToyTransaction[] = [
  {
    id: "T1",
    sender: "A",
    receiver: "H",
    amount: 120,
    balDiffOrig: 120,
    isFraud: 0,
    note: "Benign feeder transfer into hub H",
  },
  {
    id: "T2",
    sender: "B",
    receiver: "H",
    amount: 150,
    balDiffOrig: 150,
    isFraud: 0,
    note: "Benign feeder transfer into hub H",
  },
  {
    id: "T3",
    sender: "C",
    receiver: "H",
    amount: 180,
    balDiffOrig: 180,
    isFraud: 1,
    note: "Fraudulent feeder leg into collector hub H",
  },
  {
    id: "T4",
    sender: "D",
    receiver: "H",
    amount: 200,
    balDiffOrig: 200,
    isFraud: 1,
    note: "Fraudulent feeder leg into collector hub H",
  },
  {
    id: "T5",
    sender: "S",
    receiver: "X",
    amount: 181,
    balDiffOrig: 181,
    isFraud: 1,
    note: "Full-balance drain sender (oldbalanceOrg=181.00 → newbalanceOrig=0.00)",
  },
];

export const ENGINEERED_FEATURES: EngineeredFeature[] = [
  {
    name: "bal_diff_orig",
    group: "Edge Delta",
    formula: "oldbalanceOrg - newbalanceOrig",
    target: "Edge",
    rationale: "Captures immediate net account depletion on the sender side.",
  },
  {
    name: "bal_diff_dest",
    group: "Edge Delta",
    formula: "newbalanceDest - oldbalanceDest",
    target: "Edge",
    rationale: "Measures recipient balance jump or discrepancy after transfer.",
  },
  {
    name: "in_degree",
    group: "Degree",
    formula: "G.in_degree(n)",
    target: "Node",
    rationale: "Identifies fan-in collector hubs receiving funds from many distinct accounts.",
  },
  {
    name: "out_degree",
    group: "Degree",
    formula: "G.out_degree(n)",
    target: "Node",
    rationale: "Identifies fan-out distributors dispersing funds across multiple targets.",
  },
  {
    name: "out_cnt",
    group: "Volume & Frequency",
    formula: "count(amount) grouped by nameOrig",
    target: "Node",
    rationale: "Total outgoing transfer frequency per account.",
  },
  {
    name: "out_sum",
    group: "Volume & Frequency",
    formula: "sum(amount) grouped by nameOrig",
    target: "Node",
    rationale: "Cumulative outbound transfer value.",
  },
  {
    name: "out_max",
    group: "Volume & Frequency",
    formula: "max(amount) grouped by nameOrig",
    target: "Node",
    rationale: "Largest single outbound transfer burst.",
  },
  {
    name: "in_cnt",
    group: "Volume & Frequency",
    formula: "count(amount) grouped by nameDest",
    target: "Node",
    rationale: "Total incoming transfer frequency per account.",
  },
  {
    name: "in_sum",
    group: "Volume & Frequency",
    formula: "sum(amount) grouped by nameDest",
    target: "Node",
    rationale: "Cumulative inbound collected volume.",
  },
  {
    name: "in_max",
    group: "Volume & Frequency",
    formula: "max(amount) grouped by nameDest",
    target: "Node",
    rationale: "Largest single inbound transfer into recipient.",
  },
  {
    name: "out_bal_diff",
    group: "Balance & Timing",
    formula: "mean(bal_diff_orig) grouped by nameOrig",
    target: "Node",
    rationale: "Average sender balance drain per outgoing transaction.",
  },
  {
    name: "in_bal_diff",
    group: "Balance & Timing",
    formula: "mean(bal_diff_dest) grouped by nameDest",
    target: "Node",
    rationale: "Average recipient balance jump per incoming transaction.",
  },
  {
    name: "active_span",
    group: "Balance & Timing",
    formula: "step_max - step_min",
    target: "Node",
    rationale: "Temporal window (hourly steps) separating rapid pass-through mules from long-lived accounts.",
  },
];

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "selection",
    stepLabel: "Stage 01",
    title: "Data Selection",
    kddPhase: "Fayyad KDD · Selection",
    summary:
      "Load 200,000-row sample of the PaySim Mobile Money CSV (6.36M full corpus) and audit all 11 schema attributes for nulls and duplicates.",
    inputs: "paysim.csv (nrows=200,000)",
    outputs: "Clean dataframe (0 missing cells, 0 duplicate rows)",
    codeRef: `df = pd.read_csv("paysim.csv", nrows=200000)`,
  },
  {
    id: "preprocessing",
    stepLabel: "Stage 02",
    title: "Channel Filtering & Deltas",
    kddPhase: "Fayyad KDD · Pre-processing",
    summary:
      "Isolate high-risk payment channels (TRANSFER and CASH-OUT) and engineer sender/receiver balance difference attributes.",
    inputs: "200,000 mixed-channel rows (5 types)",
    outputs: "Filtered transfer logs + bal_diff_orig, bal_diff_dest",
    codeRef: `filtered_df = df[df["type"].isin(["TRANSFER", "CASH-OUT"])].copy()
filtered_df["bal_diff_orig"] = filtered_df["oldbalanceOrg"] - filtered_df["newbalanceOrig"]
filtered_df["bal_diff_dest"] = filtered_df["newbalanceDest"] - filtered_df["oldbalanceDest"]`,
  },
  {
    id: "transformation",
    stepLabel: "Stage 03",
    title: "Directed Graph & Node Matrix",
    kddPhase: "Fayyad KDD · Transformation",
    summary:
      "Construct nx.DiGraph(nameOrig → nameDest) and join topological degrees, volume summaries, balance deltas, and active_span per node.",
    inputs: "Filtered edge log (amount, isFraud, step)",
    outputs: "G = (V, E) and 11-column node_features matrix",
    codeRef: `G = nx.from_pandas_edgelist(
    filtered_df, source="nameOrig", target="nameDest",
    edge_attr=["amount", "isFraud", "step"], create_using=nx.DiGraph()
)`,
  },
  {
    id: "mining",
    stepLabel: "Stage 04",
    title: "Dual-Stage Anomaly & RF Mining",
    kddPhase: "Fayyad KDD · Data Mining",
    summary:
      "Run unsupervised Isolation Forest (contamination=0.05) for structural outliers, then train a balanced 150-tree Random Forest on a stratified 70/30 split.",
    inputs: "node_features + ground-truth fraud_nodes labels",
    outputs: "anomaly_score (-1/+1) and rf_predictions (1/0)",
    codeRef: `iso = IsolationForest(contamination=0.05, random_state=42)
node_features["anomaly_score"] = iso.fit_predict(node_features)

rf = RandomForestClassifier(n_estimators=150, class_weight="balanced", random_state=42, n_jobs=-1)
rf.fit(X_train, y_train)`,
  },
  {
    id: "evaluation",
    stepLabel: "Stage 05",
    title: "Evaluation & Ring Inspection",
    kddPhase: "Fayyad KDD · Interpretation",
    summary:
      "Evaluate under severe imbalance (99.43% accuracy, 50.00% precision, 23.26% recall) and extract ego-subgraphs around collector hub C1590550415.",
    inputs: "Held-out 30% test split + flagged collector hubs",
    outputs: "Priority mule alert queue & 13-node hub subgraph",
    codeRef: `hub = "C1590550415"
sub_nodes = list(G.predecessors(hub)) + list(G.successors(hub)) + [hub]
subG = G.subgraph(sub_nodes)`,
  },
];

export const CODE_SNIPPETS = [
  {
    id: "preprocess",
    title: "7.1 Data Pre-processing (Channel Filter & Balance Deltas)",
    section: "Section 7.1 · Page 14",
    code: `df = pd.read_csv("paysim.csv", nrows=200000)
filtered_df = df[df["type"].isin(["TRANSFER", "CASH-OUT"])].copy()
filtered_df["bal_diff_orig"] = filtered_df["oldbalanceOrg"] - filtered_df["newbalanceOrig"]
filtered_df["bal_diff_dest"] = filtered_df["newbalanceDest"] - filtered_df["oldbalanceDest"]`,
  },
  {
    id: "graph",
    title: "7.1 Directed Graph Construction & Node Feature Aggregation",
    section: "Section 7.1 · Page 15",
    code: `G = nx.from_pandas_edgelist(
    filtered_df,
    source="nameOrig",
    target="nameDest",
    edge_attr=["amount", "isFraud", "step"],
    create_using=nx.DiGraph(),
)

node_features = pd.DataFrame(index=list(G.nodes()))
node_features["out_degree"] = [G.out_degree(n) for n in node_features.index]
node_features["in_degree"] = [G.in_degree(n) for n in node_features.index]

sent = filtered_df.groupby("nameOrig").agg(
    out_cnt=("amount", "count"),
    out_sum=("amount", "sum"),
    out_max=("amount", "max"),
    out_bal_diff=("bal_diff_orig", "mean"),
    step_min=("step", "min"),
    step_max=("step", "max"),
)
sent["active_span"] = sent["step_max"] - sent["step_min"]

recv = filtered_df.groupby("nameDest").agg(
    in_cnt=("amount", "count"),
    in_sum=("amount", "sum"),
    in_max=("amount", "max"),
    in_bal_diff=("bal_diff_dest", "mean"),
)

node_features = (
    node_features.join(sent.drop(columns=["step_min", "step_max"]))
    .join(recv)
    .fillna(0)
)`,
  },
  {
    id: "models",
    title: "7.2 Unsupervised Isolation Forest & Supervised Random Forest",
    section: "Section 7.2 · Pages 15–16",
    code: `# Unsupervised structural outlier baseline
iso = IsolationForest(contamination=0.05, random_state=42)
node_features["anomaly_score"] = iso.fit_predict(node_features)

# Supervised node-level classification
fraud_nodes = set(
    filtered_df.loc[filtered_df["isFraud"] == 1, "nameOrig"]
).union(set(filtered_df.loc[filtered_df["isFraud"] == 1, "nameDest"]))
y = node_features.index.isin(fraud_nodes).astype(int)

X_train, X_test, y_train, y_test = train_test_split(
    node_features, y, test_size=0.3, random_state=42, stratify=y
)

rf = RandomForestClassifier(
    n_estimators=150, class_weight="balanced", random_state=42, n_jobs=-1
)
rf.fit(X_train, y_train)
y_pred = rf.predict(X_test)`,
  },
  {
    id: "subgraph",
    title: "7.2 Ego-Subgraph Extraction Around Flagged Collector Hub",
    section: "Section 7.2 · Page 16",
    code: `hub = "C1590550415"
sub_nodes = list(G.predecessors(hub)) + list(G.successors(hub)) + [hub]
subG = G.subgraph(sub_nodes)
pos = nx.spring_layout(subG, seed=42)
nx.draw(subG, pos, with_labels=True, node_color="orange", edge_color="red", arrows=True)`,
  },
];

// Digitized from Report Page 10 Gantt Chart (6-week timeline)
export const GANTT_TASKS: GanttTask[] = [
  { task: "Topic selection & literature survey", owner: "All members", color: "#0F9D7A", startWeek: 0, endWeek: 1.1 },
  { task: "Dataset identification & collection", owner: "Monish M", color: "#1D4ED8", startWeek: 0.5, endWeek: 1.6 },
  { task: "Data profiling & preprocessing", owner: "Monish M", color: "#1D4ED8", startWeek: 1.2, endWeek: 2.3 },
  { task: "Graph construction & feature eng.", owner: "Mohammed Fahim", color: "#EA580C", startWeek: 1.8, endWeek: 3.2 },
  { task: "Random Forest & baseline tuning", owner: "Nishchal N Saligram", color: "#6D28D9", startWeek: 2.8, endWeek: 4.2 },
  { task: "Evaluation & visualisation", owner: "Rohith Kumar", color: "#D97706", startWeek: 3.6, endWeek: 4.8 },
  { task: "Faculty review & modifications", owner: "All members", color: "#0F9D7A", startWeek: 4.3, endWeek: 5.2 },
  { task: "Report writing & submission", owner: "All members", color: "#0F9D7A", startWeek: 5.0, endWeek: 6.0 },
];

export const MODIFICATIONS_LOG: ModificationEntry[] = [
  {
    id: 1,
    issue: "Unfiltered transaction channels (PAYMENT, CASH-IN, DEBIT) slowed graph building and added non-mule activity",
    update: "Filtered dataset to TRANSFER and CASH-OUT rows before constructing the directed graph",
  },
  {
    id: 2,
    issue: "Raw balance columns did not directly capture sender depletion or recipient jumps",
    update: "Engineered bal_diff_orig (oldbalanceOrg - newbalanceOrig) and bal_diff_dest (newbalanceDest - oldbalanceDest) plus active_span",
  },
  {
    id: 3,
    issue: "Severe class imbalance caused majority-class bias in tree splits",
    update: "Used a stratified train-test split (stratify=y) and set class_weight='balanced' in RandomForestClassifier",
  },
  {
    id: 4,
    issue: "High-degree nodes alone created noisy alerts without context on fund movement",
    update: "Combined in_degree and out_degree with transaction totals/counts and balance-difference features",
  },
  {
    id: 5,
    issue: "Full transaction graph was too dense to inspect visually for specific fraud rings",
    update: "Added local ego-subgraph extraction around collector accounts (such as C1590550415) for clear ring visualization",
  },
  {
    id: 6,
    issue: "Faculty review / evaluation modification",
    update: "Documented review readiness for threshold testing and expanding sample size beyond 200,000 rows",
  },
];

export const RELATED_WORK = [
  { ref: "[1]", authors: "Lopez-Rojas, Elmir & Axelsson, 2016", work: "PaySim: A financial mobile money simulator for fraud detection", relevance: "Provides synthetic mobile-money dataset modeled on real financial logs" },
  { ref: "[2]", authors: "Fayyad, Piatetsky-Shapiro & Smyth, 1996", work: "From data mining to knowledge discovery in databases", relevance: "Establishes the five-stage KDD methodology followed across the pipeline" },
  { ref: "[3]", authors: "Tang et al., 2018", work: "A Graph-based Approach for Detecting Money Laundering Rings in Transaction Networks", relevance: "Motivates modeling accounts and transfers as a graph to expose coordinated rings" },
  { ref: "[4]", authors: "Van Der Aalst, 2016", work: "Process Mining: Data Science in Action", relevance: "Supports analyzing directional flow and transaction sequence behavior across financial logs" },
  { ref: "[5]", authors: "Liu, Ting & Zhou, 2008", work: "Isolation Forest", relevance: "Serves as unsupervised anomaly detection baseline for isolating high-degree outliers" },
  { ref: "[6]", authors: "Breiman, 2001", work: "Random Forests", relevance: "Provides supervised ensemble classifier combining graph degrees and balance-difference features" },
];

export const TOOLS_STACK = [
  { tool: "Python", version: "3.10", usage: "Core implementation language for data processing, graph mining, and modeling" },
  { tool: "pandas", version: "2.x", usage: "CSV loading, channel filtering, groupby aggregations, and feature table joins" },
  { tool: "NumPy", version: "1.26+", usage: "Numerical operations and array handling" },
  { tool: "NetworkX", version: "3.x", usage: "Directed graph construction (nx.DiGraph), degree calculation, and subgraph extraction" },
  { tool: "scikit-learn", version: "1.4+", usage: "train_test_split, IsolationForest, RandomForestClassifier, and evaluation metrics" },
  { tool: "Matplotlib / Seaborn", version: "3.8+ / 0.13+", usage: "Network graph plots and result visualizations" },
  { tool: "Google Colab / Jupyter", version: "Cloud", usage: "Interactive execution, debugging, and experimentation environment" },
];

export const KNOWLEDGE_OUTCOMES = {
  decisionSupport: [
    {
      title: "Alert Prioritization",
      detail: "Combine in_degree / out_degree spikes with bal_diff_orig balance drains to rank high-risk accounts for analyst review.",
    },
    {
      title: "Ring Investigation",
      detail: "Inspect ego-subgraphs around collector hubs (such as C1590550415) to trace feeder and cash-out paths together.",
    },
    {
      title: "Threshold Tuning",
      detail: "Adjust probability thresholds or add sequential/time-window features to improve recall on subtle mule accounts.",
    },
  ],
  limitations: [
    "Uses a 200,000-row sample from a simulated dataset (PaySim) rather than live production UPI logs.",
    "Severe fraud class imbalance limits recall (23.26%), requiring cost-sensitive thresholds or graph neural networks in future work.",
  ],
  sdgs: [
    { code: "SDG 8", name: "Decent Work and Economic Growth", detail: "Protects digital payment channels and legitimate merchants/users from financial fraud (Target 8.3)." },
    { code: "SDG 9", name: "Industry, Innovation and Infrastructure", detail: "Demonstrates scalable open-source Python graph analytics for resilient financial monitoring (Target 9.3)." },
    { code: "SDG 16", name: "Peace, Justice and Strong Institutions", detail: "Supports investigators in detecting laundering rings and strengthening safeguards against financial crime." },
  ],
  cos: [
    { code: "CO1", level: "PO1 (2)", focus: "Dataset profiling, channel filtering, and balance-delta engineering (Sections 2, 7.1, 8)." },
    { code: "CO2", level: "PO2 (2), PSO1 (1)", focus: "Directed graph modeling, unsupervised anomaly detection, and supervised classification (Sections 3, 5.2)." },
    { code: "CO3", level: "PO3 (2), PO5 (2), PO7 (1), PO8–PO11 (2)", focus: "End-to-end Python KDD implementation, 6-week team execution, and structured report (Sections 4–7)." },
  ],
};
