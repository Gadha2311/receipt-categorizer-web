import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  getAllReceipts,
  getSpendingByCategory,
  getSpendingByMonth,
} from "../services/database";

const CATEGORY_COLORS = {
  Groceries: "var(--cat-groceries)",
  Dining: "var(--cat-dining)",
  Transportation: "var(--cat-transportation)",
  Utilities: "var(--cat-utilities)",
  Shopping: "var(--cat-shopping)",
  Entertainment: "var(--cat-entertainment)",
  Healthcare: "var(--cat-healthcare)",
  Other: "var(--cat-other)",
};

// recharts needs resolved hex values, not CSS vars, so resolve them once
const RESOLVED_COLORS = {
  Groceries: "#4a7c59",
  Dining: "#b5432a",
  Transportation: "#3b6ea5",
  Utilities: "#7a5c9e",
  Shopping: "#b5568a",
  Entertainment: "#c99a2e",
  Healthcare: "#a03e3e",
  Other: "#8a7b62",
};

export default function DashboardPage() {
  const [receipts, setReceipts] = useState([]);
  const [byCategory, setByCategory] = useState([]);
  const [byMonth, setByMonth] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setReceipts(await getAllReceipts());
    setByCategory(await getSpendingByCategory());
    setByMonth(await getSpendingByMonth());
    setLoaded(true);
  }

  const totalSpent = receipts.reduce((sum, r) => sum + (r.total || 0), 0);

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.eyebrow}>RECEIPT CATEGORIZER</p>
          <h1 style={styles.h1}>Ledger</h1>
        </div>
        <Link to="/scan" style={styles.scanButton}>
          + Scan receipt
        </Link>
      </header>

      <div style={styles.totalCard}>
        <p style={styles.totalLabel}>Total spent</p>
        <p style={styles.totalValue} className="mono">
          ${totalSpent.toFixed(2)}
        </p>
        <p style={styles.totalMeta}>{receipts.length} receipt{receipts.length !== 1 ? "s" : ""} logged</p>
      </div>

      {loaded && receipts.length === 0 && (
        <div style={styles.empty}>
          <p style={styles.emptyTitle}>No receipts yet</p>
          <p style={styles.emptyBody}>Scan your first receipt to see it appear here.</p>
          <Link to="/scan" style={styles.scanButtonAlt}>
            Scan a receipt
          </Link>
        </div>
      )}

      {byCategory.length > 0 && (
        <div style={styles.chartsRow}>
          <div style={styles.chartCard}>
            <p style={styles.chartTitle}>By category</p>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={byCategory}
                  dataKey="total"
                  nameKey="category"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {byCategory.map((entry) => (
                    <Cell key={entry.category} fill={RESOLVED_COLORS[entry.category] || "#8a7b62"} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
            <div style={styles.legend}>
              {byCategory.map((c) => (
                <div key={c.category} style={styles.legendItem}>
                  <span
                    style={{
                      ...styles.legendDot,
                      background: RESOLVED_COLORS[c.category] || "#8a7b62",
                    }}
                  />
                  <span style={styles.legendLabel}>{c.category}</span>
                  <span className="mono" style={styles.legendValue}>
                    ${c.total.toFixed(0)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {byMonth.length > 0 && (
            <div style={styles.chartCard}>
              <p style={styles.chartTitle}>By month</p>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={byMonth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }} />
                  <YAxis tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }} />
                  <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
                  <Bar dataKey="total" fill="#b5432a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {receipts.length > 0 && (
        <div style={styles.listSection}>
          <p style={styles.listHeader}>Recent receipts</p>
          <div style={styles.list}>
            {receipts.map((r) => (
              <Link to={`/receipt/${r.id}`} key={r.id} style={styles.receiptRow}>
                <span
                  style={{
                    ...styles.rowDot,
                    background: RESOLVED_COLORS[r.category] || "#8a7b62",
                  }}
                />
                <div style={{ flex: 1 }}>
                  <p style={styles.rowVendor}>{r.vendor}</p>
                  <p style={styles.rowMeta}>
                    {r.date} · {r.category}
                  </p>
                </div>
                <p className="mono" style={styles.rowAmount}>
                  ${r.total.toFixed(2)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { maxWidth: 780, margin: "0 auto", padding: "32px 20px 80px" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 24,
  },
  eyebrow: {
    fontFamily: "var(--mono)",
    fontSize: 11,
    letterSpacing: "0.12em",
    color: "var(--ink-soft)",
    margin: 0,
  },
  h1: { fontSize: 34, margin: "4px 0 0", fontWeight: 700 },
  scanButton: {
    background: "var(--stamp)",
    color: "#fff",
    padding: "12px 18px",
    borderRadius: 8,
    textDecoration: "none",
    fontWeight: 600,
    fontSize: 14,
    whiteSpace: "nowrap",
  },
  scanButtonAlt: {
    display: "inline-block",
    marginTop: 12,
    background: "var(--stamp)",
    color: "#fff",
    padding: "10px 16px",
    borderRadius: 8,
    textDecoration: "none",
    fontWeight: 600,
    fontSize: 14,
  },
  totalCard: {
    background: "var(--paper-dim)",
    border: "1px solid var(--line)",
    borderRadius: 14,
    padding: "22px 24px",
    marginBottom: 24,
  },
  totalLabel: { margin: 0, color: "var(--ink-soft)", fontSize: 13 },
  totalValue: { margin: "6px 0 2px", fontSize: 40, fontWeight: 600, color: "var(--stamp)" },
  totalMeta: { margin: 0, fontSize: 12, color: "var(--ink-soft)" },
  empty: {
    textAlign: "center",
    padding: "48px 20px",
    border: "1px dashed var(--line)",
    borderRadius: 14,
  },
  emptyTitle: { fontWeight: 700, fontSize: 16, margin: "0 0 6px" },
  emptyBody: { color: "var(--ink-soft)", margin: 0, fontSize: 14 },
  chartsRow: { display: "flex", gap: 20, flexWrap: "wrap", marginBottom: 28 },
  chartCard: {
    flex: "1 1 320px",
    background: "#fff",
    border: "1px solid var(--line)",
    borderRadius: 14,
    padding: 18,
  },
  chartTitle: { fontWeight: 700, fontSize: 14, margin: "0 0 8px" },
  legend: { display: "flex", flexDirection: "column", gap: 6, marginTop: 8 },
  legendItem: { display: "flex", alignItems: "center", gap: 8 },
  legendDot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  legendLabel: { flex: 1, fontSize: 13 },
  legendValue: { fontSize: 13, color: "var(--ink-soft)" },
  listSection: { marginTop: 8 },
  listHeader: { fontWeight: 700, fontSize: 15, marginBottom: 10 },
  list: {
    background: "#fff",
    border: "1px solid var(--line)",
    borderRadius: 14,
    overflow: "hidden",
  },
  receiptRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "14px 18px",
    borderBottom: "1px solid var(--line)",
    textDecoration: "none",
    color: "var(--ink)",
  },
  rowDot: { width: 9, height: 9, borderRadius: 5, flexShrink: 0 },
  rowVendor: { margin: 0, fontWeight: 600, fontSize: 14 },
  rowMeta: { margin: "2px 0 0", fontSize: 12, color: "var(--ink-soft)" },
  rowAmount: { margin: 0, fontWeight: 600, fontSize: 14 },
};
