import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { NotFoundTemplate } from "./NotFound";

const render = (c: React.ReactElement, loc = "/test") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("NotFoundTemplate", () => {
    const defaultProps = {
      code: 404,
      title: "Page Not Found",
      description: "The page you're looking for doesn't exist.",
      links: [
        { label: "Go Home", href: "/" },
        { label: "Browse", href: "/prompts" },
      ],
      brand: "TestBrand",
    };

    it("renders error code", () => {
      const html = render(<NotFoundTemplate {...defaultProps} />);
      assert.ok(html.includes("404"), "Should render error code");
    });

    it("renders title", () => {
      const html = render(<NotFoundTemplate {...defaultProps} />);
      assert.ok(html.includes("Page Not Found"), "Should render title");
    });

    it("renders description", () => {
      const html = render(<NotFoundTemplate {...defaultProps} />);
      assert.ok(
        html.includes("doesn&#x27;t exist"),
        "Should render description",
      );
    });

    it("renders brand in header", () => {
      const html = render(<NotFoundTemplate {...defaultProps} />);
      assert.ok(html.includes("TestBrand"), "Should render brand");
    });

    it("renders navigation links", () => {
      const html = render(<NotFoundTemplate {...defaultProps} />);
      const root = parse(html);

      const homeLink = root.querySelector('a[href="/"]');
      const browseLink = root.querySelector('a[href="/prompts"]');

      assert.ok(homeLink, "Should have home link");
      assert.ok(browseLink, "Should have browse link");
    });

    it("renders primary button for first link", () => {
      const html = render(<NotFoundTemplate {...defaultProps} />);
      assert.ok(html.includes("btn-primary"), "Should have primary button");
    });

    it("renders with different error code", () => {
      const html = render(<NotFoundTemplate {...defaultProps} code={500} />);
      assert.ok(html.includes("500"), "Should render custom error code");
    });

    it("renders with custom title", () => {
      const html = render(
        <NotFoundTemplate {...defaultProps} title="Server Error" />,
      );
      assert.ok(html.includes("Server Error"), "Should render custom title");
    });

    it("renders footer with copyright", () => {
      const html = render(<NotFoundTemplate {...defaultProps} />);
      const year = new Date().getFullYear().toString();
      assert.ok(html.includes(year), "Should include current year");
    });

    it("has proper layout structure", () => {
      const html = render(<NotFoundTemplate {...defaultProps} />);
      const root = parse(html);

      const header = root.querySelector("header");
      const main = root.querySelector("main");
      const footer = root.querySelector("footer");

      assert.ok(header, "Should have header");
      assert.ok(main, "Should have main");
      assert.ok(footer, "Should have footer");
    });
  });
}

