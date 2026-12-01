import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  CircleX,
  LoaderCircle,
  SearchCheck,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageTitle, shortened } from "@/components/qore-ui";
import { isApiError, verifyTx } from "@/lib/api";
import type { ApiErrorBody, VerifyPassportResult } from "@/lib/types";
import { toast } from "sonner";

export function VerifyPage({ initialTxHash }: { initialTxHash?: string }) {
  const [txHash, setTxHash] = useState(initialTxHash ?? "");
  const [result, setResult] = useState<VerifyPassportResult | null>(null);
  const [error, setError] = useState<ApiErrorBody | null>(null);
  const [loading, setLoading] = useState(false);

  const runVerify = useCallback(async (value: string) => {
    if (!value.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const response = await verifyTx(value);
      if (isApiError(response)) {
        setError(response);
        toast.error(response.error.message);
      } else setResult(response);
    } catch {
      toast.error("Verification could not be completed. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialTxHash) {
      setTxHash(initialTxHash);
      void runVerify(initialTxHash);
    }
  }, [initialTxHash, runVerify]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runVerify(txHash);
  };
  const passport = result?.passport;

  return (
    <>
      <PageTitle
        eyebrow="Public verification / 03"
        title="Verify a passport"
        description="A valid result proves who signed the memo. Compare the current chain state to see whether its claim still holds."
      />
      <form
        onSubmit={onSubmit}
        className="glass-panel flex flex-col gap-3 p-5 sm:flex-row sm:items-end sm:p-6"
      >
        <label className="min-w-0 flex-1 text-xs text-muted-foreground">
          Transaction hash
          <Input
            value={txHash}
            onChange={(event) => setTxHash(event.target.value)}
            placeholder="Paste a 64-character transaction hash"
            className="mono-text mt-2 text-xs"
            aria-label="Transaction hash"
          />
        </label>
        <Button type="submit" disabled={loading}>
          {loading ? <LoaderCircle className="animate-spin" /> : <SearchCheck />}
          {loading ? "Verifying…" : "Verify passport"}
        </Button>
      </form>
      {loading ? (
        <div className="glass-panel mt-5 grid min-h-48 place-items-center">
          <LoaderCircle className="size-7 animate-spin text-secondary" />
        </div>
      ) : null}
      {error ? (
        <div className="status-banner status-banner-danger mt-5 flex items-start gap-2">
          <CircleAlert className="mt-0.5 size-4" />
          <span>
            {error.error.code}: {error.error.message}
          </span>
        </div>
      ) : null}
      {result ? (
        <section className="mt-5 space-y-5">
          <div
            className={`status-banner ${result.valid ? "status-banner-success" : "status-banner-danger"} flex items-start gap-3`}
          >
            {result.valid ? (
              <CircleCheck className="mt-0.5 size-5 shrink-0" />
            ) : (
              <CircleX className="mt-0.5 size-5 shrink-0" />
            )}
            <div>
              <h2 className="font-semibold">
                {result.valid ? "Signature claim valid" : "Signature claim invalid"}
              </h2>
              <p className="mb-0 mt-1 text-sm leading-relaxed">
                {result.valid
                  ? "This address signed a memo whose embedded hash matches its claim; this is not an independent guarantee of current security."
                  : result.interpretation}
              </p>
            </div>
          </div>

          {result.valid && result.currentState ? (
            <section className="glass-panel p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="section-kicker">Live comparison</span>
                  <h2 className="mt-2 text-xl font-semibold">Current chain state</h2>
                </div>
                <span
                  className={`rounded-full border px-3 py-1.5 text-xs ${result.currentState.allMatch ? "border-success/35 text-success" : "border-warning/35 text-warning"}`}
                >
                  {result.currentState.allMatch
                    ? "Matches current chain state"
                    : "Chain state has changed since this passport"}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Checked {new Date(result.currentState.scannedAt).toLocaleString()}
              </p>
              <div className="mt-4 divide-y divide-border">
                {result.currentState.comparisons.map((comparison) => (
                  <div
                    key={comparison.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="flex items-start gap-2">
                      {comparison.matches ? (
                        <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" />
                      ) : (
                        <CircleAlert className="mt-0.5 size-4 shrink-0 text-warning" />
                      )}
                      <div>
                        <p className="m-0 text-sm">{comparison.id.replaceAll("_", " ")}</p>
                        <p className="m-0 mt-1 text-xs text-muted-foreground">
                          {comparison.explanation}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-muted-foreground">
                      claim {comparison.claimedPassed ? "pass" : "fail"} / now{" "}
                      {comparison.currentPassed ? "pass" : "fail"}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {!result.valid && result.reasons.length ? (
            <section className="glass-panel p-5">
              <h2 className="text-lg font-semibold">Verification reasons</h2>
              <ul className="mt-3 space-y-2 pl-5 text-sm text-muted-foreground">
                {result.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {passport ? (
            <section className="glass-panel p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="section-kicker">Passport details</span>
                  <p className="mono-text mt-2 text-xs">{shortened(passport.address, 14, 10)}</p>
                </div>
                <div className="text-right">
                  <span className="section-kicker">Grade</span>
                  <p className="mt-1 text-2xl font-semibold text-primary">
                    {passport.grade}
                    <span className="ml-2 text-base text-foreground">{passport.score}/100</span>
                  </p>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="panel-inset p-4">
                  <span className="section-kicker">Memo hash</span>
                  <p className="mono-text mb-0 mt-2 text-xs">{result.memoHash ?? "Not provided"}</p>
                </div>
                <div className="panel-inset p-4">
                  <span className="section-kicker">Recomputed hash</span>
                  <p className="mono-text mb-0 mt-2 text-xs">
                    {result.recomputedHash ?? "Not provided"}
                  </p>
                </div>
              </div>
              <div className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                <p className="m-0 text-xs text-muted-foreground">
                  Signer{" "}
                  <span className="mono-text mt-1 block text-foreground">
                    {result.signer ?? "Unknown"}
                  </span>
                </p>
                <p className="m-0 text-xs text-muted-foreground">
                  Block height{" "}
                  <span className="mono-text mt-1 block text-foreground">
                    {result.height ?? "—"}
                  </span>
                </p>
                <p className="m-0 text-xs text-muted-foreground">
                  Transaction time{" "}
                  <span className="mono-text mt-1 block text-foreground">{result.time ?? "—"}</span>
                </p>
                <p className="m-0 text-xs text-muted-foreground">
                  Transaction code{" "}
                  <span className="mono-text mt-1 block text-foreground">
                    {result.txCode ?? "—"}
                  </span>
                </p>
              </div>
              {result.memo ? (
                <details className="mt-5 border-t border-border pt-4">
                  <summary className="cursor-pointer text-sm text-secondary">
                    Show signed memo
                  </summary>
                  <p className="mono-text mb-0 mt-3 break-all text-xs leading-6 text-muted-foreground">
                    {result.memo}
                  </p>
                </details>
              ) : null}
              {result.valid && result.signer ? (
                <Button asChild className="mt-5" size="sm" variant="outline">
                  <Link
                    to="/passport/$txHash"
                    params={{ txHash: result.explorerUrl?.split("/").at(-1) ?? txHash }}
                  >
                    Open passport <ArrowRight />
                  </Link>
                </Button>
              ) : null}
            </section>
          ) : null}
        </section>
      ) : null}
    </>
  );
}
