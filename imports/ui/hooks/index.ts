/**
 * Reusable hooks for Pages.
 *
 * Rules:
 * - One hook per file: useXyz.ts exports useXyz
 * - Only Pages import hooks (never pure components)
 */

export { useAuth, type IAuthState } from "./useAuth";
export { usePrompt, type IUsePromptResult } from "./usePrompt";
export { usePrompts, type IUsePromptsOptions, type IUsePromptsResult } from "./usePrompts";
export { usePurchases, type IUsePurchasesResult } from "./usePurchases";

