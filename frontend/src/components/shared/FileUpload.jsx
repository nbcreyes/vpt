import { useRef, useState } from "react";
import { Button } from "../ui/index.js";

const MIME_LABELS = {
  "application/pdf": "PDF",
  "image/jpeg": "JPEG",
  "image/png": "PNG",
  "image/webp": "WebP",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
};

export function FileUpload({ onUpload, accept, maxSizeMB = 10, loading, progress }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState(null);

  const acceptedTypes = accept ?? Object.keys(MIME_LABELS).join(",");
  const acceptedLabels = acceptedTypes
    .split(",")
    .map((m) => MIME_LABELS[m.trim()] ?? m)
    .join(", ");

  function handleFile(file) {
    setError(null);
    if (!file) return;

    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File exceeds ${maxSizeMB}MB limit`);
      return;
    }

    onUpload(file);
  }

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFile(e.dataTransfer.files[0]);
        }}
        style={{
          border: `2px dashed ${dragOver ? "var(--color-primary)" : "var(--color-border)"}`,
          borderRadius: "var(--radius-md)",
          padding: "32px 24px",
          textAlign: "center",
          cursor: loading ? "not-allowed" : "pointer",
          background: dragOver ? "var(--color-primary-light)" : "transparent",
          transition: "all 0.15s",
        }}
      >
        <div style={{ fontSize: "32px", marginBottom: "8px" }}>⬆</div>
        <p style={{ fontSize: "14px", fontWeight: 600, color: "var(--color-text)" }}>
          {loading ? "Uploading..." : "Drop file here or click to browse"}
        </p>
        <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: 4 }}>
          {acceptedLabels} — max {maxSizeMB}MB
        </p>

        {loading && progress > 0 && (
          <div style={{ marginTop: "12px" }}>
            <div
              style={{
                height: 4,
                background: "var(--color-border)",
                borderRadius: 2,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${progress}%`,
                  background: "var(--color-primary)",
                  transition: "width 0.2s",
                }}
              />
            </div>
            <p style={{ fontSize: 12, color: "var(--color-text-muted)", marginTop: 4 }}>
              {progress}%
            </p>
          </div>
        )}
      </div>

      {error && (
        <p style={{ fontSize: "12px", color: "var(--color-danger)", marginTop: 6 }}>
          {error}
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={acceptedTypes}
        style={{ display: "none" }}
        onChange={(e) => handleFile(e.target.files[0])}
      />
    </div>
  );
}