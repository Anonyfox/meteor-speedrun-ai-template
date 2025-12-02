import { Meteor } from "meteor/meteor";
import {
  type IPrompt,
  type PromptCategory,
  PromptCategories,
  PromptsCollection,
} from "..";

interface CreatePromptInput {
  title: string;
  description: string;
  content: string;
  category: PromptCategory;
  tags: string[];
  price: number;
}

interface UpdatePromptInput {
  promptId: string;
  title?: string;
  description?: string;
  content?: string;
  category?: PromptCategory;
  tags?: string[];
  price?: number;
}

Meteor.methods({
  /**
   * Create a new prompt (draft by default)
   */
  async "prompts.create"(input: CreatePromptInput): Promise<string> {
    if (!this.userId) {
      throw new Meteor.Error("not-authorized", "You must be logged in");
    }

    const { title, description, content, category, tags, price } = input;

    // Validation
    if (!title?.trim()) {
      throw new Meteor.Error("invalid-input", "Title is required");
    }
    if (!description?.trim()) {
      throw new Meteor.Error("invalid-input", "Description is required");
    }
    if (!content?.trim()) {
      throw new Meteor.Error("invalid-input", "Content is required");
    }
    if (!PromptCategories.includes(category)) {
      throw new Meteor.Error("invalid-input", "Invalid category");
    }
    if (typeof price !== "number" || price < 0) {
      throw new Meteor.Error("invalid-input", "Price must be a positive number");
    }

    const now = new Date();

    const prompt: Omit<IPrompt, "_id"> = {
      title: title.trim(),
      description: description.trim(),
      content: content.trim(),
      category,
      tags: tags?.map((t) => t.trim().toLowerCase()) || [],
      price: Math.round(price),
      authorId: this.userId,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };

    return PromptsCollection.insertAsync(prompt);
  },

  /**
   * Update own prompt
   */
  async "prompts.update"(input: UpdatePromptInput): Promise<void> {
    if (!this.userId) {
      throw new Meteor.Error("not-authorized", "You must be logged in");
    }

    const { promptId, ...updates } = input;

    const prompt = await PromptsCollection.findOneAsync(promptId);

    if (!prompt) {
      throw new Meteor.Error("not-found", "Prompt not found");
    }

    if (prompt.authorId !== this.userId) {
      throw new Meteor.Error("not-authorized", "You can only edit your own prompts");
    }

    const $set: Partial<IPrompt> = {
      updatedAt: new Date(),
    };

    if (updates.title !== undefined) {
      $set.title = updates.title.trim();
    }
    if (updates.description !== undefined) {
      $set.description = updates.description.trim();
    }
    if (updates.content !== undefined) {
      $set.content = updates.content.trim();
    }
    if (updates.category !== undefined) {
      if (!PromptCategories.includes(updates.category)) {
        throw new Meteor.Error("invalid-input", "Invalid category");
      }
      $set.category = updates.category;
    }
    if (updates.tags !== undefined) {
      $set.tags = updates.tags.map((t) => t.trim().toLowerCase());
    }
    if (updates.price !== undefined) {
      if (typeof updates.price !== "number" || updates.price < 0) {
        throw new Meteor.Error("invalid-input", "Price must be a positive number");
      }
      $set.price = Math.round(updates.price);
    }

    await PromptsCollection.updateAsync(promptId, { $set });
  },

  /**
   * Delete own prompt
   */
  async "prompts.delete"(promptId: string): Promise<void> {
    if (!this.userId) {
      throw new Meteor.Error("not-authorized", "You must be logged in");
    }

    const prompt = await PromptsCollection.findOneAsync(promptId);

    if (!prompt) {
      throw new Meteor.Error("not-found", "Prompt not found");
    }

    if (prompt.authorId !== this.userId) {
      throw new Meteor.Error("not-authorized", "You can only delete your own prompts");
    }

    await PromptsCollection.removeAsync(promptId);
  },

  /**
   * Publish a draft prompt
   */
  async "prompts.publish"(promptId: string): Promise<void> {
    if (!this.userId) {
      throw new Meteor.Error("not-authorized", "You must be logged in");
    }

    const prompt = await PromptsCollection.findOneAsync(promptId);

    if (!prompt) {
      throw new Meteor.Error("not-found", "Prompt not found");
    }

    if (prompt.authorId !== this.userId) {
      throw new Meteor.Error("not-authorized", "You can only publish your own prompts");
    }

    await PromptsCollection.updateAsync(promptId, {
      $set: { status: "published", updatedAt: new Date() },
    });
  },

  /**
   * Archive a prompt
   */
  async "prompts.archive"(promptId: string): Promise<void> {
    if (!this.userId) {
      throw new Meteor.Error("not-authorized", "You must be logged in");
    }

    const prompt = await PromptsCollection.findOneAsync(promptId);

    if (!prompt) {
      throw new Meteor.Error("not-found", "Prompt not found");
    }

    if (prompt.authorId !== this.userId) {
      throw new Meteor.Error("not-authorized", "You can only archive your own prompts");
    }

    await PromptsCollection.updateAsync(promptId, {
      $set: { status: "archived", updatedAt: new Date() },
    });
  },
});

