import { Fragment, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  to: string;
}

const getBreadcrumbs = (pathname: string): BreadcrumbItem[] => {
  const segments = pathname.split("/").filter(Boolean);
  const crumbs: BreadcrumbItem[] = [];
  let path = "";
  for (const segment of segments) {
    path += `/${segment}`;
    crumbs.push({ label: segment.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()), to: path });
  }
  return crumbs;
};

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  hideBreadcrumbs?: boolean;
}

export function PageHeader({ title, subtitle, actions, hideBreadcrumbs = false }: PageHeaderProps) {
  const location = useLocation();
  const breadcrumbs = hideBreadcrumbs ? [] : getBreadcrumbs(location.pathname);

  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div className="flex flex-col gap-1">
        {breadcrumbs.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-oracle-dim">
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <Fragment key={crumb.to}>
                  <span className="text-oracle-muted hover:text-oracle-text cursor-pointer transition-colors">
                    {crumb.label}
                  </span>
                  {!isLast && <ChevronRight className="h-3.5 w-3.5" />}
                </Fragment>
              );
            })}
          </div>
        )}
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle ? <p className="text-sm text-oracle-muted">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="text-2xl font-bold tracking-tight">{children}</h1>;
}
