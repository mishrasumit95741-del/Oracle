import { Link, useSearchParams } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { ResetPasswordForm } from "../components/auth/ResetPasswordForm";
import { routePaths } from "../app/routePaths";
import styles from "./pages.module.css";

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  return (
    <AppShell>
      <div className={styles.container} style={{ maxWidth: 480 }}>
        <PageHeader title="Reset password" subtitle="Choose a new password" />
        <ResetPasswordForm initialToken={token} />
        <Link className={styles.link} to={routePaths.forgotPassword}>
          Request another token →
        </Link>
      </div>
    </AppShell>
  );
}