import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { NavBar } from "./NavBar";

const render = (c: React.ReactElement, loc = "/test") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("NavBar Component", () => {
    const defaultProps = {
      brand: "Acme",
      links: [
        { label: "Home", href: "/" },
        { label: "About", href: "/about" },
      ],
    };

    it("renders brand name", () => {
      const html = render(<NavBar {...defaultProps} />);
      assert.ok(html.includes("Acme"), "Should render brand");
    });

    it("renders as nav element", () => {
      const html = render(<NavBar {...defaultProps} />);
      const root = parse(html);
      const nav = root.querySelector("nav");
      assert.ok(nav, "Should render nav element");
    });

    it("renders navigation links", () => {
      const html = render(<NavBar {...defaultProps} />);
      assert.ok(html.includes("Home"), "Should render Home link");
      assert.ok(html.includes("About"), "Should render About link");
    });

    it("renders link hrefs", () => {
      const html = render(<NavBar {...defaultProps} />);
      assert.ok(html.includes('href="/"'), "Should have home href");
      assert.ok(html.includes('href="/about"'), "Should have about href");
    });

    it("renders without CTA by default", () => {
      const html = render(<NavBar {...defaultProps} />);
      // Should not have a button with variant primary as CTA
      const root = parse(html);
      const buttons = root.querySelectorAll(".btn-primary");
      assert.strictEqual(buttons.length, 0, "Should not have CTA button");
    });

    it("renders CTA when provided", () => {
      const propsWithCta = {
        ...defaultProps,
        cta: { label: "Sign Up", href: "/signup" },
      };
      const html = render(<NavBar {...propsWithCta} />);
      assert.ok(html.includes("Sign Up"), "Should render CTA");
    });

    it("renders CTA with correct href", () => {
      const propsWithCta = {
        ...defaultProps,
        cta: { label: "Sign Up", href: "/signup" },
      };
      const html = render(<NavBar {...propsWithCta} />);
      assert.ok(html.includes('href="/signup"'), "Should have CTA href");
    });

    it("renders empty links array", () => {
      const html = render(<NavBar {...defaultProps} links={[]} />);
      assert.ok(html.includes("Acme"), "Should still render brand");
    });

    it("renders multiple links", () => {
      const manyLinks = {
        ...defaultProps,
        links: [
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: "Services", href: "/services" },
          { label: "Contact", href: "/contact" },
        ],
      };
      const html = render(<NavBar {...manyLinks} />);
      assert.ok(html.includes("Products"), "Should render Products");
      assert.ok(html.includes("Services"), "Should render Services");
      assert.ok(html.includes("Contact"), "Should render Contact");
    });

    it("has sticky positioning class", () => {
      const html = render(<NavBar {...defaultProps} />);
      const root = parse(html);
      const sticky = root.querySelector(".sticky-top");
      assert.ok(sticky, "Should have sticky-top class");
    });

    it("has border bottom class", () => {
      const html = render(<NavBar {...defaultProps} />);
      const root = parse(html);
      const border = root.querySelector(".border-bottom");
      assert.ok(border, "Should have border-bottom class");
    });
  });
}

