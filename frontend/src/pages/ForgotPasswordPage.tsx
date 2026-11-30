import { Link } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { ForgotPasswordForm } from "../components/auth/ForgotPasswordForm";
import { routePaths } from "../app/routePaths";
import styles from "./pages.module.css";

export function ForgotPasswordPage() {
  return (
    <AppShell>
      <div className={styles.container} style={{ maxWidth: 480 }}>
        <PageHeader title="Forgot password" subtitle="Request a reset token" />
        <ForgotPasswordForm />
        <Link className={styles.link} to={routePaths.landing}>
          ← Back to sign in
        </Link>
      </div>
    </AppShell>
  );
}