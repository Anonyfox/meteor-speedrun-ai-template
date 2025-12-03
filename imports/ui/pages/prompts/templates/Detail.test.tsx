import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { PromptDetailTemplate } from "./Detail";

const render = (c: React.ReactElement, loc = "/prompts/123") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("PromptDetailTemplate", () => {
    const defaultProps = {
      brand: "Speedrun",
      navLinks: [{ label: "Marketplace", href: "/prompts" }],
      breadcrumbItems: [
        { label: "Prompts", href: "/prompts" },
        { label: "Test Prompt", active: true },
      ],
      title: "Test Prompt Title",
      description: "This is a test prompt description",
      category: "coding",
      tags: ["ai", "productivity"],
      price: 999,
      authorName: "John Doe",
      createdAt: "Jan 1, 2025",
      isPurchased: false,
      isOwner: false,
      isLoggedIn: true,
    };

    it("renders NavBar with brand", () => {
      const html = render(<PromptDetailTemplate {...defaultProps} />);
      assert.ok(html.includes("Speedrun"), "Should render brand");
    });

    it("renders breadcrumb navigation", () => {
      const html = render(<PromptDetailTemplate {...defaultProps} />);
      assert.ok(html.includes("Prompts"), "Should render breadcrumb");
    });

    it("renders prompt title", () => {
      const html = render(<PromptDetailTemplate {...defaultProps} />);
      assert.ok(html.includes("Test Prompt Title"), "Should render title");
    });

    it("renders prompt description", () => {
      const html = render(<PromptDetailTemplate {...defaultProps} />);
      assert.ok(html.includes("test prompt description"), "Should render description");
    });

    it("renders category badge", () => {
      const html = render(<PromptDetailTemplate {...defaultProps} />);
      assert.ok(html.includes("coding"), "Should render category");
    });

    it("renders tags", () => {
      const html = render(<PromptDetailTemplate {...defaultProps} />);
      assert.ok(html.includes("#ai"), "Should render first tag");
      assert.ok(html.includes("#productivity"), "Should render second tag");
    });

    it("renders formatted price", () => {
      const html = render(<PromptDetailTemplate {...defaultProps} />);
      assert.ok(html.includes("$9.99"), "Should render formatted price");
    });

    it("renders Free for price 0", () => {
      const html = render(<PromptDetailTemplate {...defaultProps} price={0} />);
      assert.ok(html.includes("Free"), "Should show Free");
    });

    it("renders author name", () => {
      const html = render(<PromptDetailTemplate {...defaultProps} />);
      assert.ok(html.includes("John Doe"), "Should render author");
    });

    it("renders Anonymous when no author", () => {
      const html = render(
        <PromptDetailTemplate {...defaultProps} authorName={undefined} />,
      );
      assert.ok(html.includes("Anonymous"), "Should show Anonymous");
    });

    it("renders published date", () => {
      const html = render(<PromptDetailTemplate {...defaultProps} />);
      assert.ok(html.includes("Jan 1, 2025"), "Should render date");
    });

    it("shows Your Prompt badge when owner", () => {
      const html = render(
        <PromptDetailTemplate {...defaultProps} isOwner={true} />,
      );
      assert.ok(html.includes("Your Prompt"), "Should show owner badge");
    });

    it("shows Purchased badge when purchased", () => {
      const html = render(
        <PromptDetailTemplate {...defaultProps} isPurchased={true} />,
      );
      assert.ok(html.includes("Purchased"), "Should show purchased badge");
    });

    it("shows locked message when content not accessible", () => {
      const html = render(<PromptDetailTemplate {...defaultProps} />);
      assert.ok(html.includes("🔒"), "Should show lock icon");
      assert.ok(
        html.includes("Purchase this prompt"),
        "Should show purchase message",
      );
    });

    it("shows content when accessible", () => {
      const html = render(
        <PromptDetailTemplate
          {...defaultProps}
          content="This is the secret prompt content"
        />,
      );
      assert.ok(
        html.includes("secret prompt content"),
        "Should render content",
      );
      assert.ok(html.includes("Prompt Content"), "Should show content header");
    });

    it("shows Copy Prompt button when content accessible", () => {
      const html = render(
        <PromptDetailTemplate {...defaultProps} content="Some content" />,
      );
      assert.ok(html.includes("Copy Prompt"), "Should show copy button");
    });

    it("shows Purchase Now button for logged in users", () => {
      const html = render(
        <PromptDetailTemplate {...defaultProps} isLoggedIn={true} />,
      );
      assert.ok(html.includes("Purchase Now"), "Should show purchase button");
    });

    it("shows Get Free Prompt for free prompts", () => {
      const html = render(
        <PromptDetailTemplate {...defaultProps} price={0} isLoggedIn={true} />,
      );
      assert.ok(html.includes("Get Free Prompt"), "Should show free button");
    });

    it("shows Sign Up link for logged out users", () => {
      const html = render(
        <PromptDetailTemplate {...defaultProps} isLoggedIn={false} />,
      );
      assert.ok(html.includes("Sign Up to Purchase"), "Should show sign up");
    });

    it("shows Processing state when purchasing", () => {
      const html = render(
        <PromptDetailTemplate {...defaultProps} isPurchasing={true} />,
      );
      assert.ok(html.includes("Processing"), "Should show processing");
    });

    it("renders Back to Marketplace link", () => {
      const html = render(<PromptDetailTemplate {...defaultProps} />);
      assert.ok(html.includes("Back to Marketplace"), "Should have back link");
      assert.ok(html.includes("/prompts"), "Should link to prompts");
    });

    it("has full height layout", () => {
      const html = render(<PromptDetailTemplate {...defaultProps} />);
      const root = parse(html);
      const container = root.querySelector(".min-vh-100");
      assert.ok(container, "Should have min-vh-100 class");
    });

    it("renders without tags", () => {
      const html = render(
        <PromptDetailTemplate {...defaultProps} tags={[]} />,
      );
      assert.ok(html.includes("Test Prompt Title"), "Should still render");
    });
  });
}

