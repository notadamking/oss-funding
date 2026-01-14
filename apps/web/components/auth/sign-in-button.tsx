"use client";

import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

interface SignInButtonProps {
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
  className?: string;
}

export function SignInButton({
  variant = "default",
  size = "default",
  className,
}: SignInButtonProps) {
  const { signInWithGitHub, isLoading } = useAuth();

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={signInWithGitHub}
      disabled={isLoading}
    >
      {isLoading ? "Loading..." : "Sign in with GitHub"}
    </Button>
  );
}
