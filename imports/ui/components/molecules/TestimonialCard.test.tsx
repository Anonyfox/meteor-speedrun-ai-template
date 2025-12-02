import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TestimonialCard } from "./TestimonialCard";

if (Meteor.isServer) {
  describe("TestimonialCard Component", () => {
    const defaultProps = {
      quote: "This product changed my life!",
      author: "Jane Doe",
      role: "CEO",
      company: "TechCorp",
    };

    it("renders quote text", () => {
      const html = renderToStaticMarkup(<TestimonialCard {...defaultProps} />);
      assert.ok(
        html.includes("This product changed my life!"),
        "Should render quote",
      );
    });

    it("renders author name", () => {
      const html = renderToStaticMarkup(<TestimonialCard {...defaultProps} />);
      assert.ok(html.includes("Jane Doe"), "Should render author");
    });

    it("renders role", () => {
      const html = renderToStaticMarkup(<TestimonialCard {...defaultProps} />);
      assert.ok(html.includes("CEO"), "Should render role");
    });

    it("renders company", () => {
      const html = renderToStaticMarkup(<TestimonialCard {...defaultProps} />);
      assert.ok(html.includes("TechCorp"), "Should render company");
    });

    it("renders as Bootstrap Card", () => {
      const html = renderToStaticMarkup(<TestimonialCard {...defaultProps} />);
      const root = parse(html);
      const card = root.querySelector(".card");
      assert.ok(card, "Should have card class");
    });

    it("renders quote mark", () => {
      const html = renderToStaticMarkup(<TestimonialCard {...defaultProps} />);
      assert.ok(html.includes('"'), "Should render quote mark");
    });

    it("applies italic styling to quote", () => {
      const html = renderToStaticMarkup(<TestimonialCard {...defaultProps} />);
      const root = parse(html);
      const italic = root.querySelector(".fst-italic");
      assert.ok(italic, "Should have italic class");
    });

    it("renders with long quote", () => {
      const longQuote =
        "This is an incredibly detailed testimonial that goes on for quite a while to describe all the amazing benefits and features that made such a huge difference in our daily operations.";
      const html = renderToStaticMarkup(
        <TestimonialCard {...defaultProps} quote={longQuote} />,
      );
      assert.ok(html.includes(longQuote), "Should render long quote");
    });

    it("renders with special characters in quote", () => {
      const specialQuote = "Saved us $10,000 — amazing ROI!";
      const html = renderToStaticMarkup(
        <TestimonialCard {...defaultProps} quote={specialQuote} />,
      );
      assert.ok(html.includes("Saved us"), "Should render special chars");
    });

    it("renders role and company together", () => {
      const html = renderToStaticMarkup(<TestimonialCard {...defaultProps} />);
      assert.ok(
        html.includes("CEO, TechCorp"),
        "Should render role, company format",
      );
    });

    it("has no border styling", () => {
      const html = renderToStaticMarkup(<TestimonialCard {...defaultProps} />);
      const root = parse(html);
      const card = root.querySelector(".border-0");
      assert.ok(card, "Should have border-0 class");
    });

    it("has background styling", () => {
      const html = renderToStaticMarkup(<TestimonialCard {...defaultProps} />);
      const root = parse(html);
      const bg = root.querySelector(".bg-body-tertiary");
      assert.ok(bg, "Should have bg-body-tertiary class");
    });
  });
}

