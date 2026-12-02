import { useState } from "react";
import { Button } from "../ui/Button";
import { reportsApi, downloadBlob } from "../../api/reportsApi";

interface ReportExportButtonsProps {
  runId: string;
}

export function ReportExportButtons({ runId }: ReportExportButtonsProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    setLoading(true);
    setError(null);
    try {
      const blob = await reportsApi.exportCsv(runId);
      downloadBlob(blob, `forecast-${runId}.csv`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <Button onClick={handleExport} disabled={loading}>
        {loading ? "Exporting..." : "Export CSV"}
      </Button>
      {error ? <span style={{ color: "#991b1b", fontSize: 13 }}>{error}</span> : null}
    </div>
  );
}