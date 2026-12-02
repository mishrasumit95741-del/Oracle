import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { authApi } from "../api/authApi";
import { routePaths } from "../app/routePaths";
import { Button } from "../components/ui/Button";
import { Input, Label } from "../components/ui/FormField";
import { Card } from "../components/ui/Card";
import { DEMO_MODE, DEMO_CREDENTIALS } from "../demo/demoMode";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginForm) => {
    setSubmitError(null);
    setIsLoading(true);
    try {
      if (DEMO_MODE) {
        await new Promise((r) => setTimeout(r, 600));
        navigate(routePaths.dashboard);
        return;
      }
      await authApi.login({ email: data.email, password: data.password });
      navigate(routePaths.dashboard);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Login failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-oracle-bg items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <Card className="p-8 md:p-10 shadow-2xl border-oracle-border/60">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-oracle-primary to-oracle-cyan flex items-center justify-center text-white font-bold mx-auto mb-4 shadow-lg shadow-oracle-primary/25">
              O
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
            <p className="text-sm text-oracle-muted mt-2">
              Sign in to access your forecasting workspace
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" required>
                Email address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-oracle-muted" />
                <Input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  className="pl-10"
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-oracle-danger flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" /> {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" required>
                  Password
                </Label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-xs text-oracle-muted hover:text-oracle-text transition-colors p-1"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-oracle-muted" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="pl-10"
                  {...register("password")}
                />
              </div>
              {errors.password && (
                <p className="text-xs text-oracle-danger flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" /> {errors.password.message}
                </p>
              )}
            </div>

            {submitError ? (
              <div className="rounded-lg border border-oracle-danger/30 bg-oracle-danger/10 p-3 text-xs text-oracle-danger">
                <AlertCircle className="mr-1.5 h-4 w-4" /> {submitError}
              </div>
            ) : null}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full shadow-lg shadow-oracle-primary/25"
            >
              {isLoading ? (
                <>
                  <span className="flex items-center gap-2">
                    Signing in<span className="animate-pulse">.</span>
                  </span>
                </>
              ) : (
                <span className="flex items-center gap-2">
                  Sign in <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-oracle-border/50">
            <p className="text-xs text-oracle-muted text-center mb-4">
              Don't have an account?{" "}
              <Link
                to={routePaths.register}
                className="text-oracle-primary hover:text-oracle-cyan font-medium"
              >
                Create an account
              </Link>
            </p>
            <div className="bg-oracle-card/50 border border-oracle-border/40 rounded-lg p-4 text-xs text-oracle-muted">
              <p className="font-medium text-oracle-text mb-1">Demo credentials</p>
              <p className="flex items-center gap-1 font-mono text-[11px]">
                <span className="text-oracle-dim">Email:</span>{" "}
                <span className="text-oracle-text">{DEMO_CREDENTIALS.email}</span>
              </p>
              <p className="flex items-center gap-1 font-mono text-[11px]">
                <span className="text-oracle-dim">Password:</span>{" "}
                <span className="text-oracle-text">{DEMO_CREDENTIALS.password}</span>
              </p>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
