import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { Breadcrumb } from "./Breadcrumb";

/**
 * Test helper: Wraps component in StaticRouter for SSR testing
 */
const renderWithRouter = (component: React.ReactElement, location = "/") => {
  return renderToStaticMarkup(
    <StaticRouter location={location}>{component}</StaticRouter>,
  );
};

if (Meteor.isServer) {
  describe("Breadcrumb Component", () => {
    it("renders a single breadcrumb item", () => {
      const items = [{ label: "Home", active: true }];
      const html = renderWithRouter(<Breadcrumb items={items} />);
      const root = parse(html);
      const breadcrumbItems = root.querySelectorAll(".breadcrumb-item");
      assert.strictEqual(breadcrumbItems.length, 1);
      assert.strictEqual(breadcrumbItems[0].text.trim(), "Home");
    });

    it("renders multiple breadcrumb items", () => {
      const items = [
        { label: "Home", href: "/" },
        { label: "Products", href: "/products" },
        { label: "Details", active: true },
      ];
      const html = renderWithRouter(<Breadcrumb items={items} />);
      const root = parse(html);
      const breadcrumbItems = root.querySelectorAll(".breadcrumb-item");
      assert.strictEqual(breadcrumbItems.length, 3);
      assert.strictEqual(breadcrumbItems[0].text.trim(), "Home");
      assert.strictEqual(breadcrumbItems[1].text.trim(), "Products");
      assert.strictEqual(breadcrumbItems[2].text.trim(), "Details");
    });

    it("renders clickable links for items with href", () => {
      const items = [
        { label: "Home", href: "/" },
        { label: "Products", href: "/products" },
      ];
      const html = renderWithRouter(<Breadcrumb items={items} />);
      // Verify both items render
      assert.ok(html.includes("Home"), "Should render Home");
      assert.ok(html.includes("Products"), "Should render Products");
      assert.ok(html.includes('href="/"'), "Should have href for Home");
      assert.ok(
        html.includes('href="/products"'),
        "Should have href for Products",
      );
    });

    it("marks active item with active class", () => {
      const items = [
        { label: "Home", href: "/home" },
        { label: "Current", active: true },
      ];
      // Use a location that doesn't match any href to avoid LinkContainer auto-active
      const html = renderWithRouter(<Breadcrumb items={items} />, "/test");
      const root = parse(html);
      const breadcrumbItems = root.querySelectorAll(".breadcrumb-item");
      assert.strictEqual(breadcrumbItems.length, 2);
      assert.ok(
        !breadcrumbItems[0].classList.contains("active"),
        "First item should not be active",
      );
      assert.ok(
        breadcrumbItems[1].classList.contains("active"),
        "Second item should be active",
      );
    });

    it("does not render link for active item", () => {
      const items = [
        { label: "Home", href: "/" },
        { label: "Current", href: "/current", active: true },
      ];
      const html = renderWithRouter(<Breadcrumb items={items} />);
      const root = parse(html);
      const breadcrumbItems = root.querySelectorAll(".breadcrumb-item");
      // Active item should not have a link element inside
      const activeItem = breadcrumbItems[1];
      const linkInActiveItem = activeItem.querySelector("a");
      assert.strictEqual(
        linkInActiveItem,
        null,
        "Active item should not contain a link",
      );
    });

    it("renders empty breadcrumb for empty items array", () => {
      const items: never[] = [];
      const html = renderWithRouter(<Breadcrumb items={items} />);
      const root = parse(html);
      const breadcrumbItems = root.querySelectorAll(".breadcrumb-item");
      assert.strictEqual(breadcrumbItems.length, 0);
    });

    it("handles items without href gracefully", () => {
      const items = [
        { label: "Non-clickable" },
        { label: "Also non-clickable", active: true },
      ];
      const html = renderWithRouter(<Breadcrumb items={items} />);
      const root = parse(html);
      const breadcrumbItems = root.querySelectorAll(".breadcrumb-item");
      assert.strictEqual(breadcrumbItems.length, 2);
      assert.strictEqual(breadcrumbItems[0].text.trim(), "Non-clickable");
      assert.strictEqual(breadcrumbItems[1].text.trim(), "Also non-clickable");
    });

    it("renders with Bootstrap breadcrumb class", () => {
      const items = [{ label: "Test", active: true }];
      const html = renderWithRouter(<Breadcrumb items={items} />);
      const root = parse(html);
      const breadcrumb = root.querySelector(".breadcrumb");
      assert.ok(breadcrumb, "Should have breadcrumb class");
    });
  });
}
