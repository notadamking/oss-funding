import GitHub from "@auth/core/providers/github";
import { convexAuth } from "@convex-dev/auth/server";
import { internal } from "./_generated/api";

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [
    GitHub({
      authorization: {
        params: {
          // Request repo scope to access collaborators API
          scope: "read:user user:email repo",
        },
      },
      profile(githubProfile, tokens) {
        return {
          id: githubProfile.id.toString(),
          name: githubProfile.name ?? githubProfile.login,
          email: githubProfile.email,
          image: githubProfile.avatar_url,
          // Store GitHub-specific info in custom fields
          githubId: githubProfile.id,
          githubUsername: githubProfile.login,
          // Pass the access token so afterUserCreatedOrUpdated can store it
          githubAccessToken: tokens.access_token,
        };
      },
    }),
  ],
  callbacks: {
    async afterUserCreatedOrUpdated(ctx, args) {
      // Store GitHub access token in separate credentials table
      if (args.profile?.githubAccessToken && args.userId) {
        await ctx.scheduler.runAfter(0, internal.github.storeCredentialsInternal, {
          userId: args.userId,
          accessToken: args.profile.githubAccessToken as string,
          githubUsername: args.profile.githubUsername as string | undefined,
        });
      }
    },
  },
});
