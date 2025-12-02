import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { Footer } from "./Footer";

const render = (c: React.ReactElement, loc = "/test") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("Footer Component", () => {
    const defaultProps = {
      brand: "Acme Corp",
      tagline: "Building the future.",
      columns: [
        {
          title: "Product",
          links: [
            { label: "Features", href: "/features" },
            { label: "Pricing", href: "/pricing" },
          ],
        },
      ],
      copyright: "© 2024 Acme Corp",
    };

    it("renders brand name", () => {
      const html = render(<Footer {...defaultProps} />);
      assert.ok(html.includes("Acme Corp"), "Should render brand");
    });

    it("renders tagline", () => {
      const html = render(<Footer {...defaultProps} />);
      assert.ok(
        html.includes("Building the future."),
        "Should render tagline",
      );
    });

    it("renders copyright text", () => {
      const html = render(<Footer {...defaultProps} />);
      assert.ok(html.includes("© 2024 Acme Corp"), "Should render copyright");
    });

    it("renders column title", () => {
      const html = render(<Footer {...defaultProps} />);
      assert.ok(html.includes("Product"), "Should render column title");
    });

    it("renders column links", () => {
      const html = render(<Footer {...defaultProps} />);
      assert.ok(html.includes("Features"), "Should render Features link");
      assert.ok(html.includes("Pricing"), "Should render Pricing link");
    });

    it("renders link hrefs", () => {
      const html = render(<Footer {...defaultProps} />);
      assert.ok(
        html.includes('href="/features"'),
        "Should have features href",
      );
      assert.ok(html.includes('href="/pricing"'), "Should have pricing href");
    });

    it("renders as footer element", () => {
      const html = render(<Footer {...defaultProps} />);
      const root = parse(html);
      const footer = root.querySelector("footer");
      assert.ok(footer, "Should render footer element");
    });

    it("renders empty with no columns", () => {
      const html = render(<Footer {...defaultProps} columns={[]} />);
      assert.ok(html.includes("Acme Corp"), "Should still render brand");
    });

    it("renders multiple columns", () => {
      const multiColProps = {
        ...defaultProps,
        columns: [
          { title: "Product", links: [{ label: "Features", href: "/f" }] },
          { title: "Company", links: [{ label: "About", href: "/about" }] },
          { title: "Legal", links: [{ label: "Privacy", href: "/privacy" }] },
        ],
      };
      const html = render(<Footer {...multiColProps} />);
      assert.ok(html.includes("Product"), "Should render Product column");
      assert.ok(html.includes("Company"), "Should render Company column");
      assert.ok(html.includes("Legal"), "Should render Legal column");
    });

    it("renders legal links when provided", () => {
      const propsWithLegal = {
        ...defaultProps,
        legalLinks: [
          { label: "Privacy", href: "/privacy" },
          { label: "Terms", href: "/terms" },
        ],
      };
      const html = render(<Footer {...propsWithLegal} />);
      assert.ok(html.includes("Privacy"), "Should render Privacy link");
      assert.ok(html.includes("Terms"), "Should render Terms link");
    });

    it("renders without legal links when not provided", () => {
      const html = render(<Footer {...defaultProps} />);
      const root = parse(html);
      // Should still render properly without legal links
      assert.ok(root.querySelector("footer"), "Should render footer");
    });

    it("handles special characters in copyright", () => {
      const html = render(
        <Footer {...defaultProps} copyright="© 2024 Acme — All rights reserved™" />,
      );
      assert.ok(html.includes("© 2024 Acme"), "Should render special chars");
    });
  });
}

