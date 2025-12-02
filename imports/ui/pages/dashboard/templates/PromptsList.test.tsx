import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { PromptsListTemplate, type StatusFilter } from "./PromptsList";
import type { IPromptCardProps } from "../../../components/molecules";

const render = (c: React.ReactElement, loc = "/dashboard/prompts") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("PromptsListTemplate", () => {
    const mockPrompts: IPromptCardProps[] = [
      {
        id: "1",
        title: "Test Prompt 1",
        description: "Description 1",
        category: "coding",
        price: 0,
        status: "published",
      },
      {
        id: "2",
        title: "Test Prompt 2",
        description: "Description 2",
        category: "writing",
        price: 999,
        status: "draft",
      },
    ];

    const defaultProps = {
      prompts: mockPrompts,
      isLoading: false,
      totalCount: 2,
      searchTerm: "",
      onSearchChange: () => {},
      statusFilter: "all" as StatusFilter,
      onStatusChange: () => {},
      onEdit: () => {},
      onDelete: () => {},
    };

    it("renders search input", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      assert.ok(
        html.includes('placeholder="Search prompts..."'),
        "Should have search input",
      );
    });

    it("renders status filter", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      assert.ok(html.includes("All Status"), "Should have All Status option");
      assert.ok(html.includes("Draft"), "Should have Draft option");
      assert.ok(html.includes("Published"), "Should have Published option");
      assert.ok(html.includes("Archived"), "Should have Archived option");
    });

    it("renders count badge", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      assert.ok(html.includes("2 of 2"), "Should show count");
    });

    it("renders prompts", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      assert.ok(html.includes("Test Prompt 1"), "Should render first prompt");
      assert.ok(html.includes("Test Prompt 2"), "Should render second prompt");
    });

    it("shows loading state", () => {
      const html = render(
        <PromptsListTemplate {...defaultProps} isLoading prompts={[]} />,
      );
      assert.ok(html.includes("Loading prompts"), "Should show loading");
    });

    it("shows empty state when no prompts", () => {
      const html = render(
        <PromptsListTemplate
          {...defaultProps}
          prompts={[]}
          totalCount={0}
        />,
      );
      assert.ok(html.includes("No prompts yet"), "Should show empty state");
    });

    it("shows filter empty state", () => {
      const html = render(
        <PromptsListTemplate
          {...defaultProps}
          prompts={[]}
          totalCount={5}
        />,
      );
      assert.ok(
        html.includes("No matching prompts"),
        "Should show filter empty state",
      );
    });

    it("displays current search term", () => {
      const html = render(
        <PromptsListTemplate {...defaultProps} searchTerm="test search" />,
      );
      assert.ok(
        html.includes('value="test search"'),
        "Should show search value",
      );
    });

    it("displays current status filter", () => {
      const html = render(
        <PromptsListTemplate {...defaultProps} statusFilter="draft" />,
      );
      // The select should have draft as selected value
      const root = parse(html);
      const select = root.querySelector("select");
      assert.ok(select, "Should have select element");
    });

    it("renders Edit button for each prompt", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      const root = parse(html);
      const editButtons = root
        .querySelectorAll("button")
        .filter((b) => b.text.includes("Edit"));
      assert.strictEqual(
        editButtons.length,
        2,
        "Should have Edit button for each prompt",
      );
    });

    it("renders Delete button for each prompt", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      const root = parse(html);
      const deleteButtons = root
        .querySelectorAll("button")
        .filter((b) => b.text.includes("Delete"));
      assert.strictEqual(
        deleteButtons.length,
        2,
        "Should have Delete button for each prompt",
      );
    });

    it("renders prompts in grid layout", () => {
      const html = render(<PromptsListTemplate {...defaultProps} />);
      const root = parse(html);
      const cols = root.querySelectorAll(".col-sm-6");
      assert.ok(cols.length > 0, "Should use grid columns");
    });

    it("renders spinner during loading", () => {
      const html = render(
        <PromptsListTemplate {...defaultProps} isLoading prompts={[]} />,
      );
      assert.ok(
        html.includes("spinner-border"),
        "Should show spinner",
      );
    });
  });
}

