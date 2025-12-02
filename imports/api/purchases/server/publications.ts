import { Meteor } from "meteor/meteor";
import { PurchasesCollection } from "..";

/**
 * User's own purchases
 */
Meteor.publish("purchases.owned", function () {
  if (!this.userId) {
    return this.ready();
  }

  return PurchasesCollection.find(
    { buyerId: this.userId },
    { sort: { purchasedAt: -1 } },
  );
});

