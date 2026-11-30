import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { useAuth } from "../hooks/useAuth";
import { isNonEmpty } from "../lib/validators";
import { routePaths } from "../app/routePaths";
import { ErrorState } from "../components/feedback/ErrorState";
import { LoadingState } from "../components/feedback/LoadingState";
import styles from "./AccountSettingsPage.module.css";

export function AccountSettingsPage() {
  const { user, loading, updateName, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
    }
  }, [user]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSaved(false);
    if (!isNonEmpty(name)) {
      setError("Name must not be blank");
      return;
    }
    setSaving(true);
    try {
      await updateName(name);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const onLogout = async () => {
    await logout();
    navigate(routePaths.datasets);
  };

  if (loading) {
    return (
      <AppShell>
        <LoadingState label="Loading account..." />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className={styles.container}>
        <h1 className={styles.title}>Account settings</h1>
        {user ? <p className={styles.email}>{user.email}</p> : null}
        {error ? <ErrorState message={error} /> : null}
        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <label className={styles.field}>
            <span>Name</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={styles.input}
            />
          </label>
          <button type="submit" className={styles.submit} disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </button>
          {saved ? <p className={styles.saved}>Saved.</p> : null}
        </form>
        <button type="button" className={styles.logout} onClick={onLogout}>
          Logout
        </button>
      </div>
    </AppShell>
  );
}