import { Link } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { routePaths } from "../app/routePaths";

export function NotFoundPage() {
  return (
    <AppShell>
      <div style={{ textAlign: "center", padding: "48px 0" }}>
        <h1>404</h1>
        <p>Page not found.</p>
        <Link to={routePaths.landing}>Back to home</Link>
      </div>
    </AppShell>
  );
}