import React from "react";
import { Container, Nav, Navbar } from "react-bootstrap";
import { Link } from "react-router-dom";

export interface INavLink {
  label: string;
  href: string;
}

export interface INavBarCTA {
  label: string;
  href: string;
}

interface IProps {
  /** Brand/logo text */
  brand: string;
  /** Navigation links */
  links: INavLink[];
  /** Call-to-action button */
  cta?: INavBarCTA;
}

/**
 * Navigation bar molecule
 *
 * Responsive navbar with brand, links, and optional CTA button.
 * Uses Link for SPA navigation with query string support.
 */
export const NavBar: React.FC<IProps> = ({ brand, links, cta }) => (
  <Navbar
    expand="lg"
    className="bg-body-tertiary sticky-top border-bottom"
    data-bs-theme="light"
  >
    <Container>
      <Link to="/" className="navbar-brand fw-bold">
        {brand}
      </Link>

      <Navbar.Toggle aria-controls="main-navbar" />

      <Navbar.Collapse id="main-navbar">
        <Nav className="me-auto">
          {links.map((link) => (
            <Link key={link.href} to={link.href} className="nav-link">
              {link.label}
            </Link>
          ))}
        </Nav>

        {cta && (
          <Link to={cta.href} className="btn btn-primary">
            {cta.label}
          </Link>
        )}
      </Navbar.Collapse>
    </Container>
  </Navbar>
);
