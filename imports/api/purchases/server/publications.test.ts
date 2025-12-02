import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { Random } from "meteor/random";
import { PublicationCollector } from "meteor/anonyfox:publication-collector";
import { type IPurchase, PurchasesCollection } from "../index";
import { PromptsCollection } from "../../prompts";
import "./publications"; // Ensure publications are registered

if (Meteor.isServer) {
  describe("Purchases Publications", () => {
    let testPurchases: IPurchase[] = [];
    let testUserId: string;
    let otherUserId: string;
    let promptIds: string[] = [];

    beforeEach(async () => {
      // Clean slate
      await PurchasesCollection.removeAsync({});
      await PromptsCollection.removeAsync({});

      testUserId = Random.id();
      otherUserId = Random.id();
      promptIds = [Random.id(), Random.id(), Random.id()];

      const now = new Date();
      const earlier = new Date(now.getTime() - 1000 * 60 * 60); // 1 hour ago
      const earliest = new Date(now.getTime() - 1000 * 60 * 60 * 24); // 1 day ago

      // Create some test prompts
      for (const promptId of promptIds) {
        await PromptsCollection.insertAsync({
          _id: promptId,
          title: `Prompt ${promptId}`,
          description: "Test prompt",
          content: "Test content",
          category: "coding",
          tags: [],
          price: 0,
          authorId: Random.id(),
          status: "published",
          createdAt: now,
          updatedAt: now,
        });
      }

      testPurchases = [
        {
          _id: Random.id(),
          promptId: promptIds[0],
          buyerId: testUserId,
          amount: 0,
          purchasedAt: now,
        },
        {
          _id: Random.id(),
          promptId: promptIds[1],
          buyerId: testUserId,
          amount: 999,
          purchasedAt: earlier,
        },
        {
          _id: Random.id(),
          promptId: promptIds[2],
          buyerId: testUserId,
          amount: 500,
          purchasedAt: earliest,
        },
        {
          _id: Random.id(),
          promptId: promptIds[0],
          buyerId: otherUserId,
          amount: 0,
          purchasedAt: now,
        },
      ];

      for (const purchase of testPurchases) {
        await PurchasesCollection.insertAsync(purchase);
      }
    });

    afterEach(async () => {
      await PurchasesCollection.removeAsync({});
      await PromptsCollection.removeAsync({});
    });

    describe("purchases.owned Publication", () => {
      it("returns empty for unauthenticated users", async () => {
        const collector = new PublicationCollector();
        const collections = await collector.collect("purchases.owned");

        const purchases = (collections.purchases || []) as IPurchase[];

        assert.strictEqual(purchases.length, 0, "Should return no purchases");
      });

      it("returns only user's own purchases", async () => {
        const collector = new PublicationCollector({ userId: testUserId });
        const collections = await collector.collect("purchases.owned");

        const purchases = (collections.purchases || []) as IPurchase[];

        assert.strictEqual(purchases.length, 3, "Should return 3 purchases");
        assert.ok(
          purchases.every((p) => p.buyerId === testUserId),
          "All purchases should belong to user",
        );
      });

      it("does not return other users purchases", async () => {
        const collector = new PublicationCollector({ userId: testUserId });
        const collections = await collector.collect("purchases.owned");

        const purchases = (collections.purchases || []) as IPurchase[];

        assert.ok(
          !purchases.some((p) => p.buyerId === otherUserId),
          "Should not include other user's purchases",
        );
      });

      it("sorts by purchasedAt descending", async () => {
        const collector = new PublicationCollector({ userId: testUserId });
        const collections = await collector.collect("purchases.owned");

        const purchases = (collections.purchases || []) as IPurchase[];

        for (let i = 1; i < purchases.length; i++) {
          const prev = new Date(purchases[i - 1].purchasedAt).getTime();
          const curr = new Date(purchases[i].purchasedAt).getTime();
          assert.ok(prev >= curr, "Should be sorted by purchasedAt descending");
        }
      });

      it("includes all purchase fields", async () => {
        const collector = new PublicationCollector({ userId: testUserId });
        const collections = await collector.collect("purchases.owned");

        const purchases = (collections.purchases || []) as IPurchase[];
        const purchase = purchases[0];

        assert.ok(purchase._id, "Should include _id");
        assert.ok(purchase.promptId, "Should include promptId");
        assert.ok(purchase.buyerId, "Should include buyerId");
        assert.ok(purchase.amount !== undefined, "Should include amount");
        assert.ok(purchase.purchasedAt, "Should include purchasedAt");
      });

      it("returns empty for user with no purchases", async () => {
        const newUserId = Random.id();

        const collector = new PublicationCollector({ userId: newUserId });
        const collections = await collector.collect("purchases.owned");

        const purchases = (collections.purchases || []) as IPurchase[];

        assert.strictEqual(purchases.length, 0, "Should return no purchases");
      });

      it("returns correct count for other user", async () => {
        const collector = new PublicationCollector({ userId: otherUserId });
        const collections = await collector.collect("purchases.owned");

        const purchases = (collections.purchases || []) as IPurchase[];

        assert.strictEqual(purchases.length, 1, "Other user should have 1 purchase");
        assert.strictEqual(
          purchases[0].buyerId,
          otherUserId,
          "Should be other user's purchase",
        );
      });
    });
  });
}

