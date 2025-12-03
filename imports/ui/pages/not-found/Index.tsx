import React from "react";
import { Helmet } from "react-helmet-async";
import { NotFoundTemplate } from "./templates/NotFound";

const BRAND = "Speedrun";

/**
 * Not Found Page (404) - Smart Container
 *
 * Handles 404 errors with proper SEO metadata.
 * The actual HTTP 404 status is set by renderWithSSR via route handle.
 */
export const NotFoundPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Page Not Found - {BRAND}</title>
        <meta
          name="description"
          content="The page you're looking for doesn't exist or has been moved."
        />
        <meta name="robots" content="noindex" />
      </Helmet>
      <NotFoundTemplate
        code={404}
        title="Page Not Found"
        description="Sorry, we couldn't find the page you're looking for. It might have been moved, deleted, or never existed in the first place."
        links={[
          { label: "Go Home", href: "/" },
          { label: "Browse Prompts", href: "/prompts" },
        ]}
        brand={BRAND}
      />
    </>
  );
};

