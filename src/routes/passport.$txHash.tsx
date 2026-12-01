import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  Download,
  LoaderCircle,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { CopyButton, ScoreGauge, shortened } from "@/components/qore-ui";
import { isApiError, verifyTx } from "@/lib/api";
import type { ApiErrorBody, VerifyPassportResult } from "@/lib/types";
import { toast } from "sonner";

export const Route = createFileRoute("/passport/$txHash")({
  head: ({ params }) => ({
    meta: [
      { title: `QorePass passport ${shortened(params.txHash, 8, 6)}` },
      { name: "description", content: "A shareable QoreChain testnet quantum-readiness passport." },
      { property: "og:title", content: "QorePass readiness passport" },
      { property: "og:description", content: "A signed readiness claim on QoreChain testnet." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PassportPage,
});

function PassportPage() {
  const { txHash } = Route.useParams();
  const [result, setResult] = useState<VerifyPassportResult | null>(null);
  const [error, setError] = useState<ApiErrorBody | null>(null);
  const [loading, setLoading] = useState(true);
  const [origin, setOrigin] = useState("");
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    let active = true;
    setLoading(true);
    void verifyTx(txHash)
      .then((response) => {
        if (!active) return;
        if (isApiError(response)) setError(response);
        else setResult(response);
      })
      .catch(() => {
        if (active) toast.error("Could not load this passport.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [txHash]);

  const downloadPng = async () => {
    if (!cardRef.current || !result?.passport) return;
    try {
      const { toPng } = await import("html-to-image");
      const image = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true });
      const link = document.createElement("a");
      link.download = `qorepass-${txHash.slice(0, 8)}.png`;
      link.href = image;
      link.click();
      toast.success("Passport image downloaded.");
    } catch {
      toast.error("Could not create the passport image.");
    }
  };

  const passport = result?.passport;
  const verifyUrl = origin ? `${origin}/verify/${encodeURIComponent(txHash)}` : "";
  const shareUrl = origin ? `${origin}/passport/${encodeURIComponent(txHash)}` : "";
  const shareText = passport
    ? `My QorePass grade is ${passport.grade}. Prove you're ready before Q-Day. #BuildBeforeQDay ${shareUrl}`
    : "";

  if (loading)
    return (
      <div className="glass-panel grid min-h-72 place-items-center">
        <LoaderCircle className="size-7 animate-spin text-secondary" />
      </div>
    );
  if (error || !result?.valid || !passport)
    return (
      <div className="glass-panel p-6">
        <div className="status-banner status-banner-danger">
          {error?.error.message ??
            result?.reasons.join(" · ") ??
            "This passport could not be found."}
        </div>
        <Button asChild className="mt-5" variant="outline">
          <Link to="/verify/$txHash" params={{ txHash }}>
            Open verification
          </Link>
        </Button>
      </div>
    );

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="eyebrow">Shareable record / QoreChain testnet</span>
          <h1 className="mt-3 text-3xl font-semibold">Quantum readiness passport</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm" variant="outline">
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noreferrer"
            >
              <Share2 />
              Share on X
            </a>
          </Button>
          <CopyButton value={shareUrl} label="Link" />
          <Button size="sm" variant="outline" onClick={() => void downloadPng()}>
            <Download />
            Download PNG
          </Button>
        </div>
      </div>
      <div ref={cardRef} className="glass-panel passport-art p-6 sm:p-10">
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-secondary">
              <ShieldCheck className="size-5" />
              <span className="font-mono text-xs uppercase">QorePass · v1</span>
            </div>
            <h2 className="mt-5 text-2xl font-semibold">Quantum readiness passport</h2>
            <p className="mt-2 font-mono text-xs text-muted-foreground">
              {shortened(passport.address, 13, 9)}
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-success/35 px-3 py-1.5 text-xs text-success">
            <BadgeCheck className="size-4" />
            Signed on QoreChain testnet
          </div>
        </div>
        <div className="relative z-10 my-8 grid items-center gap-8 border-y border-border py-8 md:grid-cols-[1fr_auto_180px]">
          <div>
            <span className="section-kicker">Readiness score</span>
            <div className="mt-2 flex items-end gap-3">
              <strong className="text-6xl font-semibold">{passport.score}</strong>
              <span className="mb-2 text-sm text-muted-foreground">/ 100</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Grade <strong className="text-primary">{passport.grade}</strong>
              <span className="mx-2">·</span>
              {new Date(passport.issuedAt).toLocaleDateString()}
            </p>
          </div>
          <ScoreGauge score={passport.score} grade={passport.grade} />
          <div className="flex flex-col items-center gap-3">
            <div className="qr-frame">
              {verifyUrl ? (
                <QRCodeSVG
                  value={verifyUrl}
                  size={96}
                  aria-label="QR code to verify this passport"
                />
              ) : (
                <LoaderCircle className="size-5 animate-spin text-primary" />
              )}
            </div>
            <span className="text-center text-xs text-muted-foreground">Scan to verify</span>
          </div>
        </div>
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="section-kicker">Transaction</span>
            <p className="mono-text mt-2 text-xs">{shortened(txHash, 16, 12)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <CopyButton value={txHash} label="Tx hash" />
            <Button asChild size="sm" variant="outline">
              <a
                href={`https://explore.qore.network/tx/${txHash}`}
                target="_blank"
                rel="noreferrer"
              >
                QoreScan <ArrowUpRight />
              </a>
            </Button>
            <Button asChild size="sm">
              <Link to="/verify/$txHash" params={{ txHash }}>
                Verify claim <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        A valid signature shows that this address signed the claim. It is not an independent
        guarantee of the account’s current security.
      </p>
    </>
  );
}
