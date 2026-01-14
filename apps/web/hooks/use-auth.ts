"use client";

import { useState, useCallback } from "react";

/**
 * Authentication hook - stub implementation
 *
 * This will be connected to Convex Auth once environment variables are configured:
 * - AUTH_SECRET: Generate with `openssl rand -base64 32`
 * - AUTH_GITHUB_ID: From GitHub OAuth App
 * - AUTH_GITHUB_SECRET: From GitHub OAuth App
 *
 * See: https://labs.convex.dev/auth/setup
 */
export function useAuth() {
  const [isLoading] = useState(false);
  const [isAuthenticated] = useState(false);

  const signInWithGitHub = useCallback(() => {
    // TODO: Implement with Convex Auth
    // void signIn("github");
    console.log("GitHub sign-in not yet configured");
  }, []);

  const signOut = useCallback(async () => {
    // TODO: Implement with Convex Auth
    console.log("Sign-out not yet configured");
  }, []);

  return {
    isLoading,
    isAuthenticated,
    signInWithGitHub,
    signOut,
  };
}
