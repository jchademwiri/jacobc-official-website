// Managed by Apex Cloud - zero external imports so npx cf deploy works in any repo
export default ({ mode }: { mode?: string } = {}) => {
  const isStaging = mode === "staging";
  return {
    worker: {
      name: isStaging ? "jacobc-official-website-dev" : "jacobc-official-website",
      compatibilityDate: "2026-12-18",
      assets: {
        notFoundHandling: "404-page",
      },
      domains: isStaging ? ["dev-www.jacobc.co.za"] : ["www.jacobc.co.za"],
    },
  };
};
