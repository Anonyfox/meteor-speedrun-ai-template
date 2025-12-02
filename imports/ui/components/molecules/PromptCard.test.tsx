import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { PromptCard } from "./PromptCard";

const render = (c: React.ReactElement, loc = "/test") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("PromptCard Component", () => {
    const defaultProps = {
      id: "test-id",
      title: "Test Prompt",
      description: "This is a test description",
      category: "coding",
      price: 0,
    };

    it("renders title", () => {
      const html = render(<PromptCard {...defaultProps} />);
      assert.ok(html.includes("Test Prompt"), "Should render title");
    });

    it("renders description", () => {
      const html = render(<PromptCard {...defaultProps} />);
      assert.ok(html.includes("test description"), "Should render description");
    });

    it("truncates long descriptions", () => {
      const longDesc = "A".repeat(150);
      const html = render(
        <PromptCard {...defaultProps} description={longDesc} />,
      );
      assert.ok(html.includes("..."), "Should truncate with ellipsis");
    });

    it("renders category icon for coding", () => {
      const html = render(<PromptCard {...defaultProps} category="coding" />);
      assert.ok(html.includes("💻"), "Should show coding icon");
    });

    it("renders category icon for writing", () => {
      const html = render(<PromptCard {...defaultProps} category="writing" />);
      assert.ok(html.includes("✍️"), "Should show writing icon");
    });

    it("renders category icon for image", () => {
      const html = render(<PromptCard {...defaultProps} category="image" />);
      assert.ok(html.includes("🎨"), "Should show image icon");
    });

    it("shows Free badge for price 0", () => {
      const html = render(<PromptCard {...defaultProps} price={0} />);
      assert.ok(html.includes("Free"), "Should show Free badge");
    });

    it("shows price for paid prompts", () => {
      const html = render(<PromptCard {...defaultProps} price={999} />);
      assert.ok(html.includes("$9.99"), "Should show formatted price");
    });

    it("renders status badge when provided", () => {
      const html = render(<PromptCard {...defaultProps} status="published" />);
      assert.ok(html.includes("published"), "Should show status badge");
    });

    it("renders draft status badge", () => {
      const html = render(<PromptCard {...defaultProps} status="draft" />);
      assert.ok(html.includes("draft"), "Should show draft badge");
    });

    it("renders archived status badge", () => {
      const html = render(<PromptCard {...defaultProps} status="archived" />);
      assert.ok(html.includes("archived"), "Should show archived badge");
    });

    it("renders tags", () => {
      const html = render(
        <PromptCard {...defaultProps} tags={["tag1", "tag2"]} />,
      );
      assert.ok(html.includes("tag1"), "Should show first tag");
      assert.ok(html.includes("tag2"), "Should show second tag");
    });

    it("limits visible tags to 3", () => {
      const html = render(
        <PromptCard
          {...defaultProps}
          tags={["tag1", "tag2", "tag3", "tag4", "tag5"]}
        />,
      );
      assert.ok(html.includes("tag1"), "Should show first tag");
      assert.ok(html.includes("+2"), "Should show overflow count");
    });

    it("renders View Details link when detailHref provided", () => {
      const html = render(
        <PromptCard {...defaultProps} detailHref="/prompts/123" />,
      );
      assert.ok(html.includes("View Details"), "Should show View Details");
      assert.ok(html.includes("/prompts/123"), "Should have correct href");
    });

    it("renders Edit button when showActions is true", () => {
      const html = render(
        <PromptCard {...defaultProps} showActions onEdit={() => {}} />,
      );
      assert.ok(html.includes("Edit"), "Should show Edit button");
    });

    it("renders Delete button when showActions is true", () => {
      const html = render(
        <PromptCard {...defaultProps} showActions onDelete={() => {}} />,
      );
      assert.ok(html.includes("Delete"), "Should show Delete button");
    });

    it("renders as Bootstrap Card", () => {
      const html = render(<PromptCard {...defaultProps} />);
      const root = parse(html);
      const card = root.querySelector(".card");
      assert.ok(card, "Should have card class");
    });

    it("has shadow styling", () => {
      const html = render(<PromptCard {...defaultProps} />);
      const root = parse(html);
      const shadow = root.querySelector(".shadow-sm");
      assert.ok(shadow, "Should have shadow-sm class");
    });

    it("renders without tags", () => {
      const html = render(<PromptCard {...defaultProps} tags={[]} />);
      assert.ok(html.includes("Test Prompt"), "Should still render");
    });

    it("renders fallback icon for unknown category", () => {
      const html = render(<PromptCard {...defaultProps} category="unknown" />);
      assert.ok(html.includes("📋"), "Should show fallback icon");
    });
  });
}

