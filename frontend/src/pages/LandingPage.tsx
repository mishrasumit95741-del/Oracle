import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Zap,
  BarChart3,
  Cpu,
  TrendingUp,
  ArrowRight,
  Percent,
  Upload,
} from "lucide-react";
import { routePaths } from "../app/routePaths";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useAuth } from "../hooks/useAuth";

const heroStats = [
  { label: "Models", value: "Naive & Seasonal", sub: "Baseline benchmarks" },
  { label: "Metrics", value: "MAE · RMSE · MAPE", sub: "Evaluation suite" },
  { label: "Horizon", value: "Configurable", sub: "Steps ahead" },
  { label: "Scenarios", value: "What-if", sub: "Baseline comparison" },
];

const capabilities = [
  {
    title: "Dataset Upload & Validation",
    description:
      "Upload CSV demand data, map columns, and review a full data-quality report before forecasting.",
    icon: Upload,
  },
  {
    title: "Guided Forecasting",
    description:
      "Select a dataset, choose a baseline model, set the horizon, and launch a background forecast job.",
    icon: BarChart3,
  },
  {
    title: "Actual vs Predicted",
    description:
      "Interactive charts compare historical actuals against predictions, with uncertainty intervals where available.",
    icon: TrendingUp,
  },
  {
    title: "Scenario Simulation",
    description:
      "Adjust supported assumptions and compare alternative scenarios against the baseline forecast.",
    icon: SlidersHorizontalIcon,
  },
  {
    title: "Model Intelligence",
    description:
      "View model details, feature importance, and explainability for every forecast run.",
    icon: Cpu,
  },
  {
    title: "Reports & Export",
    description:
      "Generate CSV and PDF reports with provenance, metrics, caveats, and limitations.",
    icon: FileTextIcon,
  },
];

const howItWorks = [
  { step: 1, title: "Upload data", description: "Import your historical electricity demand CSV." },
  { step: 2, title: "Validate & map", description: "Review quality, map timestamp and target columns." },
  { step: 3, title: "Train & forecast", description: "Pick a baseline model and horizon; launch the job." },
  { step: 4, title: "Simulate scenarios", description: "Test what-if assumptions against baseline." },
  { step: 5, title: "Export report", description: "Download CSV/PDF with metrics and caveats." },
];

function SlidersHorizontalIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M3 4h16M3 8h16m-7 8h7m-7 0h7m-3 11h-2m0 0H9m12 0h-2"
      />
    </svg>
  );
}

function FileTextIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  );
}

export function LandingPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    if (loading || user) {
      navigate(routePaths.dashboard);
      return;
    }
    navigate(routePaths.login);
  };

  return (
    <div className="flex flex-col min-h-screen bg-oracle-bg text-oracle-text selection:bg-oracle-primary/30">
      <nav className="sticky top-0 z-40 border-b border-oracle-border/50 bg-oracle-bg/80 backdrop-blur-md">
        <div className="flex items-center justify-between px-6 py-4">
          <Link to={routePaths.landing} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-oracle-primary to-oracle-cyan flex items-center justify-center text-white font-bold shadow-lg shadow-oracle-primary/25">
              O
            </div>
            <span className="font-bold text-xl tracking-tight">ORACLE</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              to={routePaths.login}
              className="rounded-lg px-4 py-2 text-sm font-medium text-oracle-muted hover:text-oracle-text transition-colors"
            >
              Sign in
            </Link>
            <Button asChild size="lg">
              <Link to={routePaths.login} className="w-full">
                Get Started
              </Link>
            </Button>
          </div>
        </div>
      </nav>

      <main className="flex-1 relative overflow-hidden">
        <section className="relative px-6 py-12 lg:px-8 lg:py-24 overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%_,rgba(59,130,246,0.10),transparent_70%)]" />
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-6xl mx-auto text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-oracle-border/50 bg-oracle-card/50 px-3 py-1 text-xs font-medium text-oracle-cyan/90 backdrop-blur">
              <span className="relative flex h-1.5 w-1.5 rounded-full bg-oracle-cyan animate-pulse" />
              AI-Powered Predictive Intelligence
            </span>
            <h1 className="mt-6 text-5xl md:text-7xl font-bold tracking-tight text-oracle-text text-balance">
              Predict <span className="text-transparent bg-clip-text bg-gradient-to-r from-oracle-primary via-oracle-cyan to-oracle-violet">Tomorrow.</span>{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-oracle-primary via-oracle-cyan to-oracle-violet">Understand Today.</span>
            </h1>
            <p className="mt-6 text-lg md:text-xl text-oracle-muted max-w-2xl mx-auto leading-relaxed">
              Upload historical electricity demand data, train baseline forecasting models, and explore
              what-if scenarios with interactive uncertainty-aware analytics.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Button size="lg" className="shadow-lg shadow-oracle-primary/25" onClick={handleGetStarted}>
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button variant="outline" size="lg" onClick={() => navigate(routePaths.landing)}>
                Explore Platform
              </Button>
            </div>
            <div className="mt-12 flex items-center justify-center gap-6 px-4">
              {heroStats.map((stat) => (
                <div key={stat.label} className="flex flex-col items-center gap-1">
                  <span className="text-2xl font-bold text-oracle-text">{stat.value}</span>
                  <span className="text-xs text-oracle-muted tracking-wide uppercase">{stat.label}</span>
                  <span className="text-[10px] text-oracle-dim">{stat.sub}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="mt-16 relative mx-auto max-w-5xl px-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="rounded-2xl border border-oracle-border bg-oracle-card shadow-xl p-1 md:p-8"
            >
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-oracle-text">Live forecast preview</h3>
                  <p className="text-sm text-oracle-muted mt-1">
                    Sample electricity demand: actuals vs. seasonal-naive baseline.
                  </p>
                </div>
                <ForecastPreviewChart />
              </div>
            </motion.div>
          </div>
        </section>

        <CapabilitiesSection />
        <HowItWorksSection />
        <ForecastWorkflowSection />
        <ScenarioSection />
        <ModelIntelligenceSection />
        <DisclaimerSection />
      </main>

      <footer className="border-t border-oracle-border/50 bg-oracle-panel py-12">
        <div className="px-6 mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-oracle-border/40 pb-8">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-oracle-primary to-oracle-cyan flex items-center justify-center text-white font-bold">
                O
              </div>
              <span className="font-bold text-oracle-text">ORACLE</span>
            </div>
            <p className="text-xs text-oracle-muted">
              Academic decision-support prototype. Not for operational grid decisions.
            </p>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-6">
            <div className="flex items-center gap-6 text-xs text-oracle-muted">
              <a
                href="/"
                className="hover:text-oracle-text transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                Documentation
              </a>
              <a
                href="/"
                className="hover:text-oracle-text transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                Privacy
              </a>
              <a
                href="/"
                className="hover:text-oracle-text transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                Terms
              </a>
            </div>
            <div className="flex items-center gap-4 text-xs text-oracle-dim">
              <span>v1.0.0 · MVP</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function CapabilitiesSection() {
  return (
    <section className="px-6 py-20 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight">Platform capabilities</h2>
          <p className="mt-4 text-lg text-oracle-muted">
            Everything you need to go from raw CSV to production-ready forecasts.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {capabilities.map((cap) => (
            <motion.div
              key={cap.title}
              whileHover={{ y: -6 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="group rounded-xl border border-oracle-border bg-oracle-card p-6 hover:border-oracle-primary/40 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-oracle-primary/10 text-oracle-primary flex items-center justify-center mb-4 group-hover:bg-oracle-primary/20 transition-colors">
                <cap.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-oracle-text mb-2">{cap.title}</h3>
              <p className="text-sm text-oracle-muted leading-relaxed">{cap.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section className="px-6 py-20 lg:px-8 bg-oracle-panel/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight">How ORACLE works</h2>
          <p className="mt-4 text-lg text-oracle-muted">
            A guided workflow from data to decision support.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {howItWorks.map((step) => (
            <motion.div
              key={step.step}
              whileHover={{ y: -4 }}
              className="flex flex-col items-center gap-4 rounded-xl p-6 border border-oracle-border bg-oracle-card"
            >
              <div className="w-10 h-10 rounded-full border border-oracle-primary bg-oracle-primary/10 text-oracle-primary flex items-center justify-center font-bold text-lg">
                {step.step}
              </div>
              <h3 className="text-lg font-semibold text-oracle-text">{step.title}</h3>
              <p className="text-sm text-oracle-muted text-center leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ForecastWorkflowSection() {
  return (
    <section className="px-6 py-20 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight">Forecasting workflow</h2>
          <p className="mt-4 text-lg text-oracle-muted">
            From import to insight in five steps.
          </p>
        </div>
        <div className="relative flex flex-col md:flex-row items-start gap-8">
          {howItWorks.map((step, idx) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="flex-1 min-w-[200px]"
            >
              <Card padded={false} className="border-oracle-border/50">
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-oracle-card border border-oracle-border flex items-center justify-center text-oracle-muted font-medium">
                      {step.step}
                    </div>
                    <h3 className="text-lg font-semibold text-oracle-text">{step.title}</h3>
                  </div>
                  <p className="text-sm text-oracle-muted leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </Card>
            </motion.div>
          ))}
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 hidden md:block w-1 h-full bg-oracle-border/50" />
        </div>
      </div>
    </section>
  );
}

function ScenarioSection() {
  return (
    <section className="px-6 py-20 lg:px-8 bg-oracle-panel/30">
      <div className="max-w-5xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col gap-4"
          >
            <h2 className="text-3xl font-bold tracking-tight">Scenario simulation</h2>
            <p className="text-lg text-oracle-muted leading-relaxed">
              Compare a baseline forecast against alternative assumptions. Adjust temperature,
              industrial activity, and calendar inputs to see how demand would change.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-oracle-muted">
              <li className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-oracle-primary" />
                Only model-supported inputs exposed
              </li>
              <li className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-oracle-primary" />
                Absolute and relative difference vs. baseline
              </li>
              <li className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-oracle-primary" />
                Out-of-training-range warnings
              </li>
            </ul>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl border border-oracle-border bg-oracle-card shadow-xl p-1 md:p-8"
          >
            <h3 className="text-lg font-semibold text-oracle-text mb-3">Baseline vs. Scenario</h3>
            <ScenarioPreviewChart />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function ModelIntelligenceSection() {
  return (
    <section className="px-6 py-20 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight">Model intelligence</h2>
          <p className="mt-4 text-lg text-oracle-muted">
            Transparent, auditable forecasts with full explainability.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <Cpu className="h-5 w-5 text-oracle-violet" />
              <h3 className="text-lg font-semibold text-oracle-text">Baseline & ML models</h3>
            </div>
            <p className="text-sm text-oracle-muted">
              Seasonal-naive and naive baselines provide interpretable benchmarks for every run.
            </p>
            <div className="flex items-center gap-3 mt-4">
              <Percent className="h-5 w-5 text-oracle-cyan" />
              <h3 className="text-lg font-semibold text-oracle-text">Evaluation metrics</h3>
            </div>
            <p className="text-sm text-oracle-muted">
              MAE, RMSE, and MAPE reported on chronological train/validation/test splits.
            </p>
          </div>
          <div className="rounded-2xl border border-oracle-border bg-oracle-card shadow-xl p-6">
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "MAE", value: "Mean Absolute Error", color: "oracle-primary" },
                { label: "RMSE", value: "Root Mean Squared Error", color: "oracle-cyan" },
                { label: "MAPE", value: "Mean Absolute Pct. Error", color: "oracle-violet" },
                { label: "Interval", value: "Prediction coverage", color: "oracle-success" },
              ].map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg border border-oracle-border/50 bg-oracle-panel p-4"
                >
                  <span className="text-xs font-medium text-oracle-dim uppercase tracking-wider">
                    {m.label}
                  </span>
                  <p className="text-lg font-semibold text-oracle-text">{m.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DisclaimerSection() {
  return (
    <section className="px-6 py-20 lg:px-8 border-t border-oracle-border/50">
      <div className="max-w-3xl mx-auto">
        <Card elevated={false} className="border-oracle-border/50 bg-oracle-panel/50 p-8">
          <h3 className="text-sm font-semibold text-oracle-violet tracking-wide uppercase mb-3">
            Responsible AI
          </h3>
          <p className="text-sm text-oracle-muted leading-relaxed">
            ORACLE is an academic decision-support prototype. Forecasts are model-based estimates,
            not guarantees, and must not be used as the sole basis for operational power-grid
            decisions. Scenario results show associations under alternative assumptions — they do
            not prove causation. Always review uncertainty, caveats, and data provenance before
            acting on a forecast.
          </p>
        </Card>
      </div>
    </section>
  );
}

function ForecastPreviewChart() {
  const points = [];
  const now = Date.now();
  for (let i = 0; i < 48; i++) {
    const t = now - (47 - i) * 3600 * 1000;
    const base = 120 + 20 * Math.sin((i / 48) * Math.PI * 2) + 10 * Math.sin((i / 24) * Math.PI * 4);
    const noise = (Math.random() - 0.5) * 6;
    points.push({ t, actual: Math.round((base + noise) * 10) / 10 });
  }
  const future = [];
  for (let i = 0; i < 12; i++) {
    const t = now + (i + 1) * 3600 * 1000;
    const base = 120 + 20 * Math.sin(((48 + i) / 48) * Math.PI * 2) + 10 * Math.sin(((48 + i) / 24) * Math.PI * 4);
    future.push({ t, predicted: Math.round(base * 10) / 10 });
  }
  return (
    <div className="w-full h-48 md:h-64 rounded-xl border border-oracle-border bg-oracle-panel p-4 relative overflow-hidden">
      <svg className="w-full h-full" role="img" aria-label="Forecast preview">
        <defs>
          <linearGradient id="grad-actual" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="grad-pred" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polyline
          fill="none"
          stroke="#3B82F6"
          strokeWidth="2"
          points={points.map((p) => `${p.t},${300 - (p.actual - 90) * 2}`).join(" ")}
        />
        <polyline
          fill="none"
          stroke="#22D3EE"
          strokeWidth="2"
          strokeDasharray="6 4"
          points={future.map((p) => `${p.t},${300 - (p.predicted - 90) * 2}`).join(" ")}
        />
      </svg>
      <div className="absolute bottom-2 right-2 flex gap-2">
        <span className="flex items-center gap-1 text-[10px] text-oracle-muted"><span className="w-2 h-2 rounded-full bg-blue-500" /> Actual</span>
        <span className="flex items-center gap-1 text-[10px] text-oracle-muted"><span className="w-2 h-2 rounded-full bg-cyan-400" /> Predicted</span>
      </div>
    </div>
  );
}

function ScenarioPreviewChart() {
  const points = [];
  const now = Date.now();
  for (let i = 0; i < 24; i++) {
    const t = now - (23 - i) * 3600 * 1000;
    const base = 130 + 15 * Math.sin((i / 24) * Math.PI * 2);
    points.push({ t, baseline: Math.round((base + (Math.random() - 0.5) * 4) * 10) / 10 });
  }
  const scenario = [];
  for (let i = 0; i < 12; i++) {
    const t = now + (i + 1) * 3600 * 1000;
    const base = 130 + 15 * Math.sin(((24 + i) / 24) * Math.PI * 2);
    scenario.push({ t, baseline: Math.round(base * 10) / 10, scenario: Math.round((base + 8) * 10) / 10 });
  }
  return (
    <div className="w-full h-48 md:h-64 rounded-xl border border-oracle-border bg-oracle-panel p-4 relative overflow-hidden">
      <svg className="w-full h-full" role="img" aria-label="Scenario comparison">
        <polyline
          fill="none"
          stroke="#3B82F6"
          strokeWidth="2"
          points={points.map((p) => `${p.t},${300 - (p.baseline - 100) * 2.5}`).join(" ")}
        />
        <polyline
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2"
          strokeDasharray="6 4"
          points={scenario.map((p) => `${p.t},${300 - (p.scenario - 100) * 2.5}`).join(" ")}
        />
      </svg>
      <div className="absolute bottom-2 right-2 flex gap-2 flex-col">
        <span className="flex items-center gap-1 text-[10px] text-oracle-muted"><span className="w-2 h-2 rounded-full bg-blue-500" /> Baseline</span>
        <span className="flex items-center gap-1 text-[10px] text-oracle-muted"><span className="w-2 h-2 rounded-full bg-orange-500" /> Scenario</span>
      </div>
    </div>
  );
}
