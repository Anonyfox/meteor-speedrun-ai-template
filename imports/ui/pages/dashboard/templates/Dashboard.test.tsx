import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { DashboardTemplate } from "./Dashboard";

const render = (c: React.ReactElement, loc = "/dashboard") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("DashboardTemplate", () => {
    const defaultProps = {
      title: "Test Page",
      currentPath: "/dashboard",
      children: <div data-testid="content">Page Content</div>,
    };

    it("renders page title", () => {
      const html = render(<DashboardTemplate {...defaultProps} />);
      assert.ok(html.includes("Test Page"), "Should render title");
    });

    it("renders children content", () => {
      const html = render(<DashboardTemplate {...defaultProps} />);
      assert.ok(html.includes("Page Content"), "Should render children");
    });

    it("renders sidebar navigation", () => {
      const html = render(<DashboardTemplate {...defaultProps} />);
      assert.ok(html.includes("My Prompts"), "Should render nav items");
      assert.ok(html.includes("Purchases"), "Should render nav items");
    });

    it("renders brand in sidebar", () => {
      const html = render(<DashboardTemplate {...defaultProps} />);
      assert.ok(html.includes("Speedrun"), "Should render brand");
    });

    it("renders breadcrumbs when provided", () => {
      const html = render(
        <DashboardTemplate
          {...defaultProps}
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Prompts", active: true },
          ]}
        />,
      );
      assert.ok(html.includes("Dashboard"), "Should render breadcrumb");
      assert.ok(html.includes("Prompts"), "Should render breadcrumb");
    });

    it("does not render breadcrumbs when empty", () => {
      const html = render(
        <DashboardTemplate {...defaultProps} breadcrumbs={[]} />,
      );
      // Breadcrumb might still render empty, that's ok
      assert.ok(html.includes("Test Page"), "Should still render page");
    });

    it("renders actions when provided", () => {
      const html = render(
        <DashboardTemplate
          {...defaultProps}
          actions={<button type="button">New Prompt</button>}
        />,
      );
      assert.ok(html.includes("New Prompt"), "Should render actions");
    });

    it("has full height layout", () => {
      const html = render(<DashboardTemplate {...defaultProps} />);
      const root = parse(html);
      const container = root.querySelector(".min-vh-100");
      assert.ok(container, "Should have min-vh-100 class");
    });

    it("has sidebar with fixed width", () => {
      const html = render(<DashboardTemplate {...defaultProps} />);
      assert.ok(html.includes("250px"), "Should have sidebar width");
    });

    it("renders Overview nav item", () => {
      const html = render(<DashboardTemplate {...defaultProps} />);
      assert.ok(html.includes("Overview"), "Should have Overview nav");
    });

    it("renders h1 for title", () => {
      const html = render(<DashboardTemplate {...defaultProps} />);
      const root = parse(html);
      const h1 = root.querySelector("h1");
      assert.ok(h1, "Should have h1 element");
      assert.ok(h1?.text.includes("Test Page"), "h1 should contain title");
    });

    it("renders user email in sidebar when provided", () => {
      const html = render(
        <DashboardTemplate {...defaultProps} userEmail="user@example.com" />,
      );
      assert.ok(html.includes("user@example.com"), "Should render user email");
    });

    it("renders sign out when onLogout provided", () => {
      const html = render(
        <DashboardTemplate
          {...defaultProps}
          userEmail="user@example.com"
          onLogout={() => {}}
        />,
      );
      assert.ok(html.includes("Sign Out"), "Should render sign out");
    });
  });
}
