import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { routePaths } from "../../app/routePaths";
import {
  Bell,
  Settings as SettingsIcon,
  User as UserIcon,
  LogOut,
  LayoutDashboard,
  Upload,
  Activity,
  SlidersHorizontal,
  History,
  FileText,
  ShieldCheck,
  Clock,
  AlertCircle,
  ChevronDown,
} from "lucide-react";
import { cn } from "../ui/cn";

interface NavItem {
  to: string;
  label: string;
  icon: React.ElementType;
  adminOnly?: boolean;
}

const MAIN_ITEMS: NavItem[] = [
  { to: routePaths.dashboard, label: "Overview", icon: LayoutDashboard },
  { to: routePaths.datasets, label: "Datasets", icon: Upload },
  { to: routePaths.forecasts, label: "Forecasting", icon: Activity },
  { to: routePaths.scenarios, label: "Scenario Simulator", icon: SlidersHorizontal },
  { to: routePaths.forecastHistory, label: "Forecast History", icon: History },
  { to: routePaths.reports, label: "Reports", icon: FileText },
];

const ADMIN_ITEMS: NavItem[] = [
  { to: routePaths.adminUsers, label: "User Management", icon: ShieldCheck, adminOnly: true },
  { to: routePaths.adminJobs, label: "Background Jobs", icon: Clock, adminOnly: true },
  { to: routePaths.adminAudit, label: "System Monitoring", icon: AlertCircle, adminOnly: true },
];

const getBreadcrumb = (pathname: string): { label: string; to: string } | null => {
  for (const item of MAIN_ITEMS) {
    if (pathname === item.to || pathname.startsWith(item.to + "/")) {
      return { label: item.label, to: item.to };
    }
  }
  for (const item of ADMIN_ITEMS) {
    if (pathname === item.to || pathname.startsWith(item.to + "/")) {
      return { label: item.label, to: item.to };
    }
  }
  if (pathname === routePaths.account) {
    return { label: "Settings", to: routePaths.account };
  }
  return null;
};

export function TopNav() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const breadcrumb = getBreadcrumb(location.pathname);
  const isAdmin = user?.role === "admin";

  const handleLogout = async () => {
    await logout();
    navigate(routePaths.landing);
  };

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-oracle-border/50 bg-oracle-panel/80 backdrop-blur-md">
      <div className="flex items-center justify-between h-full px-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="rounded-lg p-2 text-oracle-muted hover:bg-oracle-elevated hover:text-oracle-text transition-colors lg:hidden"
            aria-label="Toggle navigation"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
          <Link
            to={routePaths.landing}
            className="flex items-center gap-2"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-oracle-primary to-oracle-cyan flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-oracle-primary/25">
              O
            </div>
            <span className="font-bold text-oracle-text tracking-tight">ORACLE</span>
          </Link>
        </div>

        <div className="hidden lg:flex items-center gap-8">
          {token ? (
            <>
              <div className="flex items-center gap-6">
                <nav className="flex items-center gap-2">
                  {MAIN_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }: { isActive: boolean }) =>
                          cn(
                            "flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                            isActive
                              ? "bg-oracle-primary/10 text-oracle-primary border border-oracle-primary/20"
                              : "text-oracle-muted hover:bg-oracle-elevated hover:text-oracle-text"
                          )
                        }
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </nav>
                {isAdmin && (
                  <nav className="flex items-center gap-2 border-l border-oracle-border/40 pl-4">
                    {ADMIN_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          className={({ isActive }: { isActive: boolean }) =>
                            cn(
                              "flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                              isActive
                                ? "bg-oracle-primary/10 text-oracle-primary border border-oracle-primary/20"
                                : "text-oracle-muted hover:bg-oracle-elevated hover:text-oracle-text"
                            )
                          }
                        >
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </NavLink>
                      );
                    })}
                  </nav>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <button
                    type="button"
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-oracle-muted hover:bg-oracle-elevated hover:text-oracle-text transition-colors"
                    onClick={() => setNotificationsOpen(!notificationsOpen)}
                    aria-label="Notifications"
                    aria-expanded={notificationsOpen}
                  >
                    <Bell className="h-4 w-4" />
                    <span className="hidden sm:block">Notifications</span>
                    <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-oracle-danger" />
                  </button>
                </div>
                <div className="relative group">
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-oracle-text bg-oracle-elevated border border-oracle-border/50 hover:bg-oracle-card transition-colors"
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    aria-label="User menu"
                    aria-expanded={userMenuOpen}
                  >
                    <div className="w-7 h-7 rounded-full bg-oracle-card border border-oracle-border flex items-center justify-center text-oracle-muted">
                      <UserIcon className="h-3.5 w-3.5" />
                    </div>
                    <span className="hidden sm:block">{user?.name ?? user?.email ?? "User"}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-oracle-muted group-hover:text-oracle-text transition-colors" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <span className="text-xs text-oracle-muted animate-pulse">Loading…</span>
          )}
        </div>
      </div>

      <div className="hidden lg:flex items-center justify-between px-4 py-2 border-t border-oracle-border/50">
        <div className="flex items-center gap-3">
          {breadcrumb ? (
            <>
              <span className="text-[11px] font-medium text-oracle-dim uppercase tracking-wider">
                {breadcrumb.label}
              </span>
            </>
          ) : null}
        </div>
      </div>

      <UserMenu
        open={userMenuOpen}
        onOpenChange={setUserMenuOpen}
        user={user}
        onLogout={handleLogout}
      />
      <NotificationsPanel open={notificationsOpen} onOpenChange={setNotificationsOpen} />
    </header>
  );
}

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-5 w-5", className)}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 6h16M4 12h16m-7 6h7"
      />
    </svg>
  );
}

interface UserMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: { name?: string | null; email?: string | null; role?: string } | null;
  onLogout: () => Promise<void>;
}

interface NotificationsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function UserMenu({ open, onOpenChange, user, onLogout }: UserMenuProps) {
  const navigate = useNavigate();
  return (
    <div className={`fixed right-4 top-16 z-50 w-48 rounded-xl border border-oracle-border bg-oracle-card shadow-xl transition-all opacity-0 pointer-events-none transform -translate-y-2 ${open ? "opacity-100 pointer-events-auto translate-y-0" : "opacity-0 pointer-events-none translate-y-2"}`}>
      <div className="p-3 border-b border-oracle-border/50">
        <p className="text-sm font-medium text-oracle-text">{user?.name ?? user?.email ?? "User"}</p>
        <p className="text-xs text-oracle-muted">
          {user?.role === "admin" ? "Administrator" : "User"} · {user?.email ?? ""}
        </p>
      </div>
      <div className="py-1">
        <button
          type="button"
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-oracle-text hover:bg-oracle-elevated transition-colors"
          onClick={() => {
            onOpenChange(false);
            navigate(routePaths.account);
          }}
        >
          <SettingsIcon className="h-4 w-4 text-oracle-muted" />
          <span>Settings</span>
        </button>
        <button
          type="button"
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-oracle-text hover:bg-oracle-elevated transition-colors"
          onClick={async () => {
            onOpenChange(false);
            await onLogout();
          }}
        >
          <LogOut className="h-4 w-4 text-oracle-danger" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}

function NotificationsPanel({ open }: NotificationsPanelProps) {
  return (
    <div className={`fixed right-4 top-24 z-50 w-64 rounded-xl border border-oracle-border bg-oracle-card shadow-xl transition-all opacity-0 pointer-events-none transform -translate-y-2 ${open ? "opacity-100 pointer-events-auto translate-y-0" : "opacity-0 pointer-events-none translate-y-2"}`}>
      <div className="p-3 border-b border-oracle-border/50">
        <h3 className="text-sm font-medium text-oracle-text">Notifications</h3>
      </div>
      <div className="py-1 text-oracle-muted text-xs text-center p-4">
        No new notifications
      </div>
    </div>
  );
}
