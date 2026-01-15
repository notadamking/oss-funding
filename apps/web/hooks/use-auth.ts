"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useQuery } from "convex/react";
import { useCallback } from "react";
import { api } from "@/convex/_generated/api";

/**
 * Authentication hook using Convex Auth with GitHub OAuth
 *
 * Required environment variables:
 * - AUTH_GITHUB_ID: From GitHub OAuth App
 * - AUTH_GITHUB_SECRET: From GitHub OAuth App
 *
 * See: https://labs.convex.dev/auth/setup
 */
export function useAuth() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const { signIn, signOut } = useAuthActions();
  const user = useQuery(api.users.currentUser);

  const signInWithGitHub = useCallback(() => {
    void signIn("github");
  }, [signIn]);

  const handleSignOut = useCallback(async () => {
    await signOut();
  }, [signOut]);

  return {
    isLoading,
    isAuthenticated,
    user,
    signInWithGitHub,
    signOut: handleSignOut,
  };
}
