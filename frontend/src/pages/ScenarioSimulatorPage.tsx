import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { ScenarioForm } from "../components/scenarios/ScenarioForm";
import { ScenarioList } from "../components/scenarios/ScenarioList";
import { SupportedInputsList } from "../components/scenarios/SupportedInputsList";
import { Card } from "../components/ui/Card";
import { LoadingState } from "../components/feedback/LoadingState";
import { ErrorState } from "../components/feedback/ErrorState";
import { useScenarios } from "../hooks/useScenarios";
import { forecastsApi } from "../api/forecastsApi";
import { modelsApi } from "../api/modelsApi";
import { routePaths } from "../app/routePaths";
import type { ForecastRunListItem } from "../types/forecast";
import type { ModelListItem } from "../types/model";
import type { ScenarioListItem } from "../types/scenario";
import styles from "./pages.module.css";

const SUPPORTED_INPUTS = [
  "A completed baseline forecast run",
  "Scale multiplier (e.g. 1.1 for +10%)",
  "Additive delta (e.g. +100 units)",
];

export function ScenarioSimulatorPage() {
  const navigate = useNavigate();
  const { items, loading, error, create, remove } = useScenarios();
  const [runs, setRuns] = useState<ForecastRunListItem[]>([]);
  const [models, setModels] = useState<ModelListItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [history, nextModels] = await Promise.all([
          forecastsApi.list(),
          modelsApi.list(),
        ]);
        if (!cancelled) {
          setRuns(history.items);
          setModels(nextModels);
        }
      } catch (err) {
        if (!cancelled) {
          setFormError(err instanceof Error ? err.message : "Failed to load options");
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const onCreate = async (payload: Parameters<typeof create>[0]) => {
    setSubmitting(true);
    setFormError(null);
    try {
      await create(payload);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to create scenario");
    } finally {
      setSubmitting(false);
    }
  };

  const onDelete = async (scenario: ScenarioListItem) => {
    try {
      await remove(scenario.id);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to delete scenario");
    }
  };

  const onSelect = (scenario: ScenarioListItem) => {
    navigate(routePaths.scenarioCompare(scenario.id));
  };

  return (
    <AppShell>
      <div className={styles.container}>
        <PageHeader
          title="Scenario simulator"
          subtitle="Adjust a baseline forecast with simple assumptions"
        />
        {loading ? <LoadingState label="Loading scenarios..." /> : null}
        {error ? <ErrorState message={error} /> : null}
        {formError ? <ErrorState message={formError} /> : null}

        <div className={styles.grid}>
          <ScenarioForm
            runs={runs}
            models={models}
            submitting={submitting}
            onSubmit={onCreate}
          />
          <Card title="Supported inputs">
            <SupportedInputsList inputs={SUPPORTED_INPUTS} />
          </Card>
        </div>

        <ScenarioList items={items} onSelect={onSelect} onDelete={onDelete} />
      </div>
    </AppShell>
  );
}