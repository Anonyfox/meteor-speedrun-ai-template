import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { CTABanner } from "./CTABanner";

const render = (c: React.ReactElement, loc = "/test") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("CTABanner Component", () => {
    const defaultProps = {
      headline: "Ready to start?",
      description: "Get started in minutes.",
      ctaLabel: "Sign Up",
      ctaHref: "/signup",
    };

    it("renders headline text", () => {
      const html = render(<CTABanner {...defaultProps} />);
      assert.ok(html.includes("Ready to start?"), "Should render headline");
    });

    it("renders description text", () => {
      const html = render(<CTABanner {...defaultProps} />);
      assert.ok(
        html.includes("Get started in minutes."),
        "Should render description",
      );
    });

    it("renders CTA button with correct label", () => {
      const html = render(<CTABanner {...defaultProps} />);
      assert.ok(html.includes("Sign Up"), "Should render CTA label");
    });

    it("renders CTA button with correct href", () => {
      const html = render(<CTABanner {...defaultProps} />);
      assert.ok(html.includes('href="/signup"'), "Should have correct href");
    });

    it("applies primary background class", () => {
      const html = render(<CTABanner {...defaultProps} />);
      const root = parse(html);
      const banner = root.querySelector(".bg-primary");
      assert.ok(banner, "Should have bg-primary class");
    });

    it("applies white text class", () => {
      const html = render(<CTABanner {...defaultProps} />);
      const root = parse(html);
      const banner = root.querySelector(".text-white");
      assert.ok(banner, "Should have text-white class");
    });

    it("renders with long headline", () => {
      const longHeadline =
        "This is a very long headline that might wrap to multiple lines";
      const html = render(
        <CTABanner {...defaultProps} headline={longHeadline} />,
      );
      assert.ok(html.includes(longHeadline), "Should render long headline");
    });

    it("renders with special characters in description", () => {
      const specialDesc = "Save 50% — limited time offer!";
      const html = render(
        <CTABanner {...defaultProps} description={specialDesc} />,
      );
      assert.ok(
        html.includes("Save 50%"),
        "Should render special characters",
      );
    });
  });
}

