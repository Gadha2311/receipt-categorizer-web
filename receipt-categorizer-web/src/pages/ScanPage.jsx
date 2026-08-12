import React, { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { extractReceiptData, fileToDataUrl } from "../services/geminiService";
import { saveReceipt } from "../services/database";

export default function ScanPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [extracted, setExtracted] = useState(null);
  const [error, setError] = useState(null);

  async function handleFileSelected(e) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setError(null);
    setExtracted(null);
    const dataUrl = await fileToDataUrl(selected);
    setImagePreview(dataUrl);
    runExtraction(selected);
  }

  async function runExtraction(selectedFile) {
    setLoading(true);
    setError(null);
    const result = await extractReceiptData(selectedFile);
    setLoading(false);

    if (result.success) {
      setExtracted(result.data);
    } else {
      setError(result.error);
    }
  }

  async function handleSave() {
    const id = await saveReceipt(extracted, imagePreview);
    navigate(`/receipt/${id}`);
  }

  function reset() {
    setFile(null);
    setImagePreview(null);
    setExtracted(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div style={styles.page}>
      <Link to="/" style={styles.back}>
        ← Ledger
      </Link>
      <h1 style={styles.h1}>Scan a receipt</h1>

      {!imagePreview && (
        <div style={styles.dropzone}>
          <p style={styles.dropzoneText}>Take a photo or upload a receipt image</p>
          <button style={styles.primaryButton} onClick={() => fileInputRef.current?.click()}>
            Choose image
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelected}
            style={{ display: "none" }}
          />
          <p style={styles.hint}>On mobile browsers, this opens your camera directly.</p>
        </div>
      )}

      {imagePreview && (
        <div style={styles.previewWrap}>
          <img src={imagePreview} alt="Receipt preview" style={styles.previewImg} />
        </div>
      )}

      {loading && (
        <div style={styles.loadingBox}>
          <div style={styles.spinner} />
          <p style={styles.loadingText}>Reading receipt with Gemini…</p>
        </div>
      )}

      {error && (
        <div style={styles.errorBox}>
          <p style={styles.errorText}>{error}</p>
          <button style={styles.secondaryButton} onClick={reset}>
            Try again
          </button>
        </div>
      )}

      {extracted && (
        <div style={styles.resultCard}>
          <p style={styles.resultTitle}>Extracted details</p>

          <Row label="Vendor" value={extracted.vendor} />
          <Row label="Date" value={extracted.date} />
          <Row label="Total" value={`$${extracted.total}`} />
          <Row label="Category" value={extracted.category} />
          <Row label="Confidence" value={extracted.confidence} />

          {extracted.items?.length > 0 && (
            <>
              <p style={styles.itemsHeader}>Items ({extracted.items.length})</p>
              {extracted.items.map((item, i) => (
                <div key={i} style={styles.itemRow}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="mono">${item.price}</span>
                </div>
              ))}
            </>
          )}

          <div style={styles.actions}>
            <button style={styles.primaryButton} onClick={handleSave}>
              Save receipt
            </button>
            <button style={styles.secondaryButton} onClick={reset}>
              Scan another
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div style={styles.row}>
      <span style={styles.rowLabel}>{label}</span>
      <span className="mono" style={styles.rowValue}>
        {String(value ?? "—")}
      </span>
    </div>
  );
}

const styles = {
  page: { maxWidth: 560, margin: "0 auto", padding: "32px 20px 80px" },
  back: { fontSize: 13, color: "var(--ink-soft)", textDecoration: "none" },
  h1: { fontSize: 28, margin: "12px 0 24px", fontWeight: 700 },
  dropzone: {
    border: "1px dashed var(--line)",
    borderRadius: 14,
    padding: "48px 24px",
    textAlign: "center",
    background: "var(--paper-dim)",
  },
  dropzoneText: { margin: "0 0 16px", color: "var(--ink-soft)", fontSize: 14 },
  hint: { marginTop: 14, fontSize: 12, color: "var(--ink-soft)" },
  primaryButton: {
    background: "var(--stamp)",
    color: "#fff",
    border: "none",
    padding: "12px 22px",
    borderRadius: 8,
    fontWeight: 600,
    fontSize: 14,
  },
  secondaryButton: {
    background: "transparent",
    color: "var(--stamp)",
    border: "1px solid var(--stamp)",
    padding: "12px 22px",
    borderRadius: 8,
    fontWeight: 600,
    fontSize: 14,
  },
  previewWrap: {
    borderRadius: 14,
    overflow: "hidden",
    border: "1px solid var(--line)",
    marginBottom: 20,
    maxHeight: 360,
  },
  previewImg: { width: "100%", display: "block", objectFit: "contain", maxHeight: 360, background: "#000" },
  loadingBox: { display: "flex", flexDirection: "column", alignItems: "center", padding: 40, gap: 12 },
  spinner: {
    width: 28,
    height: 28,
    border: "3px solid var(--line)",
    borderTopColor: "var(--stamp)",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  loadingText: { color: "var(--ink-soft)", fontSize: 14, margin: 0 },
  errorBox: {
    background: "#fbeae6",
    border: "1px solid var(--stamp)",
    borderRadius: 10,
    padding: 16,
    marginTop: 12,
  },
  errorText: { color: "var(--stamp)", fontSize: 14, margin: "0 0 12px" },
  resultCard: {
    background: "#fff",
    border: "1px solid var(--line)",
    borderRadius: 14,
    padding: 20,
    marginTop: 20,
  },
  resultTitle: { fontWeight: 700, fontSize: 16, margin: "0 0 12px" },
  row: {
    display: "flex",
    justifyContent: "space-between",
    padding: "7px 0",
    borderBottom: "1px solid var(--line)",
    fontSize: 14,
  },
  rowLabel: { color: "var(--ink-soft)" },
  rowValue: { fontWeight: 600 },
  itemsHeader: { fontWeight: 700, fontSize: 13, margin: "16px 0 8px" },
  itemRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 13,
    padding: "5px 0",
    borderBottom: "1px solid var(--line)",
  },
  actions: { display: "flex", gap: 10, marginTop: 20 },
};

// keyframes need a real stylesheet — inject once
if (typeof document !== "undefined" && !document.getElementById("spin-kf")) {
  const style = document.createElement("style");
  style.id = "spin-kf";
  style.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
  document.head.appendChild(style);
}
