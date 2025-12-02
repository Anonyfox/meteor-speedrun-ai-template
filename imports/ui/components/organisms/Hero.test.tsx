import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { Hero } from "./Hero";

const render = (c: React.ReactElement, loc = "/test") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("Hero Component", () => {
    const defaultProps = {
      headline: "Welcome to Our Product",
      subheadline: "The best solution for your needs.",
      ctas: [{ label: "Get Started", href: "/signup", variant: "primary" as const }],
    };

    it("renders headline", () => {
      const html = render(<Hero {...defaultProps} />);
      assert.ok(
        html.includes("Welcome to Our Product"),
        "Should render headline",
      );
    });

    it("renders headline as h1", () => {
      const html = render(<Hero {...defaultProps} />);
      const root = parse(html);
      const h1 = root.querySelector("h1");
      assert.ok(h1, "Should have h1 element");
      assert.ok(
        h1?.text.includes("Welcome to Our Product"),
        "h1 should contain headline",
      );
    });

    it("renders subheadline", () => {
      const html = render(<Hero {...defaultProps} />);
      assert.ok(
        html.includes("The best solution for your needs."),
        "Should render subheadline",
      );
    });

    it("renders CTA button", () => {
      const html = render(<Hero {...defaultProps} />);
      assert.ok(html.includes("Get Started"), "Should render CTA label");
    });

    it("renders CTA href", () => {
      const html = render(<Hero {...defaultProps} />);
      assert.ok(html.includes('href="/signup"'), "Should have CTA href");
    });

    it("renders without badge by default", () => {
      const html = render(<Hero {...defaultProps} />);
      const root = parse(html);
      const badge = root.querySelector(".badge");
      assert.strictEqual(badge, null, "Should not have badge");
    });

    it("renders badge when provided", () => {
      const html = render(<Hero {...defaultProps} badge="New Release" />);
      assert.ok(html.includes("New Release"), "Should render badge");
    });

    it("renders badge with correct styling", () => {
      const html = render(<Hero {...defaultProps} badge="New" />);
      const root = parse(html);
      const badge = root.querySelector(".badge");
      assert.ok(badge, "Should have badge element");
    });

    it("renders empty CTAs array", () => {
      const html = render(<Hero {...defaultProps} ctas={[]} />);
      assert.ok(
        html.includes("Welcome to Our Product"),
        "Should still render headline",
      );
    });

    it("renders multiple CTAs", () => {
      const multiCtas = {
        ...defaultProps,
        ctas: [
          { label: "Primary", href: "/primary", variant: "primary" as const },
          { label: "Secondary", href: "/secondary", variant: "outline-primary" as const },
        ],
      };
      const html = render(<Hero {...multiCtas} />);
      assert.ok(html.includes("Primary"), "Should render first CTA");
      assert.ok(html.includes("Secondary"), "Should render second CTA");
    });

    it("renders with long headline", () => {
      const longHeadline =
        "This is a very long headline that spans multiple lines and tests wrapping";
      const html = render(<Hero {...defaultProps} headline={longHeadline} />);
      assert.ok(html.includes(longHeadline), "Should render long headline");
    });

    it("applies background class", () => {
      const html = render(<Hero {...defaultProps} />);
      const root = parse(html);
      const bg = root.querySelector(".bg-body-secondary");
      assert.ok(bg, "Should have background class");
    });
  });
}

