import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { PromptPreview } from "./PromptPreview";

const render = (c: React.ReactElement, loc = "/test") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("PromptPreview Component", () => {
    const defaultProps = {
      id: "test-id",
      title: "Test Prompt",
      description: "This is a test description for the prompt",
      category: "coding",
      price: 0,
    };

    it("renders title", () => {
      const html = render(<PromptPreview {...defaultProps} />);
      assert.ok(html.includes("Test Prompt"), "Should render title");
    });

    it("renders description", () => {
      const html = render(<PromptPreview {...defaultProps} />);
      assert.ok(html.includes("test description"), "Should render description");
    });

    it("truncates long descriptions at 100 characters", () => {
      const longDesc = "A".repeat(150);
      const html = render(
        <PromptPreview {...defaultProps} description={longDesc} />,
      );
      assert.ok(html.includes("..."), "Should truncate with ellipsis");
      assert.ok(!html.includes("A".repeat(150)), "Should not contain full text");
    });

    it("does not truncate short descriptions", () => {
      const shortDesc = "Short description";
      const html = render(
        <PromptPreview {...defaultProps} description={shortDesc} />,
      );
      assert.ok(html.includes("Short description"), "Should show full text");
      assert.ok(!html.includes("..."), "Should not have ellipsis");
    });

    it("renders category badge", () => {
      const html = render(<PromptPreview {...defaultProps} />);
      assert.ok(html.includes("coding"), "Should render category");
    });

    it("shows Free for price 0", () => {
      const html = render(<PromptPreview {...defaultProps} price={0} />);
      assert.ok(html.includes("Free"), "Should show Free");
    });

    it("shows formatted price for paid prompts", () => {
      const html = render(<PromptPreview {...defaultProps} price={999} />);
      assert.ok(html.includes("$9.99"), "Should show formatted price");
    });

    it("shows correct price for whole dollar amounts", () => {
      const html = render(<PromptPreview {...defaultProps} price={500} />);
      assert.ok(html.includes("$5.00"), "Should show formatted price");
    });

    it("renders View Prompt link", () => {
      const html = render(<PromptPreview {...defaultProps} />);
      assert.ok(html.includes("View Prompt"), "Should have View Prompt link");
    });

    it("links to correct prompt detail page", () => {
      const html = render(<PromptPreview {...defaultProps} id="abc-123" />);
      assert.ok(html.includes("/prompts/abc-123"), "Should link to detail page");
    });

    it("renders as Bootstrap Card", () => {
      const html = render(<PromptPreview {...defaultProps} />);
      const root = parse(html);
      const card = root.querySelector(".card");
      assert.ok(card, "Should have card class");
    });

    it("has shadow styling", () => {
      const html = render(<PromptPreview {...defaultProps} />);
      const root = parse(html);
      const shadow = root.querySelector(".shadow-sm");
      assert.ok(shadow, "Should have shadow-sm class");
    });

    it("has h-100 for grid alignment", () => {
      const html = render(<PromptPreview {...defaultProps} />);
      const root = parse(html);
      const card = root.querySelector(".h-100");
      assert.ok(card, "Should have h-100 class for grid alignment");
    });
  });
}

