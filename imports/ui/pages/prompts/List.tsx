import React, { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { PromptCategories } from "../../../api/prompts";
import { useAuth, usePrompts } from "../../hooks";
import { PromptsListTemplate } from "./templates/List";

/**
 * Prompts Listing Page - Smart Container
 *
 * Marketplace page showing all public prompts with filtering.
 */
export const PromptsListPage: React.FC = () => {
  const { userId } = useAuth();
  const { prompts } = usePrompts({ owned: false });
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Filter by category
  const filteredPrompts = useMemo(() => {
    if (!selectedCategory) return prompts;
    return prompts.filter((p) => p.category === selectedCategory);
  }, [prompts, selectedCategory]);

  // Convert to template format
  const promptItems = useMemo(
    () =>
      filteredPrompts.map((p) => ({
        id: p._id || "",
        title: p.title,
        description: p.description,
        category: p.category,
        price: p.price,
      })),
    [filteredPrompts],
  );

  return (
    <>
      <Helmet>
        <title>Prompt Marketplace | Speedrun</title>
        <meta
          name="description"
          content="Browse and purchase high-quality LLM prompts for coding, writing, and more."
        />
      </Helmet>

      <PromptsListTemplate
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
        title="Prompt Marketplace"
        subtitle="Discover high-quality prompts for LLMs, crafted by the community"
        categories={[...PromptCategories]}
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
        prompts={promptItems}
      />
    </>
  );
};

