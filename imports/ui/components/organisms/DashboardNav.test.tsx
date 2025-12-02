import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { DashboardNav, type IDashboardNavItem } from "./DashboardNav";

const render = (c: React.ReactElement, loc = "/dashboard") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("DashboardNav Component", () => {
    const defaultItems: IDashboardNavItem[] = [
      { label: "Overview", href: "/dashboard", icon: "📊" },
      { label: "Prompts", href: "/dashboard/prompts", icon: "📝" },
      { label: "Purchases", href: "/dashboard/purchases", icon: "🛒" },
    ];

    it("renders brand", () => {
      const html = render(<DashboardNav items={defaultItems} />);
      assert.ok(html.includes("Dashboard"), "Should render default brand");
    });

    it("renders custom brand", () => {
      const html = render(
        <DashboardNav items={defaultItems} brand="My Dashboard" />,
      );
      assert.ok(html.includes("My Dashboard"), "Should render custom brand");
    });

    it("renders all navigation items", () => {
      const html = render(<DashboardNav items={defaultItems} />);
      assert.ok(html.includes("Overview"), "Should render Overview");
      assert.ok(html.includes("Prompts"), "Should render Prompts");
      assert.ok(html.includes("Purchases"), "Should render Purchases");
    });

    it("renders item icons", () => {
      const html = render(<DashboardNav items={defaultItems} />);
      assert.ok(html.includes("📊"), "Should render Overview icon");
      assert.ok(html.includes("📝"), "Should render Prompts icon");
      assert.ok(html.includes("🛒"), "Should render Purchases icon");
    });

    it("renders item hrefs", () => {
      const html = render(<DashboardNav items={defaultItems} />);
      assert.ok(
        html.includes('href="/dashboard"'),
        "Should have dashboard href",
      );
      assert.ok(
        html.includes('href="/dashboard/prompts"'),
        "Should have prompts href",
      );
    });

    it("renders Back to Site link", () => {
      const html = render(<DashboardNav items={defaultItems} />);
      assert.ok(html.includes("Back to Site"), "Should render back link");
      assert.ok(html.includes('href="/"'), "Should link to home");
    });

    it("highlights active item based on exact match", () => {
      const html = render(
        <DashboardNav items={defaultItems} />,
        "/dashboard",
      );
      assert.ok(
        html.includes("bg-primary"),
        "Should have active styling for exact match",
      );
    });

    it("highlights active item based on prefix match", () => {
      const html = render(
        <DashboardNav items={defaultItems} />,
        "/dashboard/prompts/new",
      );
      // The prompts item should be highlighted for /dashboard/prompts/*
      const root = parse(html);
      const activeLinks = root.querySelectorAll(".bg-primary");
      assert.ok(
        activeLinks.length >= 1,
        "Should have active link for prefix match",
      );
    });

    it("renders as Nav component", () => {
      const html = render(<DashboardNav items={defaultItems} />);
      const root = parse(html);
      const nav = root.querySelector("nav") || root.querySelector(".nav");
      assert.ok(nav, "Should have nav element");
    });

    it("renders empty when no items", () => {
      const html = render(<DashboardNav items={[]} />);
      assert.ok(html.includes("Dashboard"), "Should still render brand");
      assert.ok(html.includes("Back to Site"), "Should still render back link");
    });

    it("renders nav items with proper structure", () => {
      const html = render(<DashboardNav items={defaultItems} />);
      const root = parse(html);
      const navItems = root.querySelectorAll(".nav-item");
      assert.strictEqual(
        navItems.length,
        defaultItems.length,
        "Should render all nav items",
      );
    });

    it("renders user email when provided", () => {
      const html = render(
        <DashboardNav items={defaultItems} userEmail="test@example.com" />,
      );
      assert.ok(html.includes("test@example.com"), "Should render user email");
      assert.ok(html.includes("👤"), "Should render user icon");
    });

    it("renders sign out button when onLogout provided", () => {
      const html = render(
        <DashboardNav
          items={defaultItems}
          userEmail="test@example.com"
          onLogout={() => {}}
        />,
      );
      assert.ok(html.includes("Sign Out"), "Should render sign out button");
    });

    it("does not render user section without email", () => {
      const html = render(<DashboardNav items={defaultItems} />);
      assert.ok(!html.includes("👤"), "Should not render user icon without email");
    });
  });
}

