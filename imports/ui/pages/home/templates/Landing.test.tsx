import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { LandingTemplate } from "./Landing";

const render = (c: React.ReactElement, loc = "/test") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("LandingTemplate", () => {
    const defaultProps = {
      // NavBar
      brand: "TestBrand",
      navLinks: [{ label: "Home", href: "/" }],
      navCta: { label: "Sign Up", href: "/signup" },

      // Hero
      heroHeadline: "Welcome Hero",
      heroSubheadline: "Hero subheadline text",
      heroCtas: [{ label: "Get Started", href: "/start", variant: "primary" as const }],
      heroBadge: "New",

      // Features
      featuresTitle: "Our Features",
      featuresSubtitle: "Why choose us",
      features: [
        { icon: "⚡", title: "Fast", description: "Lightning speed" },
      ],

      // Testimonials
      testimonialsTitle: "What People Say",
      testimonials: [
        { quote: "Amazing!", author: "Jane", role: "CEO", company: "Corp" },
      ],

      // CTA Banner
      ctaHeadline: "Ready?",
      ctaDescription: "Start now",
      ctaLabel: "Begin",
      ctaHref: "/begin",

      // Footer
      footerTagline: "Building great things",
      footerColumns: [
        { title: "Links", links: [{ label: "About", href: "/about" }] },
      ],
      footerCopyright: "© 2024 TestBrand",
      footerLegalLinks: [{ label: "Privacy", href: "/privacy" }],
    };

    // Structure tests
    it("renders full-height layout", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      const root = parse(html);
      const container = root.querySelector(".min-vh-100");
      assert.ok(container, "Should have min-vh-100 class");
    });

    it("renders main element", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      const root = parse(html);
      const main = root.querySelector("main");
      assert.ok(main, "Should render main element");
    });

    it("renders nav element", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      const root = parse(html);
      const nav = root.querySelector("nav");
      assert.ok(nav, "Should render nav element");
    });

    it("renders footer element", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      const root = parse(html);
      const footer = root.querySelector("footer");
      assert.ok(footer, "Should render footer element");
    });

    // NavBar section
    it("renders brand in navbar", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(html.includes("TestBrand"), "Should render brand");
    });

    // Hero section
    it("renders hero headline", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(html.includes("Welcome Hero"), "Should render hero headline");
    });

    it("renders hero subheadline", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(
        html.includes("Hero subheadline text"),
        "Should render subheadline",
      );
    });

    it("renders hero badge", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(html.includes("New"), "Should render hero badge");
    });

    // Features section
    it("renders features title", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(html.includes("Our Features"), "Should render features title");
    });

    it("renders features subtitle", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(html.includes("Why choose us"), "Should render subtitle");
    });

    it("renders feature card", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(html.includes("Fast"), "Should render feature title");
      assert.ok(html.includes("Lightning speed"), "Should render feature desc");
    });

    it("renders empty features array", () => {
      const html = render(<LandingTemplate {...defaultProps} features={[]} />);
      assert.ok(html.includes("Our Features"), "Should still render section");
    });

    it("renders multiple features", () => {
      const multiFeatures = {
        ...defaultProps,
        features: [
          { icon: "⚡", title: "Fast", description: "Speed" },
          { icon: "🔒", title: "Secure", description: "Safe" },
          { icon: "🚀", title: "Scalable", description: "Grows" },
        ],
      };
      const html = render(<LandingTemplate {...multiFeatures} />);
      assert.ok(html.includes("Fast"), "Should render first feature");
      assert.ok(html.includes("Secure"), "Should render second feature");
      assert.ok(html.includes("Scalable"), "Should render third feature");
    });

    // Testimonials section
    it("renders testimonials title", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(html.includes("What People Say"), "Should render title");
    });

    it("renders testimonial card", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(html.includes("Amazing!"), "Should render testimonial quote");
      assert.ok(html.includes("Jane"), "Should render author");
    });

    it("renders empty testimonials array", () => {
      const html = render(
        <LandingTemplate {...defaultProps} testimonials={[]} />,
      );
      assert.ok(html.includes("What People Say"), "Should still render section");
    });

    it("renders multiple testimonials", () => {
      const multiTest = {
        ...defaultProps,
        testimonials: [
          { quote: "Q1", author: "A1", role: "R1", company: "C1" },
          { quote: "Q2", author: "A2", role: "R2", company: "C2" },
          { quote: "Q3", author: "A3", role: "R3", company: "C3" },
        ],
      };
      const html = render(<LandingTemplate {...multiTest} />);
      assert.ok(html.includes("A1"), "Should render first author");
      assert.ok(html.includes("A2"), "Should render second author");
      assert.ok(html.includes("A3"), "Should render third author");
    });

    // CTA Banner section
    it("renders CTA headline", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(html.includes("Ready?"), "Should render CTA headline");
    });

    it("renders CTA description", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(html.includes("Start now"), "Should render CTA description");
    });

    it("renders CTA button", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(html.includes("Begin"), "Should render CTA button");
    });

    // Footer section
    it("renders footer tagline", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(
        html.includes("Building great things"),
        "Should render tagline",
      );
    });

    it("renders footer copyright", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(html.includes("© 2024 TestBrand"), "Should render copyright");
    });

    it("renders footer legal links", () => {
      const html = render(<LandingTemplate {...defaultProps} />);
      assert.ok(html.includes("Privacy"), "Should render legal link");
    });

    // Edge cases
    it("renders without optional navCta", () => {
      const { navCta: _, ...propsWithoutCta } = defaultProps;
      const html = render(<LandingTemplate {...propsWithoutCta} />);
      assert.ok(html.includes("TestBrand"), "Should still render");
    });

    it("renders without optional heroBadge", () => {
      const { heroBadge: _, ...propsWithoutBadge } = defaultProps;
      const html = render(<LandingTemplate {...propsWithoutBadge} />);
      assert.ok(html.includes("Welcome Hero"), "Should still render hero");
    });

    it("renders without optional footerLegalLinks", () => {
      const { footerLegalLinks: _, ...propsWithoutLegal } = defaultProps;
      const html = render(<LandingTemplate {...propsWithoutLegal} />);
      assert.ok(html.includes("© 2024 TestBrand"), "Should still render");
    });
  });
}

