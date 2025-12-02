import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PromptEditTemplate } from "./PromptEdit";
import type { IPromptFormData } from "../../../components/molecules";

if (Meteor.isServer) {
  describe("PromptEditTemplate", () => {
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

    it("renders form in create mode", () => {
      const html = renderToStaticMarkup(
        <PromptEditTemplate {...defaultProps} />,
      );
      assert.ok(html.includes("Create New Prompt"), "Should show create form");
    });

    it("renders form in edit mode", () => {
      const html = renderToStaticMarkup(
        <PromptEditTemplate {...defaultProps} mode="edit" />,
      );
      assert.ok(html.includes("Edit Prompt"), "Should show edit form");
    });

    it("shows loading state", () => {
      const html = renderToStaticMarkup(
        <PromptEditTemplate {...defaultProps} isLoading />,
      );
      assert.ok(html.includes("Loading prompt"), "Should show loading");
      assert.ok(html.includes("spinner-border"), "Should show spinner");
    });

    it("shows not found state", () => {
      const html = renderToStaticMarkup(
        <PromptEditTemplate {...defaultProps} mode="edit" notFound />,
      );
      assert.ok(html.includes("Prompt not found"), "Should show not found");
    });

    it("renders form when not loading", () => {
      const html = renderToStaticMarkup(
        <PromptEditTemplate {...defaultProps} />,
      );
      assert.ok(html.includes("prompt-title"), "Should render form");
    });

    it("passes error to form", () => {
      const html = renderToStaticMarkup(
        <PromptEditTemplate {...defaultProps} error="Test error" />,
      );
      assert.ok(html.includes("Test error"), "Should show error");
    });

    it("passes status to form in edit mode", () => {
      const html = renderToStaticMarkup(
        <PromptEditTemplate
          {...defaultProps}
          mode="edit"
          status="draft"
          onPublish={() => {}}
        />,
      );
      assert.ok(html.includes("Publish"), "Should show Publish button");
    });

    it("renders centered layout", () => {
      const html = renderToStaticMarkup(
        <PromptEditTemplate {...defaultProps} />,
      );
      const root = parse(html);
      const centered = root.querySelector(".justify-content-center");
      assert.ok(centered, "Should have centered layout");
    });

    it("does not render form when loading", () => {
      const html = renderToStaticMarkup(
        <PromptEditTemplate {...defaultProps} isLoading />,
      );
      assert.ok(
        !html.includes("prompt-title"),
        "Should not render form when loading",
      );
    });

    it("does not render form when not found", () => {
      const html = renderToStaticMarkup(
        <PromptEditTemplate {...defaultProps} notFound />,
      );
      assert.ok(
        !html.includes("prompt-title"),
        "Should not render form when not found",
      );
    });

    it("shows submitting state", () => {
      const html = renderToStaticMarkup(
        <PromptEditTemplate {...defaultProps} isSubmitting />,
      );
      assert.ok(html.includes("Saving"), "Should show saving state");
    });
  });
}

