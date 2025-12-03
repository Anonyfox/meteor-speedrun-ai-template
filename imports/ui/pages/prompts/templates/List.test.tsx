import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { PromptsListTemplate } from "./List";

const render = (c: React.ReactElement, loc = "/prompts") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("PromptsListTemplate", () => {
    const defaultProps = {
      brand: "Speedrun",
      navLinks: [{ label: "Home", href: "/" }],
      title: "Prompt Marketplace",
      subtitle: "Browse amazing prompts",
      categories: ["coding", "writing", "image"],
      selectedCategory: null,
      onCategorySelect: () => {},
      prompts: [
        {
          id: "1",
          title: "Test Prompt 1",
          description: "First test description",
          category: "coding",
          price: 0,
        },
        {
          id: "2",
          title: "Test Prompt 2",
          description: "Second test description",
          category: "writing",
          price: 500,
        },
      ],
    };

    it("renders NavBar with brand", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      assert.ok(html.includes("Speedrun"), "Should render brand");
    });

    it("renders page title", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      assert.ok(html.includes("Prompt Marketplace"), "Should render title");
    });

    it("renders subtitle", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      assert.ok(html.includes("Browse amazing prompts"), "Should render subtitle");
    });

    it("renders without subtitle", () => {
      const html = render(
        <PromptsListTemplate {...defaultProps} subtitle={undefined} />,
      );
      assert.ok(html.includes("Prompt Marketplace"), "Should still render");
    });

    it("renders CategoryFilter", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      assert.ok(html.includes("coding"), "Should render category option");
      assert.ok(html.includes("writing"), "Should render category option");
    });

    it("renders prompt count for multiple prompts", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      assert.ok(html.includes("2 prompts found"), "Should show count");
    });

    it("renders singular prompt count", () => {
      const html = render(
        <PromptsListTemplate
          {...defaultProps}
          prompts={[defaultProps.prompts[0]]}
        />,
      );
      assert.ok(html.includes("1 prompt found"), "Should show singular");
    });

    it("renders prompts in grid", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      assert.ok(html.includes("Test Prompt 1"), "Should render first prompt");
      assert.ok(html.includes("Test Prompt 2"), "Should render second prompt");
    });

    it("renders prompt descriptions", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      assert.ok(html.includes("First test"), "Should render description");
    });

    it("renders PromptPreview cards", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      assert.ok(html.includes("View Prompt"), "Should render preview links");
    });

    it("renders empty state when no prompts", () => {
      const html = render(
        <PromptsListTemplate {...defaultProps} prompts={[]} />,
      );
      assert.ok(html.includes("🔍"), "Should show search icon");
      assert.ok(html.includes("No prompts found"), "Should show empty message");
    });

    it("shows zero count for empty results", () => {
      const html = render(
        <PromptsListTemplate {...defaultProps} prompts={[]} />,
      );
      assert.ok(html.includes("0 prompts found"), "Should show zero count");
    });

    it("has full height layout", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      const root = parse(html);
      const container = root.querySelector(".min-vh-100");
      assert.ok(container, "Should have min-vh-100 class");
    });

    it("renders grid columns", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      const root = parse(html);
      const cols = root.querySelectorAll(".col-sm-6");
      assert.ok(cols.length >= 2, "Should have grid columns");
    });

    it("uses secondary background", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      const root = parse(html);
      const main = root.querySelector(".bg-body-secondary");
      assert.ok(main, "Should have secondary background");
    });
  });
}

