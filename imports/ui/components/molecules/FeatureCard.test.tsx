import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FeatureCard } from "./FeatureCard";

if (Meteor.isServer) {
  describe("FeatureCard Component", () => {
    const defaultProps = {
      icon: "⚡",
      title: "Fast Performance",
      description: "Lightning fast load times.",
    };

    it("renders icon", () => {
      const html = renderToStaticMarkup(<FeatureCard {...defaultProps} />);
      assert.ok(html.includes("⚡"), "Should render icon");
    });

    it("renders title", () => {
      const html = renderToStaticMarkup(<FeatureCard {...defaultProps} />);
      assert.ok(html.includes("Fast Performance"), "Should render title");
    });

    it("renders description", () => {
      const html = renderToStaticMarkup(<FeatureCard {...defaultProps} />);
      assert.ok(
        html.includes("Lightning fast load times."),
        "Should render description",
      );
    });

    it("renders as Bootstrap Card", () => {
      const html = renderToStaticMarkup(<FeatureCard {...defaultProps} />);
      const root = parse(html);
      const card = root.querySelector(".card");
      assert.ok(card, "Should have card class");
    });

    it("has shadow styling", () => {
      const html = renderToStaticMarkup(<FeatureCard {...defaultProps} />);
      const root = parse(html);
      const card = root.querySelector(".shadow-sm");
      assert.ok(card, "Should have shadow-sm class");
    });

    it("renders with emoji icon", () => {
      const html = renderToStaticMarkup(
        <FeatureCard {...defaultProps} icon="🚀" />,
      );
      assert.ok(html.includes("🚀"), "Should render emoji icon");
    });

    it("renders with unicode icon", () => {
      const html = renderToStaticMarkup(
        <FeatureCard {...defaultProps} icon="★" />,
      );
      assert.ok(html.includes("★"), "Should render unicode icon");
    });

    it("renders with long title", () => {
      const longTitle = "This is a very long feature title that spans multiple words";
      const html = renderToStaticMarkup(
        <FeatureCard {...defaultProps} title={longTitle} />,
      );
      assert.ok(html.includes(longTitle), "Should render long title");
    });

    it("renders with long description", () => {
      const longDesc =
        "This is a comprehensive description that explains the feature in great detail with multiple sentences.";
      const html = renderToStaticMarkup(
        <FeatureCard {...defaultProps} description={longDesc} />,
      );
      assert.ok(html.includes(longDesc), "Should render long description");
    });

    it("renders title as h5 heading", () => {
      const html = renderToStaticMarkup(<FeatureCard {...defaultProps} />);
      const root = parse(html);
      const h5 = root.querySelector("h5");
      assert.ok(h5, "Should have h5 element");
      assert.ok(
        h5?.text.includes("Fast Performance"),
        "h5 should contain title",
      );
    });
  });
}

