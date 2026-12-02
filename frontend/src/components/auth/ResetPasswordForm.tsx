import { useState } from "react";
import { Button } from "../ui/Button";
import { TextField } from "../ui/TextField";
import ui from "../ui/ui.module.css";
import { authApi } from "../../api/authApi";

interface ResetPasswordFormProps {
  initialToken?: string;
}

export function ResetPasswordForm({ initialToken = "" }: ResetPasswordFormProps) {
  const [token, setToken] = useState(initialToken);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit =
    token.trim() !== "" && password.length >= 8 && password === confirm && !loading;

  const submit = async () => {
    setLoading(true);
    setError(null);
    try {
      await authApi.confirmPasswordReset({ token, new_password: password });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className={ui.card}>
        <p style={{ margin: 0 }}>Password updated. You can now log in with your new password.</p>
      </div>
    );
  }

  return (
    <div className={ui.card} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <TextField
        label="Reset token"
        name="reset-token"
        value={token}
        onChange={(event) => setToken(event.target.value)}
      />
      <TextField
        label="New password"
        name="reset-password"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <TextField
        label="Confirm password"
        name="reset-confirm"
        type="password"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
        error={confirm !== "" && confirm !== password ? "Passwords do not match" : null}
      />
      <Button onClick={submit} disabled={!canSubmit}>
        {loading ? "Saving..." : "Update password"}
      </Button>
      {error ? <p style={{ margin: 0, color: "#991b1b" }}>{error}</p> : null}
    </div>
  );
}