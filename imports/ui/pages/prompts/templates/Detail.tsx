import React from "react";
import { Badge, Button, Card, Col, Container, Row, Stack } from "react-bootstrap";
import { Link } from "react-router-dom";
import { Breadcrumb, type IBreadcrumbItem } from "../../../components/molecules";
import { NavBar, type INavBarCTA, type INavLink } from "../../../components/organisms";

interface IProps {
  // NavBar
  brand: string;
  navLinks: INavLink[];
  navCta?: INavBarCTA;

  // Breadcrumb
  breadcrumbItems: IBreadcrumbItem[];

  // Prompt data
  title: string;
  description: string;
  content?: string; // Only shown if owned/purchased/free
  category: string;
  tags: string[];
  price: number;
  authorName?: string;
  createdAt: string;

  // State
  isPurchased: boolean;
  isOwner: boolean;
  isLoggedIn: boolean;

  // Actions
  onPurchase?: () => void;
  isPurchasing?: boolean;
}

/**
 * Prompt detail template
 *
 * Shows full prompt information with purchase/view options.
 */
export const PromptDetailTemplate: React.FC<IProps> = ({
  brand,
  navLinks,
  navCta,
  breadcrumbItems,
  title,
  description,
  content,
  category,
  tags,
  price,
  authorName,
  createdAt,
  isPurchased,
  isOwner,
  isLoggedIn,
  onPurchase,
  isPurchasing = false,
}) => {
  const isFree = price === 0;
  const canViewContent = content !== undefined;
  const priceDisplay = isFree ? "Free" : `$${(price / 100).toFixed(2)}`;

  return (
    <div className="d-flex flex-column min-vh-100">
      <NavBar brand={brand} links={navLinks} cta={navCta} />

      <main className="flex-grow-1 bg-body-secondary py-4">
        <Container>
          <Breadcrumb items={breadcrumbItems} />

          <Row className="g-4">
            {/* Main content */}
            <Col lg={8}>
              <Card className="border-0 shadow-sm">
                <Card.Body className="p-4">
                  {/* Header */}
                  <Stack direction="horizontal" gap={2} className="mb-3">
                    <Badge bg="secondary" className="text-capitalize">
                      {category}
                    </Badge>
                    {isOwner && <Badge bg="info">Your Prompt</Badge>}
                    {isPurchased && !isOwner && (
                      <Badge bg="success">Purchased</Badge>
                    )}
                  </Stack>

                  <h1 className="h2 fw-bold mb-3">{title}</h1>

                  <p className="text-body-secondary mb-4">{description}</p>

                  {/* Tags */}
                  {tags.length > 0 && (
                    <Stack
                      direction="horizontal"
                      gap={1}
                      className="flex-wrap mb-4"
                    >
                      {tags.map((tag) => (
                        <Badge key={tag} bg="light" text="dark" className="fw-normal">
                          #{tag}
                        </Badge>
                      ))}
                    </Stack>
                  )}

                  {/* Content (if accessible) */}
                  {canViewContent ? (
                    <div className="border-top pt-4">
                      <h5 className="fw-bold mb-3">📝 Prompt Content</h5>
                      <Card className="bg-body-tertiary border-0">
                        <Card.Body>
                          <pre
                            className="mb-0 text-wrap"
                            style={{ whiteSpace: "pre-wrap" }}
                          >
                            {content}
                          </pre>
                        </Card.Body>
                      </Card>
                    </div>
                  ) : (
                    <div className="border-top pt-4">
                      <Card className="bg-body-tertiary border-0 text-center py-5">
                        <Card.Body>
                          <div className="fs-1 mb-3">🔒</div>
                          <p className="text-body-secondary mb-0">
                            Purchase this prompt to view the full content
                          </p>
                        </Card.Body>
                      </Card>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>

            {/* Sidebar */}
            <Col lg={4}>
              <Card className="border-0 shadow-sm sticky-top" style={{ top: "1rem" }}>
                <Card.Body className="p-4">
                  <div className="text-center mb-4">
                    <div className="fs-2 fw-bold text-primary mb-1">
                      {priceDisplay}
                    </div>
                    <small className="text-body-secondary">
                      {isFree ? "Free to use" : "One-time purchase"}
                    </small>
                  </div>

                  {/* Actions */}
                  {canViewContent ? (
                    <Button
                      variant="outline-primary"
                      size="lg"
                      className="w-100"
                      onClick={() =>
                        navigator.clipboard.writeText(content || "")
                      }
                    >
                      📋 Copy Prompt
                    </Button>
                  ) : isLoggedIn ? (
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-100"
                      onClick={onPurchase}
                      disabled={isPurchasing}
                    >
                      {isPurchasing
                        ? "Processing..."
                        : isFree
                          ? "Get Free Prompt"
                          : "Purchase Now"}
                    </Button>
                  ) : (
                    <Link
                      to="/account?mode=register"
                      className="btn btn-primary btn-lg w-100"
                    >
                      Sign Up to Purchase
                    </Link>
                  )}

                  {/* Meta info */}
                  <div className="mt-4 pt-4 border-top">
                    <small className="text-body-secondary d-block mb-2">
                      <strong>Author:</strong> {authorName || "Anonymous"}
                    </small>
                    <small className="text-body-secondary d-block">
                      <strong>Published:</strong> {createdAt}
                    </small>
                  </div>
                </Card.Body>
              </Card>

              {/* Back link */}
              <div className="mt-3 text-center">
                <Link to="/prompts" className="text-body-secondary">
                  ← Back to Marketplace
                </Link>
              </div>
            </Col>
          </Row>
        </Container>
      </main>
    </div>
  );
};

