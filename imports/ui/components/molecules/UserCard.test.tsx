import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { UserCard } from "./UserCard";

if (Meteor.isServer) {
  describe("UserCard Component", () => {
    const defaultProps = {
      email: "user@example.com",
      onLogout: () => {},
    };

    it("renders email address", () => {
      const html = renderToStaticMarkup(<UserCard {...defaultProps} />);
      assert.ok(html.includes("user@example.com"), "Should render email");
    });

    it("renders avatar with first letter of email", () => {
      const html = renderToStaticMarkup(<UserCard {...defaultProps} />);
      const root = parse(html);
      const avatar = root.querySelector(".rounded-circle");
      assert.ok(avatar, "Should have avatar");
      assert.ok(avatar?.text.includes("U"), "Should show first letter");
    });

    it("renders display name when provided", () => {
      const html = renderToStaticMarkup(
        <UserCard {...defaultProps} displayName="John Doe" />,
      );
      assert.ok(html.includes("John Doe"), "Should render display name");
    });

    it("shows Welcome! when no display name", () => {
      const html = renderToStaticMarkup(<UserCard {...defaultProps} />);
      assert.ok(html.includes("Welcome!"), "Should show Welcome");
    });

    it("renders created date when provided", () => {
      const html = renderToStaticMarkup(
        <UserCard {...defaultProps} createdAt="January 2024" />,
      );
      assert.ok(html.includes("January 2024"), "Should render date");
      assert.ok(html.includes("Member since"), "Should have label");
    });

    it("does not render date section when not provided", () => {
      const html = renderToStaticMarkup(<UserCard {...defaultProps} />);
      assert.ok(!html.includes("Member since"), "Should not have date section");
    });

    it("renders logout button", () => {
      const html = renderToStaticMarkup(<UserCard {...defaultProps} />);
      assert.ok(html.includes("Sign Out"), "Should have logout button");
    });

    it("shows logging out state", () => {
      const html = renderToStaticMarkup(
        <UserCard {...defaultProps} isLoggingOut={true} />,
      );
      assert.ok(html.includes("Signing out"), "Should show logging out");
    });

    it("renders as Bootstrap Card", () => {
      const html = renderToStaticMarkup(<UserCard {...defaultProps} />);
      const root = parse(html);
      const card = root.querySelector(".card");
      assert.ok(card, "Should have card class");
    });

    it("uses display name initial for avatar when provided", () => {
      const html = renderToStaticMarkup(
        <UserCard {...defaultProps} displayName="Alice" />,
      );
      const root = parse(html);
      const avatar = root.querySelector(".rounded-circle");
      assert.ok(avatar?.text.includes("A"), "Should show A for Alice");
    });

    it("has shadow styling", () => {
      const html = renderToStaticMarkup(<UserCard {...defaultProps} />);
      const root = parse(html);
      const card = root.querySelector(".shadow-lg");
      assert.ok(card, "Should have shadow-lg class");
    });

    it("has danger variant on logout button", () => {
      const html = renderToStaticMarkup(<UserCard {...defaultProps} />);
      const root = parse(html);
      const button = root.querySelector(".btn-outline-danger");
      assert.ok(button, "Should have danger variant");
    });
  });
}

