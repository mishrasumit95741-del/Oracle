import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ErrorState } from "../feedback/ErrorState";
import { UploadProgress } from "./UploadProgress";
import styles from "./DatasetUploadForm.module.css";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

interface DatasetUploadFormProps {
  onUpload: (file: File) => Promise<unknown>;
}

export function DatasetUploadForm({ onUpload }: DatasetUploadFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const onSelect = (event: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setSuccess(null);
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    if (!file) {
      setError("Select a CSV file to upload");
      return;
    }
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Only CSV files are accepted");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError("File exceeds the 10 MB limit");
      return;
    }
    if (file.size === 0) {
      setError("File is empty");
      return;
    }
    setUploading(true);
    try {
      await onUpload(file);
      setSuccess(`Uploaded ${file.name}`);
      setFile(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <h2 className={styles.title}>Upload CSV dataset</h2>
      {error ? <ErrorState message={error} /> : null}
      <label className={styles.field}>
        <span>CSV file</span>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={onSelect}
          className={styles.input}
        />
      </label>
      {file ? (
        <p className={styles.selected}>
          Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
        </p>
      ) : null}
      {uploading ? <UploadProgress label="Uploading dataset..." /> : null}
      <button type="submit" className={styles.submit} disabled={uploading}>
        {uploading ? "Uploading..." : "Upload"}
      </button>
      {success ? <p className={styles.success}>{success}</p> : null}
    </form>
  );
}