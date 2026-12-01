import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Check, CircleAlert, LoaderCircle, ScanLine, ShieldAlert } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckList, CopyButton, PageTitle, ScoreGauge } from "@/components/qore-ui";
import { isApiError, scanAddress } from "@/lib/api";
import type { ApiErrorBody, ScanResult } from "@/lib/types";
import { useQorex } from "@/lib/wallet";
import { toast } from "sonner";

export const Route = createFileRoute("/scan")({
  head: () => ({
    meta: [
      { title: "Readiness scan | QorePass" },
      {
        name: "description",
        content: "Scan a QoreChain Diana testnet account for quantum readiness.",
      },
      { property: "og:title", content: "Readiness scan | QorePass" },
      {
        property: "og:description",
        content: "Review funding, PQC registration, algorithm, and possession checks.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ScanPage,
});

function ScanPage() {
  const wallet = useQorex();
  const [address, setAddress] = useState(wallet.address ?? "");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<ApiErrorBody | null>(null);
  const [loading, setLoading] = useState(false);

  const runScan = useCallback(async (target: string) => {
    if (!target.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await scanAddress(target);
      if (isApiError(response)) {
        setError(response);
        toast.error(response.error.message);
      } else setResult(response);
    } catch {
      toast.error("The scan could not be completed. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (wallet.address) {
      setAddress(wallet.address);
      void runScan(wallet.address);
    }
  }, [wallet.address, runScan]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runScan(address);
  };

  return (
    <>
      <PageTitle
        eyebrow="Account assessment / 01"
        title="Readiness scan"
        description="Inspect the current quantum-safety signals published for a QoreChain testnet account."
      />
      <section className="glass-panel p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-1 grid size-10 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
              <ScanLine className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Scan any testnet address</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Reads live chain data via /lcd. Connect QoreX to fill your address, or paste one
                below.
              </p>
            </div>
          </div>
          <Button
            onClick={() => void wallet.connect()}
            disabled={wallet.status === "connecting"}
            variant="outline"
          >
            {wallet.status === "connecting" ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <ShieldAlert />
            )}{" "}
            {wallet.status === "connecting"
              ? "Connecting…"
              : wallet.address
                ? "Refresh QoreX"
                : "Connect QoreX"}
          </Button>
        </div>
        {wallet.status === "not-installed" ? (
          <div className="status-banner status-banner-warning mt-5">
            <strong>QoreX isn’t installed.</strong> You can still scan by pasting a{" "}
            <code className="mono-text">qor1…</code> address. Install QoreX for mint signing.
          </div>
        ) : null}
        {wallet.status === "wrong-network" ? (
          <div className="status-banner status-banner-warning mt-5">
            <strong>Switch to Testnet.</strong> Choose qorechain-diana in QoreX, then connect again.
          </div>
        ) : null}

        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="min-w-0 flex-1 text-xs text-muted-foreground">
            QoreChain address
            <div className="mt-2 flex gap-2">
              <Input
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                className="font-mono text-xs"
                placeholder="qor1…"
                aria-label="QoreChain address"
              />
              <CopyButton value={address} label="Address" />
            </div>
          </label>
          <Button type="submit" disabled={loading}>
            {loading ? <LoaderCircle className="animate-spin" /> : <ScanLine />}
            {loading ? "Scanning…" : "Scan account"}
          </Button>
        </form>
      </section>

      {loading ? (
        <section className="mt-5 grid gap-5 md:grid-cols-[240px_1fr]">
          <div className="glass-panel grid min-h-64 place-items-center">
            <LoaderCircle className="size-8 animate-spin text-secondary" />
          </div>
          <div className="glass-panel space-y-4 p-6">
            <div className="h-5 w-44 animate-pulse rounded bg-muted" />
            <div className="h-12 animate-pulse rounded bg-muted" />
            <div className="h-12 animate-pulse rounded bg-muted" />
            <div className="h-12 animate-pulse rounded bg-muted" />
          </div>
        </section>
      ) : null}
      {error ? (
        <div className="status-banner status-banner-danger mt-5 flex items-start gap-3">
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <div>
            <strong>{error.error.code}</strong>
            <p className="mb-0 mt-1">{error.error.message}</p>
          </div>
        </div>
      ) : null}
      {result ? (
        <section className="mt-5 grid gap-5 md:grid-cols-[250px_1fr]">
          <div className="glass-panel flex flex-col items-center justify-center p-6 text-center">
            <span className="section-kicker">Quantum readiness</span>
            <div className="mt-4">
              <ScoreGauge score={result.score} grade={result.grade} />
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Scanned {new Date(result.scannedAt).toLocaleString()}
            </p>
            <div className="mt-5 w-full border-t border-border pt-4 text-left">
              <p className="section-kicker">Testnet balance</p>
              <p className="mt-2 font-mono text-xl">
                {result.balanceQor} <span className="text-sm text-muted-foreground">QOR</span>
              </p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {result.balanceUqor} uqor
              </p>
            </div>
          </div>
          <div className="glass-panel p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="section-kicker">Readiness checks</span>
                <h2 className="mt-2 text-xl font-semibold">Your account signals</h2>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-success/35 px-3 py-1 text-xs text-success">
                <Check className="size-3.5" />
                {result.network}
              </div>
            </div>
            <div className="mt-5">
              <CheckList checks={result.checks} />
            </div>
            {result.hasPassport && result.passportTxHash ? (
              <div className="status-banner status-banner-success mt-5 flex flex-wrap items-center justify-between gap-3">
                <span>
                  <strong>Passport already found</strong>
                  <br />
                  <span className="font-mono text-xs">{result.passportTxHash.slice(0, 14)}…</span>
                </span>
                <Button asChild size="sm" variant="outline">
                  <Link to="/passport/$txHash" params={{ txHash: result.passportTxHash }}>
                    Open passport <ArrowRight />
                  </Link>
                </Button>
              </div>
            ) : null}
            {!result.hasPassport && result.balanceUqor === "0" ? (
              <div className="status-banner status-banner-warning mt-5">
                This looks like a new or empty account. Fund it and register a post-quantum key to
                improve its score.
              </div>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/mint">
                  Mint my passport <ArrowRight />
                </Link>
              </Button>
              <Button variant="outline" onClick={() => void runScan(address)} disabled={loading}>
                Scan again
              </Button>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
