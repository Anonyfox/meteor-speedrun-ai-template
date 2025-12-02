import React from "react";
import { Nav } from "react-bootstrap";
import { Link } from "react-router-dom";

export interface IDashboardNavItem {
  /** Display label */
  label: string;
  /** Route path */
  href: string;
  /** Icon emoji/character */
  icon: string;
}

export interface IDashboardNavProps {
  /** Navigation items */
  items: IDashboardNavItem[];
  /** Brand/title */
  brand?: string;
  /** Current pathname (for highlighting active item) */
  currentPath?: string;
  /** User email (for account display) */
  userEmail?: string;
  /** Logout handler */
  onLogout?: () => void;
}

/**
 * Dashboard navigation molecule
 *
 * Vertical navigation for dashboard sidebar.
 * Pure component - receives currentPath from parent page.
 */
export const DashboardNav: React.FC<IDashboardNavProps> = ({
  items,
  brand = "Dashboard",
  currentPath = "/dashboard",
  userEmail,
  onLogout,
}) => {
  return (
    <div className="d-flex flex-column h-100">
      {/* Brand */}
      <div className="p-3 border-bottom">
        <Link
          to="/dashboard"
          className="text-decoration-none text-body-emphasis"
        >
          <h5 className="fw-bold mb-0">{brand}</h5>
        </Link>
      </div>

      {/* Navigation */}
      <Nav className="flex-column p-3">
        {items.map((item) => {
          const isActive =
            currentPath === item.href ||
            (item.href !== "/dashboard" && currentPath.startsWith(item.href));

          return (
            <Nav.Item key={item.href}>
              <Link
                to={item.href}
                className={`nav-link d-flex align-items-center gap-2 rounded px-3 py-2 mb-1 ${
                  isActive
                    ? "bg-primary text-white"
                    : "text-body-secondary"
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            </Nav.Item>
          );
        })}
      </Nav>

      {/* Footer section */}
      <div className="mt-auto border-top">
        {/* User info */}
        {userEmail && (
          <div className="p-3 border-bottom">
            <Link
              to="/account"
              className="nav-link d-flex align-items-center gap-2 text-body-secondary p-0"
            >
              <span>👤</span>
              <small className="text-truncate">{userEmail}</small>
            </Link>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="btn btn-link btn-sm text-body-secondary p-0 mt-1"
              >
                Sign Out
              </button>
            )}
          </div>
        )}

        {/* Back to site link */}
        <div className="p-3">
          <Link
            to="/"
            className="nav-link d-flex align-items-center gap-2 text-body-secondary p-0"
          >
            <span>←</span>
            <span>Back to Site</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
