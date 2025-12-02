import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { Random } from "meteor/random";
import { PublicationCollector } from "meteor/anonyfox:publication-collector";
import { type IPrompt, PromptsCollection } from "../index";
import { PurchasesCollection } from "../../purchases";
import "./publications"; // Ensure publications are registered

if (Meteor.isServer) {
  describe("Prompts Publications", () => {
    let testPrompts: IPrompt[] = [];
    let testUserId: string;
    let otherUserId: string;

    beforeEach(async () => {
      // Clean slate
      await PromptsCollection.removeAsync({});
      await PurchasesCollection.removeAsync({});

      testUserId = Random.id();
      otherUserId = Random.id();

      const now = new Date();

      testPrompts = [
        {
          _id: Random.id(),
          title: "Published Free Prompt",
          description: "A free prompt for testing",
          content: "This is the secret prompt content",
          category: "coding",
          tags: ["test", "free"],
          price: 0,
          authorId: testUserId,
          status: "published",
          createdAt: now,
          updatedAt: now,
        },
        {
          _id: Random.id(),
          title: "Published Paid Prompt",
          description: "A paid prompt for testing",
          content: "This is paid content",
          category: "writing",
          tags: ["test", "paid"],
          price: 999,
          authorId: testUserId,
          status: "published",
          createdAt: now,
          updatedAt: now,
        },
        {
          _id: Random.id(),
          title: "Draft Prompt",
          description: "A draft prompt",
          content: "Draft content",
          category: "image",
          tags: ["draft"],
          price: 0,
          authorId: testUserId,
          status: "draft",
          createdAt: now,
          updatedAt: now,
        },
        {
          _id: Random.id(),
          title: "Archived Prompt",
          description: "An archived prompt",
          content: "Archived content",
          category: "chat",
          tags: ["archived"],
          price: 500,
          authorId: testUserId,
          status: "archived",
          createdAt: now,
          updatedAt: now,
        },
        {
          _id: Random.id(),
          title: "Other User Prompt",
          description: "Another user's prompt",
          content: "Other user's secret content",
          category: "business",
          tags: ["other"],
          price: 0,
          authorId: otherUserId,
          status: "published",
          createdAt: now,
          updatedAt: now,
        },
      ];

      for (const prompt of testPrompts) {
        await PromptsCollection.insertAsync(prompt);
      }
    });

    afterEach(async () => {
      await PromptsCollection.removeAsync({});
      await PurchasesCollection.removeAsync({});
    });

    describe("prompts.public Publication", () => {
      it("publishes only published prompts", async () => {
        const collector = new PublicationCollector();
        const collections = await collector.collect("prompts.public");

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.strictEqual(prompts.length, 3, "Should publish 3 published prompts");
        assert.ok(
          prompts.every((p) => p.status === "published"),
          "All prompts should be published",
        );
      });

      it("excludes content field from listings", async () => {
        const collector = new PublicationCollector();
        const collections = await collector.collect("prompts.public");

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.ok(prompts.length > 0, "Should have prompts");
        assert.strictEqual(
          prompts[0].content,
          undefined,
          "Should NOT include content field",
        );
      });

      it("includes metadata fields", async () => {
        const collector = new PublicationCollector();
        const collections = await collector.collect("prompts.public");

        const prompts = (collections.prompts || []) as IPrompt[];
        const prompt = prompts[0];

        assert.ok(prompt.title, "Should include title");
        assert.ok(prompt.description, "Should include description");
        assert.ok(prompt.category, "Should include category");
        assert.ok(prompt.tags, "Should include tags");
        assert.ok(prompt.price !== undefined, "Should include price");
        assert.ok(prompt.authorId, "Should include authorId");
      });

      it("sorts by createdAt descending", async () => {
        const collector = new PublicationCollector();
        const collections = await collector.collect("prompts.public");

        const prompts = (collections.prompts || []) as IPrompt[];

        for (let i = 1; i < prompts.length; i++) {
          const prev = new Date(prompts[i - 1].createdAt).getTime();
          const curr = new Date(prompts[i].createdAt).getTime();
          assert.ok(prev >= curr, "Should be sorted by createdAt descending");
        }
      });

      it("does not include draft prompts", async () => {
        const collector = new PublicationCollector();
        const collections = await collector.collect("prompts.public");

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.ok(
          !prompts.some((p) => p.status === "draft"),
          "Should not include draft prompts",
        );
      });

      it("does not include archived prompts", async () => {
        const collector = new PublicationCollector();
        const collections = await collector.collect("prompts.public");

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.ok(
          !prompts.some((p) => p.status === "archived"),
          "Should not include archived prompts",
        );
      });
    });

    describe("prompts.owned Publication", () => {
      it("returns empty for unauthenticated users", async () => {
        const collector = new PublicationCollector();
        const collections = await collector.collect("prompts.owned");

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.strictEqual(prompts.length, 0, "Should return no prompts");
      });

      it("returns only user's own prompts", async () => {
        const collector = new PublicationCollector({ userId: testUserId });
        const collections = await collector.collect("prompts.owned");

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.strictEqual(prompts.length, 4, "Should return 4 owned prompts");
        assert.ok(
          prompts.every((p) => p.authorId === testUserId),
          "All prompts should belong to user",
        );
      });

      it("includes all statuses for owned prompts", async () => {
        const collector = new PublicationCollector({ userId: testUserId });
        const collections = await collector.collect("prompts.owned");

        const prompts = (collections.prompts || []) as IPrompt[];
        const statuses = prompts.map((p) => p.status);

        assert.ok(statuses.includes("published"), "Should include published");
        assert.ok(statuses.includes("draft"), "Should include draft");
        assert.ok(statuses.includes("archived"), "Should include archived");
      });

      it("includes full content for owned prompts", async () => {
        const collector = new PublicationCollector({ userId: testUserId });
        const collections = await collector.collect("prompts.owned");

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.ok(
          prompts.every((p) => p.content !== undefined),
          "Should include content for all owned prompts",
        );
      });

      it("sorts by updatedAt descending", async () => {
        const collector = new PublicationCollector({ userId: testUserId });
        const collections = await collector.collect("prompts.owned");

        const prompts = (collections.prompts || []) as IPrompt[];

        for (let i = 1; i < prompts.length; i++) {
          const prev = new Date(prompts[i - 1].updatedAt).getTime();
          const curr = new Date(prompts[i].updatedAt).getTime();
          assert.ok(prev >= curr, "Should be sorted by updatedAt descending");
        }
      });

      it("does not return other users prompts", async () => {
        const collector = new PublicationCollector({ userId: testUserId });
        const collections = await collector.collect("prompts.owned");

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.ok(
          !prompts.some((p) => p.authorId === otherUserId),
          "Should not include other user's prompts",
        );
      });
    });

    describe("prompts.single Publication", () => {
      it("returns empty for invalid promptId", async () => {
        const collector = new PublicationCollector();
        const collections = await collector.collect("prompts.single", "invalid");

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.strictEqual(prompts.length, 0, "Should return no prompts");
      });

      it("returns empty for non-existent promptId", async () => {
        const collector = new PublicationCollector();
        const collections = await collector.collect("prompts.single", Random.id());

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.strictEqual(prompts.length, 0, "Should return no prompts");
      });

      it("returns full content for free published prompt (unauthenticated)", async () => {
        const freePrompt = testPrompts.find(
          (p) => p.price === 0 && p.status === "published",
        )!;

        const collector = new PublicationCollector();
        const collections = await collector.collect("prompts.single", freePrompt._id);

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.strictEqual(prompts.length, 1, "Should return 1 prompt");
        assert.ok(prompts[0].content, "Should include content for free prompt");
      });

      it("hides content for paid prompt (unauthenticated)", async () => {
        const paidPrompt = testPrompts.find(
          (p) => p.price > 0 && p.status === "published",
        )!;

        const collector = new PublicationCollector();
        const collections = await collector.collect("prompts.single", paidPrompt._id);

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.strictEqual(prompts.length, 1, "Should return 1 prompt");
        assert.strictEqual(
          prompts[0].content,
          undefined,
          "Should NOT include content for paid prompt",
        );
      });

      it("returns full content for author's own prompt", async () => {
        const ownPrompt = testPrompts.find(
          (p) => p.authorId === testUserId && p.price > 0,
        )!;

        const collector = new PublicationCollector({ userId: testUserId });
        const collections = await collector.collect("prompts.single", ownPrompt._id);

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.strictEqual(prompts.length, 1, "Should return 1 prompt");
        assert.ok(prompts[0].content, "Author should see full content");
      });

      it("returns full content after purchase", async () => {
        const paidPrompt = testPrompts.find(
          (p) => p.price > 0 && p.status === "published",
        )!;
        const buyerId = Random.id();

        // Create a purchase
        await PurchasesCollection.insertAsync({
          promptId: paidPrompt._id!,
          buyerId,
          amount: paidPrompt.price,
          purchasedAt: new Date(),
        });

        const collector = new PublicationCollector({ userId: buyerId });
        const collections = await collector.collect("prompts.single", paidPrompt._id);

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.strictEqual(prompts.length, 1, "Should return 1 prompt");
        assert.ok(prompts[0].content, "Buyer should see full content");
      });

      it("hides content for paid prompt without purchase", async () => {
        const paidPrompt = testPrompts.find(
          (p) => p.price > 0 && p.status === "published",
        )!;
        const nonBuyerId = Random.id();

        const collector = new PublicationCollector({ userId: nonBuyerId });
        const collections = await collector.collect("prompts.single", paidPrompt._id);

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.strictEqual(prompts.length, 1, "Should return 1 prompt");
        assert.strictEqual(
          prompts[0].content,
          undefined,
          "Non-buyer should NOT see content",
        );
      });

      it("does not return draft prompts to non-authors", async () => {
        const draftPrompt = testPrompts.find((p) => p.status === "draft")!;

        const collector = new PublicationCollector({ userId: otherUserId });
        const collections = await collector.collect("prompts.single", draftPrompt._id);

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.strictEqual(prompts.length, 0, "Should not return draft to non-author");
      });

      it("returns draft prompts to author", async () => {
        const draftPrompt = testPrompts.find((p) => p.status === "draft")!;

        const collector = new PublicationCollector({ userId: testUserId });
        const collections = await collector.collect("prompts.single", draftPrompt._id);

        const prompts = (collections.prompts || []) as IPrompt[];

        assert.strictEqual(prompts.length, 1, "Should return draft to author");
        assert.ok(prompts[0].content, "Author should see draft content");
      });
    });
  });
}

