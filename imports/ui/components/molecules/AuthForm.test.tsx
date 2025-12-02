import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { AuthForm } from "./AuthForm";

const render = (c: React.ReactElement, loc = "/test") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("AuthForm Component", () => {
    const defaultProps = {
      mode: "login" as const,
      title: "Sign In",
      submitLabel: "Sign In",
      email: "",
      password: "",
      onEmailChange: () => {},
      onPasswordChange: () => {},
      onSubmit: () => {},
      alternateLink: {
        text: "No account?",
        linkText: "Sign up",
        href: "/register",
      },
    };

    it("renders form title", () => {
      const html = render(<AuthForm {...defaultProps} />);
      assert.ok(html.includes("Sign In"), "Should render title");
    });

    it("renders email input", () => {
      const html = render(<AuthForm {...defaultProps} />);
      assert.ok(html.includes('type="email"'), "Should have email input");
    });

    it("renders password input", () => {
      const html = render(<AuthForm {...defaultProps} />);
      assert.ok(html.includes('type="password"'), "Should have password input");
    });

    it("renders submit button with label", () => {
      const html = render(<AuthForm {...defaultProps} />);
      const root = parse(html);
      const button = root.querySelector('button[type="submit"]');
      assert.ok(button, "Should have submit button");
      assert.ok(button?.text.includes("Sign In"), "Button should have label");
    });

    it("renders alternate link", () => {
      const html = render(<AuthForm {...defaultProps} />);
      assert.ok(html.includes("No account?"), "Should render link text");
      assert.ok(html.includes("Sign up"), "Should render link label");
    });

    it("renders error message when provided", () => {
      const html = render(<AuthForm {...defaultProps} error="Invalid credentials" />);
      assert.ok(html.includes("Invalid credentials"), "Should render error");
    });

    it("does not render error when not provided", () => {
      const html = render(<AuthForm {...defaultProps} />);
      const root = parse(html);
      const alert = root.querySelector(".alert-danger");
      assert.strictEqual(alert, null, "Should not have error alert");
    });

    it("shows loading state", () => {
      const html = render(<AuthForm {...defaultProps} isLoading={true} />);
      assert.ok(html.includes("Please wait"), "Should show loading text");
    });

    it("disables inputs when loading", () => {
      const html = render(<AuthForm {...defaultProps} isLoading={true} />);
      const root = parse(html);
      const inputs = root.querySelectorAll("input[disabled]");
      assert.strictEqual(inputs.length, 2, "Should have 2 disabled inputs");
    });

    it("renders login mode icon", () => {
      const html = render(<AuthForm {...defaultProps} mode="login" />);
      assert.ok(html.includes("👋"), "Should have login icon");
    });

    it("renders register mode icon", () => {
      const html = render(<AuthForm {...defaultProps} mode="register" />);
      assert.ok(html.includes("🚀"), "Should have register icon");
    });

    it("shows password hint in register mode", () => {
      const html = render(<AuthForm {...defaultProps} mode="register" />);
      assert.ok(html.includes("at least 8 characters"), "Should show hint");
    });

    it("renders as Bootstrap Card", () => {
      const html = render(<AuthForm {...defaultProps} />);
      const root = parse(html);
      const card = root.querySelector(".card");
      assert.ok(card, "Should have card class");
    });

    it("renders email value", () => {
      const html = render(<AuthForm {...defaultProps} email="test@example.com" />);
      assert.ok(html.includes('value="test@example.com"'), "Should have email value");
    });

    it("renders welcome message for login", () => {
      const html = render(<AuthForm {...defaultProps} mode="login" />);
      assert.ok(html.includes("Welcome back"), "Should have welcome message");
    });

    it("renders create account message for register", () => {
      const html = render(<AuthForm {...defaultProps} mode="register" />);
      assert.ok(html.includes("Create your account"), "Should have create message");
    });
  });
}

