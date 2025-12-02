import { Meteor } from "meteor/meteor";
import { useFind, useSubscribe } from "meteor/react-meteor-data/suspense";
import { useEffect, useState } from "react";
import { type IPurchase, PurchasesCollection } from "../../api/purchases";

export interface IUsePurchasesResult {
  purchases: IPurchase[];
}

/**
 * Hook for subscribing to and fetching user's purchases
 * Client-only (userId unreliable on server)
 */
export const usePurchases = (): IUsePurchasesResult => {
  // Defer to client to avoid userId mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Subscribe
  useSubscribe("purchases.owned");

  // Query by buyerId
  const userId = Meteor.userId();
  const purchases = useFind(PurchasesCollection, [
    { buyerId: mounted ? userId ?? undefined : "__ssr_placeholder__" },
    { sort: { purchasedAt: -1 } },
  ]);

  // Return empty on server/initial render
  if (!mounted) {
    return { purchases: [] };
  }

  return { purchases };
};

