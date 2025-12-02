/**
 * Custom SSR module for React Router with Meteor
 *
 * Based on communitypackages:react-router-ssr but with:
 * - Full control over React Router future flags
 * - v7_startTransition enabled (fixes suspense on navigation)
 * - Cleaner TypeScript types
 *
 * For data hooks, use official meteor/react-meteor-data/suspense directly:
 * - useSubscribe: no-op on server, throws Promise on client
 * - useFind: queries DB directly on server, reads minimongo on client
 */

export { renderWithSSR } from "./renderWithSSR";

