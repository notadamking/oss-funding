import { Effect, Layer, ManagedRuntime } from "effect";

/**
 * Base runtime layer for the application.
 * Add services here as they are created.
 */
export const AppLayer = Layer.empty;

/**
 * Managed runtime for running effects in the application.
 * Use this for server-side operations.
 */
export const AppRuntime = ManagedRuntime.make(AppLayer);

/**
 * Helper to run an effect and get the result.
 * Throws on error (use for server actions where we want to propagate errors).
 */
export async function runEffect<A, E>(
  effect: Effect.Effect<A, E, never>
): Promise<A> {
  return AppRuntime.runPromise(effect);
}

/**
 * Helper to run an effect and get Either result.
 * Use when you want to handle errors explicitly.
 */
export async function runEffectEither<A, E>(
  effect: Effect.Effect<A, E, never>
) {
  return Effect.runPromise(Effect.either(effect));
}
