import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Check, CircleAlert, Copy, LoaderCircle, ShieldCheck } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { CheckList, CopyButton, PageTitle } from "@/components/qore-ui";
import { isApiError, preparePassport } from "@/lib/api";
import type { ApiErrorBody, BuildPassportResult } from "@/lib/types";
import { useQorex } from "@/lib/wallet";
import { toast } from "sonner";

export const Route = createFileRoute("/mint")({
  head: () => ({
    meta: [
      { title: "Mint a passport | QorePass" },
      { name: "description", content: "Prepare and sign a hybrid QorePass readiness passport." },
      { property: "og:title", content: "Mint a passport | QorePass" },
      {
        property: "og:description",
        content: "Review the readiness payload, sign it in QoreX, and share the transaction.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MintPage,
});

function MintPage() {
  const wallet = useQorex();
  const [prepared, setPrepared] = useState<BuildPassportResult | null>(null);
  const [apiError, setApiError] = useState<ApiErrorBody | null>(null);
  const [loadError, setLoadError] = useState("");
  const [signError, setSignError] = useState("");
  const [loading, setLoading] = useState(false);
  const [signing, setSigning] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [activeStep, setActiveStep] = useState(1);

  const prepare = useCallback(async (address: string) => {
    setLoading(true);
    setApiError(null);
    setLoadError("");
    try {
      const response = await preparePassport(address);
      if (isApiError(response)) {
        setApiError(response);
        setLoadError(response.error.message);
        toast.error(response.error.message);
      } else setPrepared(response);
    } catch {
      setLoadError("The passport could not be prepared. Try again.");
      toast.error("The passport could not be prepared.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (wallet.address) void prepare(wallet.address);
  }, [wallet.address, prepare]);

  const sign = async (simulateRejection = false) => {
    if (!prepared) return;
    setActiveStep(2);
    setSigning(true);
    setSignError("");
    try {
      const memo = simulateRejection
        ? `${prepared.memo}:qorepass:simulate-rejection:`
        : prepared.memo;
      const response = await wallet.signPassportTx(memo);
      setTxHash(response.txHash);
      setActiveStep(3);
      toast.success("Passport signed on the QoreChain testnet.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "The wallet signature was rejected.";
      setSignError(message);
      toast.error(message);
    } finally {
      setSigning(false);
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="Passport issuance / 02"
        title="Mint your passport"
        description="Review the readiness snapshot, approve the hybrid signing request in QoreX, and receive a shareable transaction."
      />
      <div className="glass-panel p-5 sm:p-7">
        <div className="stepper" aria-label="Mint progress">
          {["Prepare", "Sign in QoreX", "Confirmed"].map((step, index) => (
            <div
              key={step}
              className={`stepper-item ${activeStep >= index + 1 ? "stepper-item-active" : ""}`}
            >
              <span className="stepper-count">
                {activeStep > index + 1 ? <Check className="size-3" /> : index + 1}
              </span>
              {step}
            </div>
          ))}
        </div>

        {!wallet.address ? (
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold">Connect QoreX to continue</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                The passport will be prepared for your connected address.
              </p>
            </div>
            <Button onClick={() => void wallet.connect()} disabled={wallet.status === "connecting"}>
              {wallet.status === "connecting" ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <ShieldCheck />
              )}
              {wallet.status === "connecting" ? "Connecting…" : "Connect QoreX"}
            </Button>
          </div>
        ) : null}
        {wallet.status === "wrong-network" ? (
          <div className="status-banner status-banner-warning mt-6">
            Switch QoreX to qorechain-diana testnet before signing.
          </div>
        ) : null}
        {wallet.status === "not-installed" ? (
          <div className="status-banner status-banner-warning mt-6">
            QoreX isn’t installed. Open this page inside the QoreX wallet browser.
          </div>
        ) : null}

        {wallet.address && loading ? (
          <div className="mt-7 flex min-h-44 items-center justify-center gap-3 text-sm text-muted-foreground">
            <LoaderCircle className="size-5 animate-spin text-secondary" />
            Preparing your passport…
          </div>
        ) : null}
        {loadError ? (
          <div className="status-banner status-banner-danger mt-6 flex items-start gap-2">
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            <span>
              {apiError?.error.code}: {loadError}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto"
              onClick={() => wallet.address && void prepare(wallet.address)}
            >
              Retry
            </Button>
          </div>
        ) : null}

        {prepared ? (
          <div className="mt-7">
            <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
              <div>
                <span className="section-kicker">Passport payload · v1</span>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="panel-inset p-4">
                    <span className="section-kicker">Readiness score</span>
                    <p className="mt-2 text-3xl font-semibold">
                      {prepared.passport.score}
                      <span className="ml-1 text-sm text-muted-foreground">/ 100</span>
                    </p>
                  </div>
                  <div className="panel-inset p-4">
                    <span className="section-kicker">Grade</span>
                    <p className="mt-2 text-3xl font-semibold text-primary">
                      {prepared.passport.grade}
                    </p>
                  </div>
                </div>
                <div className="mt-4 panel-inset px-4">
                  <CheckList
                    checks={prepared.passport.checks.map((check) => ({
                      ...check,
                      label: check.id.replaceAll("_", " "),
                      weight: 0,
                      explanation: check.passed
                        ? "Included as a passing claim in the passport."
                        : "Included as a failing claim in the passport.",
                    }))}
                  />
                </div>
                <div className="mt-4">
                  <span className="section-kicker">Account</span>
                  <p className="mono-text mt-2 text-sm">{prepared.passport.address}</p>
                </div>
                <div className="mt-4">
                  <span className="section-kicker">Issued at</span>
                  <p className="mt-2 text-sm">
                    {new Date(prepared.passport.issuedAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="section-kicker">Compact on-chain memo</span>
                    <CopyButton value={prepared.memo} label="Memo" />
                  </div>
                  <div className="panel-inset mono-text break-all p-4 text-xs leading-6">
                    {prepared.memo}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {new TextEncoder().encode(prepared.memo).length} / 256 bytes
                  </p>
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="section-kicker">SHAKE-256 passport hash</span>
                    <CopyButton value={prepared.passportHash} label="Hash" />
                  </div>
                  <div className="panel-inset mono-text break-all p-4 text-xs leading-6">
                    {prepared.passportHash}
                  </div>
                </div>
              </div>
            </div>

            {activeStep < 3 ? (
              <div className="mt-7 border-t border-border pt-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-semibold">
                      {signing ? "Waiting for QoreX" : "Ready for your signature"}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      QoreX will hybrid-sign a 1000 uqor self-transfer with your passport memo on
                      qorechain-diana.
                    </p>
                  </div>
                  <Button onClick={() => void sign()} disabled={signing}>
                    {signing ? <LoaderCircle className="animate-spin" /> : <ShieldCheck />}
                    {signing ? "Waiting for approval…" : "Sign with QoreX"}
                  </Button>
                </div>
                {signError ? (
                  <div className="status-banner status-banner-danger mt-4 flex flex-wrap items-center justify-between gap-3">
                    <span>{signError}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void sign()}
                      disabled={signing}
                    >
                      Retry signing
                    </Button>
                  </div>
                ) : null}
                <Button
                  className="mt-3"
                  size="sm"
                  variant="ghost"
                  onClick={() => void sign(true)}
                  disabled={signing}
                >
                  <CircleAlert />
                  Simulate wallet rejection
                </Button>
              </div>
            ) : null}
            {activeStep === 3 ? (
              <div className="status-banner status-banner-success mt-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 font-semibold">
                    <Check className="size-4" />
                    Passport confirmed
                  </div>
                  <p className="mono-text mb-0 mt-2 text-xs">{txHash}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <CopyButton value={txHash} label="Tx hash" />
                  <Button asChild size="sm" variant="outline">
                    <a
                      href={`https://explore.qore.network/tx/${txHash}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Explorer <ArrowRight />
                    </a>
                  </Button>
                  <Button asChild size="sm">
                    <Link to="/passport/$txHash" params={{ txHash }}>
                      Open passport <ArrowRight />
                    </Link>
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </>
  );
}
