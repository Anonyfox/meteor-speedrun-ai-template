import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CategoryFilter } from "./CategoryFilter";

if (Meteor.isServer) {
  describe("CategoryFilter Component", () => {
    const categories = ["coding", "writing", "image"];

    it("renders All badge", () => {
      const html = renderToStaticMarkup(
        <CategoryFilter
          categories={categories}
          selected={null}
          onSelect={() => {}}
        />,
      );
      assert.ok(html.includes("All"), "Should render All badge");
    });

    it("renders all category badges", () => {
      const html = renderToStaticMarkup(
        <CategoryFilter
          categories={categories}
          selected={null}
          onSelect={() => {}}
        />,
      );
      const root = parse(html);
      const badges = root.querySelectorAll(".badge");
      // All + 3 categories
      assert.strictEqual(badges.length, 4, "Should render 4 badges");
    });

    it("highlights selected category", () => {
      const html = renderToStaticMarkup(
        <CategoryFilter
          categories={categories}
          selected="coding"
          onSelect={() => {}}
        />,
      );
      const root = parse(html);
      const badges = root.querySelectorAll(".badge");
      // Find the coding badge (second badge, after All)
      const codingBadge = badges[1];
      assert.ok(
        codingBadge.classList.contains("bg-primary"),
        "Selected category should have primary background",
      );
    });

    it("highlights All when nothing selected", () => {
      const html = renderToStaticMarkup(
        <CategoryFilter
          categories={categories}
          selected={null}
          onSelect={() => {}}
        />,
      );
      const root = parse(html);
      const badges = root.querySelectorAll(".badge");
      const allBadge = badges[0];
      assert.ok(
        allBadge.classList.contains("bg-primary"),
        "All badge should have primary background when selected",
      );
    });

    it("renders empty with no categories", () => {
      const html = renderToStaticMarkup(
        <CategoryFilter categories={[]} selected={null} onSelect={() => {}} />,
      );
      const root = parse(html);
      const badges = root.querySelectorAll(".badge");
      // Only the All badge
      assert.strictEqual(badges.length, 1, "Should only render All badge");
    });
  });
}

