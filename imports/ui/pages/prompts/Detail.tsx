import { Meteor } from "meteor/meteor";
import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth, usePrompt, usePurchases } from "../../hooks";
import { PromptDetailTemplate } from "./templates/Detail";

/**
 * Prompt Detail Page - Smart Container
 *
 * Shows single prompt with purchase/view functionality.
 */
export const PromptDetailPage: React.FC = () => {
  const { _id } = useParams<{ _id: string }>();
  const navigate = useNavigate();
  const { userId } = useAuth();
  const { prompt } = usePrompt(_id);
  const { purchases } = usePurchases();
  const [isPurchasing, setIsPurchasing] = useState(false);

  // Check ownership and purchase status
  const isOwner = Boolean(userId && prompt?.authorId === userId);
  const isPurchased = purchases.some((p) => p.promptId === _id);

  // Handle purchase
  const handlePurchase = () => {
    if (!_id) return;

    setIsPurchasing(true);
    Meteor.call("purchases.create", _id, (error: Meteor.Error) => {
      setIsPurchasing(false);
      if (error) {
        alert(`Error: ${error.reason || error.message}`);
      }
    });
  };

  // Not found state
  if (!prompt) {
    return (
      <>
        <Helmet>
          <title>Prompt Not Found | Speedrun</title>
        </Helmet>
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-body-secondary">
          <div className="text-center">
            <div className="fs-1 mb-3">🔍</div>
            <h2 className="fw-bold mb-3">Prompt Not Found</h2>
            <p className="text-body-secondary mb-4">
              This prompt may have been removed or is not published yet.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate("/prompts")}
            >
              Browse Marketplace
            </button>
          </div>
        </div>
      </>
    );
  }

  // Format date
  const createdAt = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(prompt.createdAt);

  return (
    <>
      <Helmet>
        <title>{prompt.title} | Speedrun Marketplace</title>
        <meta name="description" content={prompt.description} />
      </Helmet>

      <PromptDetailTemplate
        brand="Speedrun"
        navLinks={[
          { label: "Marketplace", href: "/prompts" },
          { label: "Dashboard", href: "/dashboard" },
        ]}
        navCta={
          userId
            ? { label: "Sell Prompts", href: "/dashboard/prompts/new" }
            : { label: "Get Started", href: "/account?mode=register" }
        }
        breadcrumbItems={[
          { label: "Marketplace", href: "/prompts" },
          { label: prompt.category },
          { label: prompt.title, active: true },
        ]}
        title={prompt.title}
        description={prompt.description}
        content={prompt.content}
        category={prompt.category}
        tags={prompt.tags}
        price={prompt.price}
        createdAt={createdAt}
        isPurchased={isPurchased}
        isOwner={isOwner}
        isLoggedIn={Boolean(userId)}
        onPurchase={handlePurchase}
        isPurchasing={isPurchasing}
      />
    </>
  );
};

