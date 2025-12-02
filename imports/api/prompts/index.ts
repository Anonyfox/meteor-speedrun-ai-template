import { Mongo } from "meteor/mongo";

export const PromptCategories = [
  "coding",
  "writing",
  "image",
  "chat",
  "business",
  "other",
] as const;

export type PromptCategory = (typeof PromptCategories)[number];

export const PromptStatuses = ["draft", "published", "archived"] as const;

export type PromptStatus = (typeof PromptStatuses)[number];

export interface IPrompt {
  _id?: string;
  /** Short name */
  title: string;
  /** Public teaser, what it does */
  description: string;
  /** The actual prompt text (visible after purchase or if free) */
  content: string;
  /** Category for filtering */
  category: PromptCategory;
  /** Tags for search/filtering */
  tags: string[];
  /** Price in cents (0 = free) */
  price: number;
  /** Author's user ID */
  authorId: string;
  /** Publication status */
  status: PromptStatus;
  /** Timestamps */
  createdAt: Date;
  updatedAt: Date;
}

export const PromptsCollection = new Mongo.Collection<IPrompt>("prompts");

// Deny all client-side writes - use methods instead
PromptsCollection.deny({
  insert() {
    return true;
  },
  update() {
    return true;
  },
  remove() {
    return true;
  },
});

