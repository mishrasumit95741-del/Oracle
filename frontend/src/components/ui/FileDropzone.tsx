import { useRef } from "react";
import styles from "./ui.module.css";

interface FileDropzoneProps {
  accept?: string;
  disabled?: boolean;
  onFile: (file: File) => void;
}

export function FileDropzone({ accept, disabled, onFile }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) {
      onFile(file);
    }
  };

  return (
    <div
      className={styles.dropzone}
      role="button"
      tabIndex={0}
      aria-disabled={disabled}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(event) => {
        if ((event.key === "Enter" || event.key === " ") && !disabled) {
          inputRef.current?.click();
        }
      }}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        if (!disabled) {
          handleFiles(event.dataTransfer.files);
        }
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        style={{ display: "none" }}
        onChange={(event) => handleFiles(event.target.files)}
      />
      <span>{disabled ? "Upload disabled" : "Click or drop a file to upload"}</span>
    </div>
  );
}