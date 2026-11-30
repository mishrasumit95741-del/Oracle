import { useState } from "react";
import { Button } from "../ui/Button";
import { TextField } from "../ui/TextField";
import ui from "../ui/ui.module.css";
import { authApi } from "../../api/authApi";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setLoading(true);
    setError(null);
    setMessage(null);
    setToken(null);
    try {
      const response = await authApi.requestPasswordReset({ email });
      setMessage(response.message);
      setToken(response.token ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={ui.card} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <TextField
        label="Email"
        name="reset-email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Button onClick={submit} disabled={loading || email.trim() === ""}>
        {loading ? "Sending..." : "Request reset link"}
      </Button>
      {message ? <p style={{ margin: 0 }}>{message}</p> : null}
      {token ? (
        <p style={{ margin: 0, fontSize: 13 }}>
          Demo token (dev only): <code>{token}</code>
        </p>
      ) : null}
      {error ? <p style={{ margin: 0, color: "#991b1b" }}>{error}</p> : null}
    </div>
  );
}