import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ServerErrorTemplate } from "./ServerError";

// No StaticRouter needed - ServerErrorTemplate uses plain <a> tags
const render = (c: React.ReactElement) => renderToStaticMarkup(c);

if (Meteor.isServer) {
  describe("ServerErrorTemplate", () => {
    const defaultProps = {
      code: 500,
      title: "Server Error",
      description: "Something went wrong on our end.",
      links: [
        { label: "Go Home", href: "/" },
        { label: "Try Again", href: "/retry" },
      ],
      brand: "TestBrand",
    };

    it("renders error code", () => {
      const html = render(<ServerErrorTemplate {...defaultProps} />);
      assert.ok(html.includes("500"), "Should render error code");
    });

    it("renders title", () => {
      const html = render(<ServerErrorTemplate {...defaultProps} />);
      assert.ok(html.includes("Server Error"), "Should render title");
    });

    it("renders description", () => {
      const html = render(<ServerErrorTemplate {...defaultProps} />);
      assert.ok(
        html.includes("Something went wrong"),
        "Should render description",
      );
    });

    it("renders brand in header", () => {
      const html = render(<ServerErrorTemplate {...defaultProps} />);
      assert.ok(html.includes("TestBrand"), "Should render brand");
    });

    it("renders navigation links as anchor tags", () => {
      const html = render(<ServerErrorTemplate {...defaultProps} />);
      const root = parse(html);

      const homeLink = root.querySelector('a[href="/"]');
      const retryLink = root.querySelector('a[href="/retry"]');

      assert.ok(homeLink, "Should have home link");
      assert.ok(retryLink, "Should have retry link");
    });

    it("renders primary button for first link", () => {
      const html = render(<ServerErrorTemplate {...defaultProps} />);
      assert.ok(html.includes("btn-primary"), "Should have primary button");
    });

    it("renders with danger color for error code", () => {
      const html = render(<ServerErrorTemplate {...defaultProps} />);
      assert.ok(html.includes("text-danger"), "Should have danger text color");
    });

    it("renders with different error code", () => {
      const html = render(<ServerErrorTemplate {...defaultProps} code={503} />);
      assert.ok(html.includes("503"), "Should render custom error code");
    });

    it("renders with custom title", () => {
      const html = render(
        <ServerErrorTemplate {...defaultProps} title="Service Unavailable" />,
      );
      assert.ok(
        html.includes("Service Unavailable"),
        "Should render custom title",
      );
    });

    it("renders footer with copyright", () => {
      const html = render(<ServerErrorTemplate {...defaultProps} />);
      const year = new Date().getFullYear().toString();
      assert.ok(html.includes(year), "Should include current year");
    });

    it("has proper layout structure", () => {
      const html = render(<ServerErrorTemplate {...defaultProps} />);
      const root = parse(html);

      const header = root.querySelector("header");
      const main = root.querySelector("main");
      const footer = root.querySelector("footer");

      assert.ok(header, "Should have header");
      assert.ok(main, "Should have main");
      assert.ok(footer, "Should have footer");
    });

    it("can be rendered without React Router", () => {
      // This test verifies the template works outside of router context
      // (important for SSR error fallback)
      const html = render(<ServerErrorTemplate {...defaultProps} />);
      assert.ok(html.length > 0, "Should render without router context");
    });
  });
}

