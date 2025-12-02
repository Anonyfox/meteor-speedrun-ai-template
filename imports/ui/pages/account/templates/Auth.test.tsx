import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { AuthTemplate } from "./Auth";

const render = (c: React.ReactElement, loc = "/test") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("AuthTemplate", () => {
    const defaultProps = {
      brand: "TestBrand",
      children: <div data-testid="content">Test Content</div>,
    };

    it("renders brand name in header", () => {
      const html = render(<AuthTemplate {...defaultProps} />);
      assert.ok(html.includes("TestBrand"), "Should render brand");
    });

    it("renders children content", () => {
      const html = render(<AuthTemplate {...defaultProps} />);
      assert.ok(html.includes("Test Content"), "Should render children");
    });

    it("has full height layout", () => {
      const html = render(<AuthTemplate {...defaultProps} />);
      const root = parse(html);
      const container = root.querySelector(".min-vh-100");
      assert.ok(container, "Should have min-vh-100 class");
    });

    it("has header element", () => {
      const html = render(<AuthTemplate {...defaultProps} />);
      const root = parse(html);
      const header = root.querySelector("header");
      assert.ok(header, "Should have header element");
    });

    it("has main element", () => {
      const html = render(<AuthTemplate {...defaultProps} />);
      const root = parse(html);
      const main = root.querySelector("main");
      assert.ok(main, "Should have main element");
    });

    it("has footer element", () => {
      const html = render(<AuthTemplate {...defaultProps} />);
      const root = parse(html);
      const footer = root.querySelector("footer");
      assert.ok(footer, "Should have footer element");
    });

    it("renders copyright in footer", () => {
      const html = render(<AuthTemplate {...defaultProps} />);
      assert.ok(html.includes("©"), "Should have copyright symbol");
      assert.ok(html.includes("TestBrand"), "Should have brand in footer");
    });

    it("brand links to home", () => {
      const html = render(<AuthTemplate {...defaultProps} />);
      const root = parse(html);
      const link = root.querySelector('a[href="/"]');
      assert.ok(link, "Brand should link to home");
    });

    it("has gradient background style", () => {
      const html = render(<AuthTemplate {...defaultProps} />);
      assert.ok(html.includes("linear-gradient"), "Should have gradient");
    });

    it("renders with different brand", () => {
      const html = render(
        <AuthTemplate brand="AcmeCorp">
          <span>Content</span>
        </AuthTemplate>,
      );
      assert.ok(html.includes("AcmeCorp"), "Should render custom brand");
    });

    it("renders complex children", () => {
      const html = render(
        <AuthTemplate brand="Test">
          <div>
            <h1>Title</h1>
            <p>Description</p>
            <button type="button">Action</button>
          </div>
        </AuthTemplate>,
      );
      assert.ok(html.includes("Title"), "Should render h1");
      assert.ok(html.includes("Description"), "Should render p");
      assert.ok(html.includes("Action"), "Should render button");
    });

    it("renders marketplace link in header", () => {
      const html = render(<AuthTemplate {...defaultProps} />);
      assert.ok(html.includes("Browse Marketplace"), "Should have marketplace link");
      assert.ok(html.includes('href="/prompts"'), "Should link to prompts");
    });
  });
}

