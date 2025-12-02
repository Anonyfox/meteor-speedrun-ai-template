import { Meteor } from "meteor/meteor";
import { PromptsCollection } from "../../prompts";
import { type IPurchase, PurchasesCollection } from "..";

Meteor.methods({
  /**
   * Purchase a prompt (free prompts only for now)
   * Returns the purchase ID
   */
  async "purchases.create"(promptId: string): Promise<string> {
    if (!this.userId) {
      throw new Meteor.Error("not-authorized", "You must be logged in");
    }

    const prompt = await PromptsCollection.findOneAsync(promptId);

    if (!prompt) {
      throw new Meteor.Error("not-found", "Prompt not found");
    }

    if (prompt.status !== "published") {
      throw new Meteor.Error("not-available", "This prompt is not available");
    }

    if (prompt.authorId === this.userId) {
      throw new Meteor.Error("invalid-action", "You cannot purchase your own prompt");
    }

    // Check if already purchased
    const existing = await PurchasesCollection.findOneAsync({
      promptId,
      buyerId: this.userId,
    });

    if (existing) {
      throw new Meteor.Error("already-purchased", "You already own this prompt");
    }

    // For now, only allow free prompts
    if (prompt.price > 0) {
      throw new Meteor.Error(
        "payment-required",
        "Paid prompts are not yet supported",
      );
    }

    const purchase: Omit<IPurchase, "_id"> = {
      promptId,
      buyerId: this.userId,
      amount: 0,
      purchasedAt: new Date(),
    };

    return PurchasesCollection.insertAsync(purchase);
  },
});

