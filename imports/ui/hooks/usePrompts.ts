import { Meteor } from "meteor/meteor";
import { useFind, useSubscribe } from "meteor/react-meteor-data/suspense";
import { useEffect, useState } from "react";
import { type IPrompt, PromptsCollection } from "../../api/prompts";

export interface IUsePromptsOptions {
  /** Filter: only owned prompts (requires auth) */
  owned?: boolean;
}

export interface IUsePromptsResult {
  prompts: IPrompt[];
}

/**
 * Hook for subscribing to and fetching prompts
 *
 * - Public (owned=false): Full SSR with suspense hooks
 * - Owned (owned=true): Client-only (userId unreliable on server)
 *
 * @param options.owned - If true, subscribes to user's own prompts
 */
export const usePrompts = (
  options: IUsePromptsOptions = {},
): IUsePromptsResult => {
  const { owned = false } = options;
  const publicationName = owned ? "prompts.owned" : "prompts.public";

  // For owned prompts: defer to client to avoid userId mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Subscribe (always called - rules of hooks)
  useSubscribe(publicationName);

  // Build query based on owned flag
  const userId = Meteor.userId();
  const query = owned
    ? { authorId: mounted ? (userId ?? undefined) : "__ssr_placeholder__" }
    : { status: "published" as const };

  const prompts = useFind(PromptsCollection, [
    query,
    { sort: owned ? { updatedAt: -1 } : { createdAt: -1 } },
  ]);

  // For owned: return empty on server/initial render to ensure hydration match
  if (owned && !mounted) {
    return { prompts: [] };
  }

  return { prompts };
};
