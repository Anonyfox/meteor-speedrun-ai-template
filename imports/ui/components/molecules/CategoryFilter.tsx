import React from "react";
import { Badge, Stack } from "react-bootstrap";

interface IProps {
  /** Available categories */
  categories: string[];
  /** Currently selected category (null = all) */
  selected: string | null;
  /** Selection handler */
  onSelect: (category: string | null) => void;
}

/**
 * Category filter molecule
 *
 * Displays clickable category badges for filtering.
 */
export const CategoryFilter: React.FC<IProps> = ({
  categories,
  selected,
  onSelect,
}) => (
  <Stack direction="horizontal" gap={2} className="flex-wrap">
    <Badge
      bg={selected === null ? "primary" : "secondary"}
      className="cursor-pointer"
      style={{ cursor: "pointer" }}
      onClick={() => onSelect(null)}
    >
      All
    </Badge>
    {categories.map((category) => (
      <Badge
        key={category}
        bg={selected === category ? "primary" : "secondary"}
        className="text-capitalize"
        style={{ cursor: "pointer" }}
        onClick={() => onSelect(category)}
      >
        {category}
      </Badge>
    ))}
  </Stack>
);

