"use client";

import { useState, useEffect } from "react";
import type { DevModeConfig } from "@/lib/dev-mode";

const defaultConfig: DevModeConfig = {
  enabled: false,
  payoutDelayMs: 7 * 24 * 60 * 60 * 1000,
  payoutDelayDays: 7,
  warning: null,
};

/**
 * Hook to get dev mode configuration from the server
 * Used to display appropriate warnings and adjust UI based on dev mode status
 */
export function useDevMode() {
  const [config, setConfig] = useState<DevModeConfig>(defaultConfig);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDevMode = async () => {
      try {
        const response = await fetch("/api/dev-mode");
        if (response.ok) {
          const data = await response.json();
          setConfig(data);
        }
      } catch (error) {
        console.error("Failed to fetch dev mode config:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDevMode();
  }, []);

  return { ...config, isLoading };
}
