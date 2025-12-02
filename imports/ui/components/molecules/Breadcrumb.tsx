import React from "react";
import { Breadcrumb as BSBreadcrumb } from "react-bootstrap";
import { LinkContainer } from "react-router-bootstrap";

/**
 * Breadcrumb item definition
 */
export interface IBreadcrumbItem {
  /** Display label for the breadcrumb item */
  label: string;
  /** Optional navigation path - if provided, item is clickable */
  href?: string;
  /** Whether this item represents the current page (active state) */
  active?: boolean;
}

interface IProps {
  /** Array of breadcrumb items to display */
  items: IBreadcrumbItem[];
}

/**
 * Breadcrumb navigation component
 *
 * Pure presentational molecule that renders a breadcrumb trail.
 * Uses LinkContainer from react-router-bootstrap for seamless routing.
 *
 * @example
 * ```tsx
 * <Breadcrumb
 *   items={[
 *     { label: 'Marketing', href: '/marketing' },
 *     { label: 'SEO', active: true }
 *   ]}
 * />
 * ```
 */
export const Breadcrumb: React.FC<IProps> = ({ items }) => (
  <BSBreadcrumb className="mb-3">
    {items.map((item) =>
      item.href && !item.active ? (
        <LinkContainer key={item.href} to={item.href}>
          <BSBreadcrumb.Item>{item.label}</BSBreadcrumb.Item>
        </LinkContainer>
      ) : (
        <BSBreadcrumb.Item key={item.label} active={item.active}>
          {item.label}
        </BSBreadcrumb.Item>
      ),
    )}
  </BSBreadcrumb>
);
