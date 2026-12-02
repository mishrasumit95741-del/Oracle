import { Link } from "react-router-dom";
import { Card } from "../ui/Card";
import { routePaths } from "../../app/routePaths";

export function QuickStartActions() {
  return (
    <Card title="Quick start">
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        <li>
          <Link style={{ color: "var(--color-primary)", textDecoration: "none" }} to={routePaths.datasets}>
            Upload a dataset →
          </Link>
        </li>
        <li>
          <Link style={{ color: "var(--color-primary)", textDecoration: "none" }} to={routePaths.forecasts}>
            Run a baseline forecast →
          </Link>
        </li>
        <li>
          <Link style={{ color: "var(--color-primary)", textDecoration: "none" }} to={routePaths.scenarios}>
            Simulate a scenario →
          </Link>
        </li>
        <li>
          <Link style={{ color: "var(--color-primary)", textDecoration: "none" }} to={routePaths.reports}>
            View reports →
          </Link>
        </li>
      </ul>
    </Card>
  );
}