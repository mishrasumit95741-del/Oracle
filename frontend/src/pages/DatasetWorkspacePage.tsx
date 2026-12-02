import { useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { DatasetUploadForm } from "../components/datasets/DatasetUploadForm";
import { DatasetList } from "../components/datasets/DatasetList";
import { DeleteDatasetDialog } from "../components/datasets/DeleteDatasetDialog";
import { useDatasets } from "../hooks/useDatasets";
import type { DatasetListItem } from "../api/datasetsApi";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Upload, TrendingUp, Database, Clock } from "lucide-react";
import { routePaths } from "../app/routePaths";

export function DatasetWorkspacePage() {
  const { datasets, loading, error, upload, remove } = useDatasets();
  const [pendingDelete, setPendingDelete] = useState<DatasetListItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await remove(pendingDelete.id);
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell>
      <div className="flex flex-col gap-8">
        <PageHeader
          title="Datasets"
          subtitle="Manage your data sources for forecasting"
          actions={
            <div className="flex items-center gap-3">
              <Button
                asChild
                variant="primary"
                size="lg"
                className="shadow-lg shadow-oracle-primary/25"
              >
                <a href={routePaths.datasets} className="w-full flex items-center justify-center gap-2">
                  <Upload className="h-4 w-4" /> Upload Dataset
                </a>
              </Button>
            </div>
          }
        />

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-xl border border-oracle-border/30 bg-oracle-panel/50"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-oracle-muted uppercase tracking-wider">
                  Total Datasets
                </p>
                <p className="text-3xl font-bold text-oracle-text">{datasets.length}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-oracle-blue/10 flex items-center justify-center text-oracle-blue">
                <Database className="h-5 w-5" />
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 rounded-xl border border-oracle-border/30 bg-oracle-panel/50"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-oracle-muted uppercase tracking-wider">
                  Total Rows
                </p>
                <p className="text-3xl font-bold text-oracle-text">
                  {datasets.reduce((sum, d) => sum + (d.size ?? 0), 0).toLocaleString()}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-oracle-cyan/10 flex items-center justify-center text-oracle-cyan">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-xl border border-oracle-border/30 bg-oracle-panel/50"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-oracle-muted uppercase tracking-wider">
                  Avg Size
                </p>
                <p className="text-3xl font-bold text-oracle-text">
                  {datasets.length > 0
                    ? ((datasets.reduce((sum, d) => sum + (d.size ?? 0), 0) / datasets.length) / 1024).toFixed(1) + " KB"
                    : "—"}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-oracle-violet/10 flex items-center justify-center text-oracle-violet">
                <Clock className="h-5 w-5" />
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-6 rounded-xl border border-oracle-border/30 bg-oracle-panel/50"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-oracle-muted uppercase tracking-wider">
                  Ready for Forecast
                </p>
                <p className="text-3xl font-bold text-oracle-text">{datasets.length}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-oracle-success/10 flex items-center justify-center text-oracle-success">
                <Badge variant="success" className="text-[10px]">Active</Badge>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Upload + List */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="Upload New Dataset" padded={false} className="lg:col-span-1">
            <div className="p-6">
              <DatasetUploadForm onUpload={upload} />
            </div>
          </Card>
          <Card title="Your Datasets" padded={false} className="lg:col-span-2">
            <div className="p-6">
              <DatasetList
                datasets={datasets}
                loading={loading}
                error={error}
                onRequestDelete={setPendingDelete}
              />
            </div>
          </Card>
        </div>

        <DeleteDatasetDialog
          open={pendingDelete !== null}
          datasetName={pendingDelete?.name ?? ""}
          loading={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      </div>
    </AppShell>
  );
}
