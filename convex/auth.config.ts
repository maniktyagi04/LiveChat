export default {
  providers: [
    {
      domain: process.env.CLERK_HOSTNAME || "https://sound-shrew-8.clerk.accounts.dev",
      applicationID: "convex",
    },
  ],
};
