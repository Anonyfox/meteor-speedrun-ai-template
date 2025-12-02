import { Meteor } from "meteor/meteor";
import { useTracker } from "meteor/react-meteor-data";

export interface IAuthState {
  user: Meteor.User | null;
  userId: string | null;
  loading: boolean;
}

/**
 * Hook for reactive authentication state
 *
 * SSR behavior:
 * - Server: userId available via FastRender (login token cookie), user=null
 * - Client: Full reactive data from Meteor
 *
 * For SSR to work with data, pages should NOT gate on `loading`.
 * Instead, check `userId` or `user` directly and render accordingly.
 */
export const useAuth = (): IAuthState => {
  return useTracker(() => {
    const isServer = typeof window === "undefined";

    // On server, Meteor.loggingIn() doesn't exist
    // FastRender provides userId from login token cookie
    if (isServer) {
      return {
        user: null, // Can't get full user on server (deprecated)
        userId: Meteor.userId(), // Works via FastRender context!
        loading: false, // Don't block SSR
      };
    }

    // Client-side: full reactive data
    return {
      user: Meteor.user() ?? null,
      userId: Meteor.userId(),
      loading: Meteor.loggingIn(),
    };
  }, []);
};

