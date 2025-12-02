import { Mongo } from "meteor/mongo";

export interface IPurchase {
  _id?: string;
  /** The purchased prompt */
  promptId: string;
  /** The buyer's user ID */
  buyerId: string;
  /** Amount paid in cents */
  amount: number;
  /** When the purchase was made */
  purchasedAt: Date;
}

export const PurchasesCollection = new Mongo.Collection<IPurchase>("purchases");

// Deny all client-side writes - use methods instead
PurchasesCollection.deny({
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

