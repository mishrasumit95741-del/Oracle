import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { AssumptionsSideBySide } from "../components/scenarios/AssumptionsSideBySide";
import { ScenarioDifferenceTable } from "../components/scenarios/ScenarioDifferenceTable";
import { ScenarioOverlayChart } from "../components/charts/ScenarioOverlayChart";
import { DifferenceChart } from "../components/charts/DifferenceChart";
import { LoadingState } from "../components/feedback/LoadingState";
import { ErrorState } from "../components/feedback/ErrorState";
import { scenariosApi } from "../api/scenariosApi";
import { routePaths } from "../app/routePaths";
import type { ScenarioComparison, ScenarioDetail } from "../types/scenario";
import styles from "./pages.module.css";

export function ScenarioComparisonPage() {
  const { scenarioId = "" } = useParams();
  const [detail, setDetail] = useState<ScenarioDetail | null>(null);
  const [comparison, setComparison] = useState<ScenarioComparison | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [nextDetail, nextComparison] = await Promise.all([
          scenariosApi.get(scenarioId),
          scenariosApi.compare(scenarioId),
        ]);
        if (!cancelled) {
          setDetail(nextDetail);
          setComparison(nextComparison);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load comparison");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [scenarioId]);

  return (
    <AppShell>
      <div className={styles.container}>
        <PageHeader
          title="Scenario comparison"
          subtitle={detail?.name}
          actions={
            <Link className={styles.link} to={routePaths.scenarios}>
              ← All scenarios
            </Link>
          }
        />
        {loading ? <LoadingState label="Loading comparison..." /> : null}
        {error ? <ErrorState message={error} /> : null}

        {detail ? (
          <AssumptionsSideBySide
            assumptions={detail.assumptions_json}
            summary={detail.result_summary}
          />
        ) : null}

        {comparison ? (
          <>
            <ScenarioOverlayChart points={comparison.points} />
            <DifferenceChart points={comparison.points} />
            <ScenarioDifferenceTable
              points={comparison.points}
              meanAbsolute={comparison.mean_absolute_diff}
              meanPercentage={comparison.mean_percentage_diff}
            />
          </>
        ) : null}
      </div>
    </AppShell>
  );
}