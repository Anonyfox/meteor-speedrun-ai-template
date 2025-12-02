import React from "react";
import { Col, Container, Row } from "react-bootstrap";
import {
  CategoryFilter,
  PromptPreview,
} from "../../../components/molecules";
import { NavBar, type INavBarCTA, type INavLink } from "../../../components/organisms";

interface IPromptItem {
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

  // Content
  title: string;
  subtitle?: string;

  // Filtering
  categories: string[];
  selectedCategory: string | null;
  onCategorySelect: (category: string | null) => void;

  // Data
  prompts: IPromptItem[];
}

/**
 * Prompts listing template
 *
 * Displays marketplace grid with category filtering.
 */
export const PromptsListTemplate: React.FC<IProps> = ({
  brand,
  navLinks,
  navCta,
  title,
  subtitle,
  categories,
  selectedCategory,
  onCategorySelect,
  prompts,
}) => (
  <div className="d-flex flex-column min-vh-100">
    <NavBar brand={brand} links={navLinks} cta={navCta} />

    <main className="flex-grow-1 bg-body-secondary py-5">
      <Container>
        {/* Header */}
        <div className="text-center mb-5">
          <h1 className="fw-bold text-body-emphasis">{title}</h1>
          {subtitle && <p className="text-body-secondary">{subtitle}</p>}
        </div>

        {/* Filters */}
        <div className="mb-4 p-3 bg-body rounded-3 shadow-sm">
          <CategoryFilter
            categories={categories}
            selected={selectedCategory}
            onSelect={onCategorySelect}
          />
        </div>

        {/* Results count */}
        <p className="text-body-secondary mb-4">
          {prompts.length} prompt{prompts.length !== 1 ? "s" : ""} found
        </p>

        {/* Grid */}
        {prompts.length > 0 ? (
          <Row className="g-4">
            {prompts.map((prompt) => (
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
        ) : (
          <div className="text-center py-5">
            <div className="fs-1 mb-3">🔍</div>
            <p className="text-body-secondary">
              No prompts found. Try a different filter.
            </p>
          </div>
        )}
      </Container>
    </main>
  </div>
);

