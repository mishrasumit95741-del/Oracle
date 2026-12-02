import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import {
  LayoutDashboard,
  Upload,
  Activity,
  SlidersHorizontal,
  History,
  FileText,
  Settings,
  ShieldCheck,
  User,
  Clock,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { routePaths } from "../../app/routePaths";
import { ROLE_ADMIN } from "../../lib/constants";
import { cn } from "../ui/cn";

interface NavItem {
  to: string;
  label: string;
  icon: React.ElementType;
  adminOnly?: boolean;
}

const PUBLIC_ITEMS: NavItem[] = [
  { to: routePaths.dashboard, label: "Overview", icon: LayoutDashboard },
  { to: routePaths.datasets, label: "Datasets", icon: Upload },
  { to: routePaths.forecasts, label: "Forecasting", icon: Activity },
  { to: routePaths.scenarios, label: "Scenario Simulator", icon: SlidersHorizontal },
  { to: routePaths.forecastHistory, label: "Forecast History", icon: History },
  { to: routePaths.reports, label: "Reports", icon: FileText },
];

const ACCOUNT_ITEMS: NavItem[] = [
  { to: routePaths.account, label: "Settings", icon: Settings },
];

const ADMIN_ITEMS: NavItem[] = [
  { to: routePaths.adminUsers, label: "User Management", icon: ShieldCheck, adminOnly: true },
  { to: routePaths.adminJobs, label: "Background Jobs", icon: Clock, adminOnly: true },
  { to: routePaths.adminAudit, label: "System Monitoring", icon: AlertCircle, adminOnly: true },
];

const collapsedWidth = 72;
const expandedWidth = 260;

export function Sidebar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const isAdmin = user?.role === ROLE_ADMIN;

  const adminItems = isAdmin ? ADMIN_ITEMS : [];

  const handleLogout = async () => {
    await logout();
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-200 opacity-0 pointer-events-none" aria-hidden="true" />
      <motion.aside
        initial={false}
        animate={{
          x: collapsed || mobileOpen ? 0 : -expandedWidth,
        }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className={cn(
          "fixed left-0 top-0 h-full z-50 flex flex-col border-r border-oracle-border bg-oracle-panel transition-all duration-300",
          collapsed ? `w-[${collapsedWidth}px]` : `w-[${expandedWidth}px]`
        )}
      >
        <div className="flex items-center justify-between h-14 px-4 shrink-0 border-b border-oracle-border/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-oracle-primary to-oracle-cyan flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-oracle-primary/25">
              O
            </div>
            {!collapsed && (
              <span className="text-xl font-bold text-oracle-text tracking-tight">ORACLE</span>
            )}
          </div>
          {!collapsed && (
            <button
              type="button"
              className="rounded-md p-2 text-oracle-muted hover:bg-oracle-elevated hover:text-oracle-text transition-colors"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          {collapsed && (
            <button
              type="button"
              className="rounded-md p-2 text-oracle-muted hover:bg-oracle-elevated hover:text-oracle-text transition-colors"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <section className="px-2 mb-6">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-oracle-dim mb-3">
              Workspace
            </p>
            {PUBLIC_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive: active }) =>
                    cn(
                      "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200",
                      active
                        ? "bg-oracle-elevated border-r-2 border-oracle-primary text-oracle-primary shadow-lg shadow-oracle-primary/10"
                        : "text-oracle-muted hover:bg-oracle-panel hover:text-oracle-text",
                      collapsed ? "justify-center px-2" : ""
                    )
                  }
                  end={item.to === routePaths.dashboard}
                >
                  <Icon className={cn("h-5 w-5 shrink-0", collapsed && "mx-auto")} />
                  {!collapsed && <span className="flex-1">{item.label}</span>}
                </NavLink>
              );
            })}
          </section>

          {adminItems.length > 0 && (
            <section className="px-2 mb-6">
              <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-oracle-dim mb-3">
                Administration
              </p>
              {adminItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive: active }) =>
                      cn(
                        "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200",
                        active
                          ? "bg-oracle-elevated border-r-2 border-oracle-primary text-oracle-primary shadow-lg shadow-oracle-primary/10"
                          : "text-oracle-muted hover:bg-oracle-panel hover:text-oracle-text",
                        collapsed ? "justify-center px-2" : ""
                      )
                    }
                    end={false}
                  >
                    <Icon className={cn("h-5 w-5 shrink-0", collapsed && "mx-auto")} />
                    {!collapsed && <span className="flex-1">{item.label}</span>}
                  </NavLink>
                );
              })}
            </section>
          )}

          <section className="px-2 mb-6">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-oracle-dim mb-3">
              Account
            </p>
            {ACCOUNT_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive: active }) =>
                    cn(
                      "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200",
                      active
                        ? "bg-oracle-elevated border-r-2 border-oracle-primary text-oracle-primary shadow-lg shadow-oracle-primary/10"
                        : "text-oracle-muted hover:bg-oracle-panel hover:text-oracle-text",
                      collapsed ? "justify-center px-2" : ""
                    )
                  }
                  end={false}
                >
                  <Icon className={cn("h-5 w-5 shrink-0", collapsed && "mx-auto")} />
                  {!collapsed && <span className="flex-1">{item.label}</span>}
                </NavLink>
              );
            })}
          </section>
        </nav>

        <div className="px-4 py-4 border-t border-oracle-border/50">
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-oracle-elevated transition-colors">
            <div className="w-8 h-8 rounded-full bg-oracle-card border border-oracle-border flex items-center justify-center text-oracle-muted">
              <User className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              {!collapsed && (
                <>
                  <p className="text-sm font-medium text-oracle-text truncate">
                    {user?.name ?? user?.email ?? "User"}
                  </p>
                  <p className="text-[11px] text-oracle-dim truncate">
                    {user?.role === ROLE_ADMIN ? "Administrator" : "User"}
                  </p>
                </>
              )}
            </div>
            <button
              type="button"
              className="rounded-md p-2 text-oracle-muted hover:bg-oracle-elevated hover:text-oracle-red-400 transition-colors"
              onClick={handleLogout}
              aria-label="Sign out"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </motion.aside>

      <button
        type="button"
        className={cn(
          "fixed left-4 top-14 z-40 rounded-lg bg-oracle-card border border-oracle-border px-3 py-2 text-sm text-oracle-text shadow-lg transition-all",
          collapsed || mobileOpen ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-4 pointer-events-none"
        )}
        onClick={() => {
          setCollapsed(false);
          setMobileOpen(false);
        }}
        aria-label="Open navigation"
      >
        <Menu className="h-4 w-4" />
        <span>Navigation</span>
      </button>

      <MobileDrawer
        isOpen={mobileOpen}
        onOpenChange={setMobileOpen}
        user={user}
        isAdmin={isAdmin}
        handleLogout={handleLogout}
      />
    </>
  );
}

function MobileDrawer({
  isOpen,
  onOpenChange,
  user,
  isAdmin,
  handleLogout,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  user: { name?: string | null; email?: string | null; role?: string } | null;
  isAdmin: boolean;
  handleLogout: () => Promise<void>;
}) {
  const adminItems = isAdmin ? ADMIN_ITEMS : [];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => onOpenChange(false)}
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed right-0 top-0 h-full z-50 w-[280px] flex flex-col border-l border-oracle-border bg-oracle-panel shadow-2xl"
          >
            <div className="flex items-center justify-between h-14 px-4 border-b border-oracle-border/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-oracle-primary to-oracle-cyan flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-oracle-primary/25">
                  O
                </div>
                <span className="text-xl font-bold text-oracle-text tracking-tight">ORACLE</span>
              </div>
              <button
                type="button"
                className="rounded-md p-2 text-oracle-muted hover:bg-oracle-elevated"
                onClick={() => onOpenChange(false)}
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
              <section className="mb-4">
                <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-oracle-dim mb-3">
                  Workspace
                </p>
                {PUBLIC_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive: active }) =>
                        cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                          active
                            ? "bg-oracle-elevated border-r-2 border-oracle-primary text-oracle-primary"
                            : "text-oracle-muted hover:bg-oracle-panel hover:text-oracle-text"
                        )
                      }
                      end={item.to === routePaths.dashboard}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </section>

              {adminItems.length > 0 && (
                <section className="mb-4">
                  <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-oracle-dim mb-3">
                    Administration
                  </p>
                  {adminItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive: active }) =>
                          cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                            active
                              ? "bg-oracle-elevated border-r-2 border-oracle-primary text-oracle-primary"
                              : "text-oracle-muted hover:bg-oracle-panel hover:text-oracle-text"
                          )
                        }
                        end={false}
                      >
                        <Icon className="h-5 w-5" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </section>
              )}

              <section className="mb-4">
                <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-oracle-dim mb-3">
                  Account
                </p>
                {ACCOUNT_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive: active }) =>
                        cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                          active
                            ? "bg-oracle-elevated border-r-2 border-oracle-primary text-oracle-primary"
                            : "text-oracle-muted hover:bg-oracle-panel hover:text-oracle-text"
                        )
                      }
                      end={false}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </section>
            </nav>

            <div className="px-4 py-4 border-t border-oracle-border/50">
              <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-oracle-elevated transition-colors">
                <div className="w-8 h-8 rounded-full bg-oracle-card border border-oracle-border flex items-center justify-center text-oracle-muted">
                  <User className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-oracle-text truncate">
                    {user?.name ?? user?.email ?? "User"}
                  </p>
                  <p className="text-[11px] text-oracle-dim truncate">
                    {user?.role === ROLE_ADMIN ? "Administrator" : "User"}
                  </p>
                </div>
                <button
                  type="button"
                  className="rounded-md p-2 text-oracle-muted hover:bg-oracle-elevated hover:text-orange-400 transition-colors"
                  onClick={handleLogout}
                  aria-label="Sign out"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
