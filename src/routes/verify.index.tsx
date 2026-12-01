import { createFileRoute } from "@tanstack/react-router";
import { VerifyPage } from "@/components/verify-page";

export const Route = createFileRoute("/verify/")({
  head: () => ({
    meta: [
      { title: "Verify a passport | QorePass" },
      {
        name: "description",
        content:
          "Verify a QorePass transaction and compare its claim with current QoreChain testnet state.",
      },
      { property: "og:title", content: "Verify a QorePass passport" },
      {
        property: "og:description",
        content: "Check the signed memo and whether its readiness claim still matches the chain.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VerifyIndexPage,
});

function VerifyIndexPage() {
  return <VerifyPage />;
}
