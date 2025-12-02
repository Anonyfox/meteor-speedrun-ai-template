import React from "react";
import { Col, Container, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FeatureCard,
  PromptPreview,
  TestimonialCard,
} from "../../../components/molecules";
import {
  CTABanner,
  Footer,
  Hero,
  type IFooterColumn,
  type IFooterLink,
  type IHeroCTA,
  type INavBarCTA,
  type INavLink,
  NavBar,
} from "../../../components/organisms";

interface IFeature {
  icon: string;
  title: string;
  description: string;
}

interface ITestimonial {
  quote: string;
  author: string;
  role: string;
  company: string;
}

interface IPromptPreview {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
}

interface IProps {
  // NavBar
  brand: string;
  navLinks: INavLink[];
  navCta?: INavBarCTA;

  // Hero
  heroHeadline: string;
  heroSubheadline: string;
  heroCtas: IHeroCTA[];
  heroBadge?: string;

  // Features
  featuresTitle: string;
  featuresSubtitle: string;
  features: IFeature[];

  // Featured Prompts (SSR-rendered public data)
  featuredPromptsTitle?: string;
  featuredPromptsSubtitle?: string;
  featuredPrompts?: IPromptPreview[];

  // Testimonials
  testimonialsTitle: string;
  testimonials: ITestimonial[];

  // CTA Banner
  ctaHeadline: string;
  ctaDescription: string;
  ctaLabel: string;
  ctaHref: string;

  // Footer
  footerTagline: string;
  footerColumns: IFooterColumn[];
  footerCopyright: string;
  footerLegalLinks?: IFooterLink[];
}

/**
 * Landing page template
 *
 * Pure presentational component that composes all landing page sections.
 * Receives all content and configuration via props.
 */
export const LandingTemplate: React.FC<IProps> = ({
  // NavBar
  brand,
  navLinks,
  navCta,

  // Hero
  heroHeadline,
  heroSubheadline,
  heroCtas,
  heroBadge,

  // Features
  featuresTitle,
  featuresSubtitle,
  features,

  // Featured Prompts
  featuredPromptsTitle,
  featuredPromptsSubtitle,
  featuredPrompts,

  // Testimonials
  testimonialsTitle,
  testimonials,

  // CTA Banner
  ctaHeadline,
  ctaDescription,
  ctaLabel,
  ctaHref,

  // Footer
  footerTagline,
  footerColumns,
  footerCopyright,
  footerLegalLinks,
}) => (
  <div className="d-flex flex-column min-vh-100">
    <NavBar brand={brand} links={navLinks} cta={navCta} />

    <main className="flex-grow-1">
      {/* Hero Section */}
      <Hero
        headline={heroHeadline}
        subheadline={heroSubheadline}
        ctas={heroCtas}
        badge={heroBadge}
      />

      {/* Features Section */}
      <section className="py-5">
        <Container className="py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold text-body-emphasis">{featuresTitle}</h2>
            <p className="text-body-secondary">{featuresSubtitle}</p>
          </div>
          <Row className="g-4">
            {features.map((feature) => (
              <Col key={feature.title} md={6} lg={4}>
                <FeatureCard
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                />
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Featured Prompts Section (SSR with FastRender) */}
      {featuredPrompts && featuredPrompts.length > 0 && (
        <section className="py-5 bg-body-tertiary">
          <Container className="py-4">
            <div className="text-center mb-5">
              <h2 className="fw-bold text-body-emphasis">
                {featuredPromptsTitle || "Featured Prompts"}
              </h2>
              {featuredPromptsSubtitle && (
                <p className="text-body-secondary">{featuredPromptsSubtitle}</p>
              )}
            </div>
            <Row className="g-4">
              {featuredPrompts.map((prompt) => (
                <Col key={prompt.id} sm={6} lg={4}>
                  <PromptPreview
                    id={prompt.id}
                    title={prompt.title}
                    description={prompt.description}
                    category={prompt.category}
                    price={prompt.price}
                  />
                </Col>
              ))}
            </Row>
            <div className="text-center mt-4">
              <Link to="/prompts" className="btn btn-outline-primary">
                Browse All Prompts →
              </Link>
            </div>
          </Container>
        </section>
      )}

      {/* Testimonials Section */}
      <section className="py-5 bg-body-secondary">
        <Container className="py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold text-body-emphasis">{testimonialsTitle}</h2>
          </div>
          <Row className="g-4">
            {testimonials.map((testimonial) => (
              <Col key={testimonial.author} md={4}>
                <TestimonialCard
                  quote={testimonial.quote}
                  author={testimonial.author}
                  role={testimonial.role}
                  company={testimonial.company}
                />
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* CTA Banner */}
      <CTABanner
        headline={ctaHeadline}
        description={ctaDescription}
        ctaLabel={ctaLabel}
        ctaHref={ctaHref}
      />
    </main>

    <Footer
      brand={brand}
      tagline={footerTagline}
      columns={footerColumns}
      copyright={footerCopyright}
      legalLinks={footerLegalLinks}
    />
  </div>
);
