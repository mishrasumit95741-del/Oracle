import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { routePaths } from "../../app/routePaths";
import { DEMO_MODE } from "../../demo/demoMode";
import { ROLE_ADMIN } from "../../lib/constants";
import styles from "./TopNav.module.css";

export function TopNav() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate(routePaths.landing);
  };

  return (
    <nav className={styles.nav}>
      <Link to={routePaths.landing} className={styles.brand}>
        ORACLE
      </Link>
      <div className={styles.links}>
        {token ? (
          <>
            <Link to={routePaths.dashboard} className={styles.link}>
              Dashboard
            </Link>
            <Link to={routePaths.datasets} className={styles.link}>
              Datasets
            </Link>
            <Link to={routePaths.forecasts} className={styles.link}>
              Forecast
            </Link>
            <Link to={routePaths.scenarios} className={styles.link}>
              Scenarios
            </Link>
            <Link to={routePaths.reports} className={styles.link}>
              Reports
            </Link>
            {user?.role === ROLE_ADMIN ? (
              <Link to={routePaths.admin} className={styles.link}>
                Admin
              </Link>
            ) : null}
            <Link to={routePaths.account} className={styles.link}>
              Account
            </Link>
            {DEMO_MODE ? <span className={styles.demo}>Demo</span> : null}
            <span className={styles.user}>{user?.email ?? "Signed in"}</span>
            <button type="button" className={styles.button} onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <span className={styles.user}>Loading…</span>
        )}
      </div>
    </nav>
  );
}