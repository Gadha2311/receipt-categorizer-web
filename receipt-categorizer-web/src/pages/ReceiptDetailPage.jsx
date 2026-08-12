import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getReceiptById, updateReceipt, deleteReceipt } from "../services/database";

const CATEGORIES = [
  "Groceries",
  "Dining",
  "Transportation",
  "Utilities",
  "Shopping",
  "Entertainment",
  "Healthcare",
  "Other",
];

export default function ReceiptDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ vendor: "", date: "", total: "", category: "" });

  useEffect(() => {
    load();
  }, [id]);

  async function load() {
    const r = await getReceiptById(id);
    setReceipt(r);
    setForm({
      vendor: r.vendor || "",
      date: r.date || "",
      total: String(r.total || ""),
      category: r.category || "Other",
    });
  }

  async function save() {
    await updateReceipt(id, {
      vendor: form.vendor,
      date: form.date,
      total: parseFloat(form.total) || 0,
      category: form.category,
    });
    setEditMode(false);
    load();
  }

  async function remove() {
    if (!confirm("Delete this receipt? This can't be undone.")) return;
    await deleteReceipt(id);
    navigate("/");
  }

  if (!receipt) return null;

  return (
    <div style={styles.page}>
      <Link to="/" style={styles.back}>
        ← Ledger
      </Link>

      {receipt.imageDataUrl && (
        <img src={receipt.imageDataUrl} alt={receipt.vendor} style={styles.image} />
      )}

      <div style={styles.card}>
        {editMode ? (
          <>
            <Field label="Vendor" value={form.vendor} onChange={(v) => setForm({ ...form, vendor: v })} />
            <Field
              label="Date (YYYY-MM-DD)"
              value={form.date}
              onChange={(v) => setForm({ ...form, date: v })}
            />
            <Field
              label="Total"
              value={form.total}
              onChange={(v) => setForm({ ...form, total: v })}
              type="number"
            />

            <p style={styles.label}>Category</p>
            <div style={styles.categoryGrid}>
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setForm({ ...form, category: c })}
                  style={{
                    ...styles.chip,
                    ...(form.category === c ? styles.chipActive : {}),
                  }}
                >
                  {c}
                </button>
              ))}
            </div>

            <div style={styles.actions}>
              <button style={styles.primaryButton} onClick={save}>
                Save changes
              </button>
              <button style={styles.secondaryButton} onClick={() => setEditMode(false)}>
                Cancel
              </button>
            </div>
          </>
        ) : (
          <>
            <h1 style={styles.vendor}>{receipt.vendor}</h1>
            <p style={styles.meta}>
              {receipt.date} · {receipt.category}
            </p>
            <p className="mono" style={styles.total}>
              ${receipt.total?.toFixed(2)}
            </p>

            {receipt.items?.length > 0 && (
              <>
                <p style={styles.itemsHeader}>Items</p>
                {receipt.items.map((item) => (
                  <div key={item.id} style={styles.itemRow}>
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span className="mono">${item.price?.toFixed(2)}</span>
                  </div>
                ))}
              </>
            )}

            <div style={styles.actions}>
              <button style={styles.secondaryButton} onClick={() => setEditMode(true)}>
                Edit details
              </button>
              <button style={styles.deleteButton} onClick={remove}>
                Delete receipt
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text" }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <p style={styles.label}>{label}</p>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={styles.input}
      />
    </div>
  );
}

const styles = {
  page: { maxWidth: 560, margin: "0 auto", padding: "32px 20px 80px" },
  back: { fontSize: 13, color: "var(--ink-soft)", textDecoration: "none" },
  image: {
    width: "100%",
    maxHeight: 320,
    objectFit: "contain",
    background: "#000",
    borderRadius: 14,
    margin: "16px 0",
  },
  card: {
    background: "#fff",
    border: "1px solid var(--line)",
    borderRadius: 14,
    padding: 22,
  },
  vendor: { fontSize: 24, fontWeight: 700, margin: 0 },
  meta: { color: "var(--ink-soft)", margin: "6px 0 0", fontSize: 13 },
  total: { fontSize: 34, fontWeight: 600, color: "var(--stamp)", margin: "14px 0" },
  itemsHeader: { fontWeight: 700, fontSize: 14, margin: "20px 0 8px" },
  itemRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 13,
    padding: "6px 0",
    borderBottom: "1px solid var(--line)",
  },
  actions: { display: "flex", gap: 10, marginTop: 22 },
  primaryButton: {
    background: "var(--stamp)",
    color: "#fff",
    border: "none",
    padding: "11px 18px",
    borderRadius: 8,
    fontWeight: 600,
    fontSize: 13,
  },
  secondaryButton: {
    background: "transparent",
    color: "var(--stamp)",
    border: "1px solid var(--stamp)",
    padding: "11px 18px",
    borderRadius: 8,
    fontWeight: 600,
    fontSize: 13,
  },
  deleteButton: {
    background: "transparent",
    color: "#a03e3e",
    border: "none",
    padding: "11px 8px",
    fontWeight: 600,
    fontSize: 13,
  },
  label: { fontSize: 12, color: "var(--ink-soft)", margin: "0 0 5px", fontWeight: 600 },
  input: {
    width: "100%",
    border: "1px solid var(--line)",
    borderRadius: 8,
    padding: "10px 12px",
    fontSize: 14,
  },
  categoryGrid: { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 },
  chip: {
    border: "1px solid var(--line)",
    background: "var(--paper-dim)",
    borderRadius: 20,
    padding: "7px 14px",
    fontSize: 12,
    color: "var(--ink)",
  },
  chipActive: { background: "var(--stamp)", color: "#fff", borderColor: "var(--stamp)" },
};
