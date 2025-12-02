import { Meteor } from "meteor/meteor";
import { PromptsCollection } from "..";
import { PurchasesCollection } from "../../purchases";

/**
 * Published prompts for the public marketplace
 * Returns all published prompts, excluding the full content
 */
Meteor.publish("prompts.public", () =>
  PromptsCollection.find(
    { status: "published" },
    {
      fields: {
        content: 0, // Hide full prompt content in listings
      },
      sort: { createdAt: -1 },
    },
  ),
);

/**
 * User's own prompts (all statuses)
 * Returns full documents for the owner
 */
Meteor.publish("prompts.owned", function () {
  if (!this.userId) {
    return this.ready();
  }

  return PromptsCollection.find(
    { authorId: this.userId },
    { sort: { updatedAt: -1 } },
  );
});

/**
 * Single prompt by ID
 * Returns full content if:
 * - User is the author
 * - Prompt is free and published
 * - User has purchased it
 *
 * Note: Uses async pattern for Meteor 3 compatibility
 */
Meteor.publish("prompts.single", async function (promptId: string) {
  if (!promptId) {
    return this.ready();
  }

  const prompt = await PromptsCollection.findOneAsync(promptId);

  if (!prompt) {
    return this.ready();
  }

  // Author always sees full content
  if (this.userId && prompt.authorId === this.userId) {
    return PromptsCollection.find({ _id: promptId });
  }

  // Check if user has purchased (only if logged in and prompt is paid)
  if (this.userId && prompt.price > 0) {
    const purchase = await PurchasesCollection.findOneAsync({
      promptId,
      buyerId: this.userId,
    });

    if (purchase) {
      return PromptsCollection.find({ _id: promptId });
    }
  }

  // Free prompts show full content
  if (prompt.price === 0 && prompt.status === "published") {
    return PromptsCollection.find({ _id: promptId });
  }

  // Otherwise, hide content (only show if published)
  return PromptsCollection.find(
    { _id: promptId, status: "published" },
    { fields: { content: 0 } },
  );
});
