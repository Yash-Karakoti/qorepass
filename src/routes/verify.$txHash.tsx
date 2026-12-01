import { createFileRoute } from "@tanstack/react-router";
import { VerifyPage } from "@/components/verify-page";

export const Route = createFileRoute("/verify/$txHash")({
  head: ({ params }) => ({
    meta: [
      { title: `Verify passport ${params.txHash.slice(0, 8)} | QorePass` },
      {
        name: "description",
        content: "Check the signature claim and current chain state for this QorePass transaction.",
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
  component: VerifyTxPage,
});

function VerifyTxPage() {
  const { txHash } = Route.useParams();
  return <VerifyPage initialTxHash={txHash} />;
}
