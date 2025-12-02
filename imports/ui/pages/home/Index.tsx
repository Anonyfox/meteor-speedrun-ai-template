import React from "react";
import { Helmet } from "react-helmet-async";
import { useAuth, usePrompts } from "../../hooks";
import { LandingTemplate } from "./templates/Landing";

/**
 * Home Page - Smart Container
 *
 * All hooks, state, and data fetching happen here.
 * Passes everything down to the LandingTemplate.
 */
export const HomePage: React.FC = () => {
  const { userId } = useAuth();
  // Fetch public prompts - SSR-safe with suspense hooks
  const { prompts } = usePrompts({ owned: false });

  // Take first 6 for featured section
  const featuredPrompts = prompts.slice(0, 6).map((p) => ({
    id: p._id || "",
    title: p.title,
    description: p.description,
    category: p.category,
    price: p.price,
  }));

  return (
    <>
      <Helmet>
        <title>Speedrun - Ship your SaaS in days, not months</title>
        <meta
          name="description"
          content="Production-ready Meteor template with React, TypeScript, SSR, and Atomic Design."
        />
      </Helmet>
      <LandingTemplate
        // NavBar
        brand="Speedrun"
        navLinks={[
          { label: "Marketplace", href: "/prompts" },
          { label: "Dashboard", href: "/dashboard" },
        ]}
        navCta={
          userId
            ? { label: "My Account", href: "/account" }
            : { label: "Get Started", href: "/account?mode=register" }
        }
        // Hero
        heroBadge="Prompt Marketplace"
        heroHeadline="Buy & Sell LLM Prompts"
        heroSubheadline="A marketplace for high-quality prompts. Find the perfect prompt for your use case, or share your expertise and earn from your creations."
        heroCtas={[
          { label: "Browse Prompts", href: "/prompts", variant: "primary" },
          { label: "Sell Your Prompts", href: "/dashboard/prompts/new", variant: "outline-primary" },
        ]}
        // Featured Prompts (SSR with public data)
        featuredPromptsTitle="Explore the Marketplace"
        featuredPromptsSubtitle="Discover high-quality prompts crafted by the community"
        featuredPrompts={featuredPrompts}
        // Features
        featuresTitle="Everything you need to ship fast"
        featuresSubtitle="Battle-tested architecture so you can focus on your product, not boilerplate."
        features={[
          {
            icon: "⚡",
            title: "Meteor 3.x",
            description:
              "Full-stack reactivity with native async/await. Real-time by default.",
          },
          {
            icon: "⚛️",
            title: "React 18",
            description:
              "Modern UI with Suspense, concurrent features, and server components ready.",
          },
          {
            icon: "🔷",
            title: "TypeScript",
            description:
              "Strict mode enabled. Catch errors at compile time, not in production.",
          },
          {
            icon: "🚀",
            title: "SSR Ready",
            description:
              "Server-side rendering with automatic data hydration. SEO-friendly out of the box.",
          },
          {
            icon: "🧬",
            title: "Atomic Design",
            description:
              "Scalable component architecture with clear separation of concerns.",
          },
          {
            icon: "🎨",
            title: "Bootstrap 5",
            description:
              "Responsive UI components. No custom CSS needed to look professional.",
          },
        ]}
        // Testimonials
        testimonialsTitle="Loved by developers"
        testimonials={[
          {
            quote:
              "Finally, a Meteor template that doesn't require two days of cleanup before I can start coding.",
            author: "Sarah Chen",
            role: "Senior Developer",
            company: "TechCorp",
          },
          {
            quote:
              "The atomic design structure made our team productive from day one. No more architecture debates.",
            author: "Marcus Johnson",
            role: "Tech Lead",
            company: "StartupXYZ",
          },
          {
            quote:
              "SSR just works. We went from zero to production in a week with great Lighthouse scores.",
            author: "Elena Rodriguez",
            role: "Founder",
            company: "IndieApp",
          },
        ]}
        // CTA Banner
        ctaHeadline="Ready to share your expertise?"
        ctaDescription="Create and sell your prompts in minutes. Free to join."
        ctaLabel="Start Selling"
        ctaHref="/dashboard/prompts/new"
        // Footer
        footerTagline="The marketplace for LLM prompts."
        footerColumns={[
          {
            title: "Marketplace",
            links: [
              { label: "Browse All", href: "/prompts" },
              { label: "Coding Prompts", href: "/prompts?category=coding" },
              { label: "Writing Prompts", href: "/prompts?category=writing" },
            ],
          },
          {
            title: "Sellers",
            links: [
              { label: "Dashboard", href: "/dashboard" },
              { label: "Create Prompt", href: "/dashboard/prompts/new" },
              { label: "My Prompts", href: "/dashboard/prompts" },
            ],
          },
          {
            title: "Account",
            links: [
              { label: "Sign In", href: "/account" },
              { label: "Register", href: "/account?mode=register" },
              { label: "My Purchases", href: "/dashboard/purchases" },
            ],
          },
        ]}
        footerCopyright={`© ${new Date().getFullYear()} Speedrun. All rights reserved.`}
        footerLegalLinks={[
          { label: "Privacy", href: "/privacy" },
          { label: "Terms", href: "/terms" },
        ]}
      />
    </>
  );
};
