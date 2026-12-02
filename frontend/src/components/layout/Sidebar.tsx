import { Link } from "react-router-dom";
import { routePaths } from "../../app/routePaths";

const LINKS = [
  { to: routePaths.dashboard, label: "Dashboard" },
  { to: routePaths.datasets, label: "Datasets" },
  { to: routePaths.forecasts, label: "Forecast" },
  { to: routePaths.forecastHistory, label: "History" },
  { to: routePaths.scenarios, label: "Scenarios" },
  { to: routePaths.reports, label: "Reports" },
  { to: routePaths.account, label: "Account" },
];

export function Sidebar() {
  return (
    <nav
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        minWidth: 160,
        borderRight: "1px solid var(--color-border)",
        paddingRight: 12,
      }}
    >
      {LINKS.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          style={{ color: "var(--color-primary)", textDecoration: "none", fontSize: 14 }}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}