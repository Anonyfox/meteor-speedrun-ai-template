import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PromptForm, type IPromptFormData } from "./PromptForm";

if (Meteor.isServer) {
  describe("PromptForm Component", () => {
    const defaultValues: IPromptFormData = {
      title: "",
      description: "",
      content: "",
      category: "coding",
      tags: [],
      price: 0,
    };

    const defaultProps = {
      mode: "create" as const,
      values: defaultValues,
      onChange: () => {},
      onSubmit: () => {},
      onCancel: () => {},
    };

    it("renders create mode title", () => {
      const html = renderToStaticMarkup(<PromptForm {...defaultProps} />);
      assert.ok(html.includes("Create New Prompt"), "Should show create title");
    });

    it("renders edit mode title", () => {
      const html = renderToStaticMarkup(
        <PromptForm {...defaultProps} mode="edit" />,
      );
      assert.ok(html.includes("Edit Prompt"), "Should show edit title");
    });

    it("renders title input", () => {
      const html = renderToStaticMarkup(<PromptForm {...defaultProps} />);
      assert.ok(html.includes('id="prompt-title"'), "Should have title input");
    });

    it("renders category select", () => {
      const html = renderToStaticMarkup(<PromptForm {...defaultProps} />);
      assert.ok(
        html.includes('id="prompt-category"'),
        "Should have category select",
      );
    });

    it("renders all category options", () => {
      const html = renderToStaticMarkup(<PromptForm {...defaultProps} />);
      assert.ok(html.includes("Coding"), "Should have Coding option");
      assert.ok(html.includes("Writing"), "Should have Writing option");
      assert.ok(html.includes("Image Generation"), "Should have Image option");
      assert.ok(html.includes("Chat"), "Should have Chat option");
      assert.ok(html.includes("Business"), "Should have Business option");
      assert.ok(html.includes("Other"), "Should have Other option");
    });

    it("renders price input", () => {
      const html = renderToStaticMarkup(<PromptForm {...defaultProps} />);
      assert.ok(html.includes('id="prompt-price"'), "Should have price input");
    });

    it("renders tags input", () => {
      const html = renderToStaticMarkup(<PromptForm {...defaultProps} />);
      assert.ok(html.includes('id="prompt-tags"'), "Should have tags input");
    });

    it("renders description textarea", () => {
      const html = renderToStaticMarkup(<PromptForm {...defaultProps} />);
      assert.ok(
        html.includes('id="prompt-description"'),
        "Should have description textarea",
      );
    });

    it("renders content textarea", () => {
      const html = renderToStaticMarkup(<PromptForm {...defaultProps} />);
      assert.ok(
        html.includes('id="prompt-content"'),
        "Should have content textarea",
      );
    });

    it("renders Create Draft button in create mode", () => {
      const html = renderToStaticMarkup(<PromptForm {...defaultProps} />);
      assert.ok(html.includes("Create Draft"), "Should show Create Draft");
    });

    it("renders Save Changes button in edit mode", () => {
      const html = renderToStaticMarkup(
        <PromptForm {...defaultProps} mode="edit" />,
      );
      assert.ok(html.includes("Save Changes"), "Should show Save Changes");
    });

    it("renders Cancel button", () => {
      const html = renderToStaticMarkup(<PromptForm {...defaultProps} />);
      assert.ok(html.includes("Cancel"), "Should show Cancel button");
    });

    it("renders Publish button for drafts", () => {
      const html = renderToStaticMarkup(
        <PromptForm
          {...defaultProps}
          mode="edit"
          status="draft"
          onPublish={() => {}}
        />,
      );
      assert.ok(html.includes("Publish"), "Should show Publish button");
    });

    it("renders Archive button for published", () => {
      const html = renderToStaticMarkup(
        <PromptForm
          {...defaultProps}
          mode="edit"
          status="published"
          onArchive={() => {}}
        />,
      );
      assert.ok(html.includes("Archive"), "Should show Archive button");
    });

    it("shows loading state when submitting", () => {
      const html = renderToStaticMarkup(
        <PromptForm {...defaultProps} isSubmitting />,
      );
      assert.ok(html.includes("Saving..."), "Should show Saving...");
    });

    it("renders error message when provided", () => {
      const html = renderToStaticMarkup(
        <PromptForm {...defaultProps} error="Something went wrong" />,
      );
      assert.ok(html.includes("Something went wrong"), "Should show error");
    });

    it("renders as Bootstrap Card", () => {
      const html = renderToStaticMarkup(<PromptForm {...defaultProps} />);
      const root = parse(html);
      const card = root.querySelector(".card");
      assert.ok(card, "Should have card class");
    });

    it("renders form element", () => {
      const html = renderToStaticMarkup(<PromptForm {...defaultProps} />);
      const root = parse(html);
      const form = root.querySelector("form");
      assert.ok(form, "Should have form element");
    });

    it("displays current values", () => {
      const values: IPromptFormData = {
        title: "My Prompt",
        description: "My description",
        content: "My content",
        category: "writing",
        tags: ["tag1", "tag2"],
        price: 999,
      };
      const html = renderToStaticMarkup(
        <PromptForm {...defaultProps} values={values} />,
      );
      assert.ok(html.includes('value="My Prompt"'), "Should show title value");
      assert.ok(html.includes("My description"), "Should show description");
      assert.ok(html.includes("My content"), "Should show content");
      assert.ok(html.includes("tag1, tag2"), "Should show tags");
    });

    it("disables inputs when submitting", () => {
      const html = renderToStaticMarkup(
        <PromptForm {...defaultProps} isSubmitting />,
      );
      const root = parse(html);
      const disabledInputs = root.querySelectorAll("[disabled]");
      assert.ok(disabledInputs.length > 0, "Should have disabled inputs");
    });

    it("has monospace styling for content textarea", () => {
      const html = renderToStaticMarkup(<PromptForm {...defaultProps} />);
      assert.ok(html.includes("font-monospace"), "Should have monospace class");
    });
  });
}

