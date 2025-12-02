import { useFind, useSubscribe } from "meteor/react-meteor-data/suspense";
import { type IPrompt, PromptsCollection } from "../../api/prompts";

export interface IUsePromptResult {
  prompt: IPrompt | undefined;
}

/**
 * Hook for subscribing to and fetching a single prompt
 * Uses SSR-safe suspense hooks from meteor/react-meteor-data
 *
 * @param promptId - The prompt ID to fetch
 */
export const usePrompt = (promptId: string | undefined): IUsePromptResult => {
  // SSR-safe subscription
  useSubscribe("prompts.single", promptId || "");

  // SSR-safe find
  const prompts = useFind(PromptsCollection, [{ _id: promptId }]);

  return { prompt: prompts[0] };
};
