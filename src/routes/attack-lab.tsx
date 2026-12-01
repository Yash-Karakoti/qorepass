import { useState } from "react";
import {
  Activity,
  ArrowRight,
  CircleCheck,
  CircleX,
  LoaderCircle,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/qore-ui";

export const Route = createFileRoute("/attack-lab")({
  head: () => ({
    meta: [
      { title: "Q-Day Attacker | QorePass Attack Lab" },
      {
        name: "description",
        content: "Run an educational Q-Day attack simulation against classical and hybrid wallets.",
      },
      { property: "og:title", content: "Q-Day Attacker | QorePass" },
      {
        property: "og:description",
        content: "Compare classical-only and QorePass-ready wallet defenses.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AttackLabPage,
});

type WalletMode = "classical" | "hybrid";
type TerminalLine = { text: string; tone?: "success" | "danger" };
const wait = (milliseconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

function getTimeline(wallet: WalletMode): TerminalLine[] {
  return wallet === "classical"
    ? [
        { text: "QPU initialized · Shor routine targeting secp256k1" },
        { text: "Classical private key recovered from public key", tone: "danger" },
        { text: "Transfer 4.2 QOR · accepted by classical-only wallet", tone: "danger" },
        { text: "Account settings changed · attacker authorized", tone: "danger" },
        { text: "Contract call signed · balance drained to 0", tone: "danger" },
      ]
    : [
        { text: "QPU initialized · Shor routine targeting secp256k1" },
        { text: "Classical key recovered · hybrid policy still active" },
        { text: "Transfer rejected · missing ML-DSA-87 signature", tone: "success" },
        { text: "Settings change rejected · missing ML-DSA-87 signature", tone: "success" },
        { text: "Contract call rejected · missing ML-DSA-87 signature", tone: "success" },
      ];
}

function AttackLabPage() {
  const [wallet, setWallet] = useState<WalletMode>("classical");
  const [visibleLines, setVisibleLines] = useState(0);
  const [running, setRunning] = useState(false);
  const [complete, setComplete] = useState(false);

  const timeline = getTimeline(wallet);

  const launch = async (mode = wallet) => {
    if (running) return;
    const runTimeline = getTimeline(mode);
    setWallet(mode);
    setRunning(true);
    setComplete(false);
    setVisibleLines(0);
    for (let index = 0; index < runTimeline.length; index += 1) {
      await wait(680);
      setVisibleLines(index + 1);
    }
    setRunning(false);
    setComplete(true);
  };
  const switchAndRun = () => void launch(wallet === "classical" ? "hybrid" : "classical");
  const balance = wallet === "hybrid" ? 100 : Math.max(0, 100 - Math.max(0, visibleLines - 2) * 34);

  return (
    <>
      <PageTitle
        eyebrow="Educational simulation / 04"
        title="Q-Day Attacker"
        description="See what changes when a wallet relies on classical signatures alone — then run the same attack against a hybrid wallet."
      />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div
          className="inline-flex rounded-md border border-border bg-card p-1"
          role="group"
          aria-label="Wallet type"
        >
          <Button
            size="sm"
            variant={wallet === "classical" ? "default" : "ghost"}
            disabled={running}
            onClick={() => {
              setWallet("classical");
              setVisibleLines(0);
              setComplete(false);
            }}
          >
            Classical-only wallet
          </Button>
          <Button
            size="sm"
            variant={wallet === "hybrid" ? "default" : "ghost"}
            disabled={running}
            onClick={() => {
              setWallet("hybrid");
              setVisibleLines(0);
              setComplete(false);
            }}
          >
            Hybrid wallet
          </Button>
        </div>
        <Button onClick={() => void launch()} disabled={running}>
          {running ? <LoaderCircle className="animate-spin" /> : <Zap />}
          {running ? "Attack in progress…" : "Launch Q-Day attack"}
        </Button>
      </div>

      <section className="terminal-shell" aria-live="polite">
        <div className="terminal-header">
          <i className="terminal-dot" />
          <i className="terminal-dot" />
          <i className="terminal-dot" />
          <span className="ml-2">qday-attacker / qorechain-diana</span>
          <span className="ml-auto flex items-center gap-2">
            {running ? (
              <>
                <LoaderCircle className="size-3 animate-spin" />
                RUNNING
              </>
            ) : complete ? (
              "COMPLETE"
            ) : (
              "READY"
            )}
          </span>
        </div>
        <div className="min-h-72 px-1 py-3 sm:px-3">
          {visibleLines === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
              <Activity className="size-8 text-secondary" />
              <p className="m-0 font-mono text-sm text-muted-foreground">
                Awaiting attack sequence…
              </p>
              <p className="m-0 text-xs text-muted-foreground">
                Select a wallet type, then launch the simulation.
              </p>
            </div>
          ) : (
            timeline.slice(0, visibleLines).map((line, index) => (
              <div
                className={`terminal-line ${line.tone === "success" ? "terminal-line-success" : line.tone === "danger" ? "terminal-line-danger" : ""}`}
                key={`${index}-${line.text}`}
              >
                <span aria-hidden="true">
                  {line.tone === "success" ? (
                    <CircleCheck className="mt-0.5 size-3.5" />
                  ) : line.tone === "danger" ? (
                    <CircleX className="mt-0.5 size-3.5" />
                  ) : (
                    <span className="text-secondary">›</span>
                  )}
                </span>
                <span>{line.text}</span>
              </div>
            ))
          )}
          {running ? (
            <div className="terminal-line pulse-signal">
              <span className="text-secondary">›</span>
              <span>processing attack vector…</span>
            </div>
          ) : null}
        </div>
      </section>

      <section className="mt-5 grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
        <div className="glass-panel p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="section-kicker">Wallet balance</span>
              <p className="mb-0 mt-1 text-sm">
                {wallet === "classical"
                  ? "Classical-only account"
                  : "Hybrid QorePass-ready account"}
              </p>
            </div>
            <strong className="font-mono text-xl">{balance}%</strong>
          </div>
          <div className="balance-track mt-4">
            <progress max={100} value={balance} aria-label={`Wallet balance ${balance} percent`} />
          </div>
        </div>
        {complete ? (
          <div
            className={`status-banner ${wallet === "hybrid" ? "status-banner-success" : "status-banner-danger"} flex items-center gap-3`}
          >
            {wallet === "hybrid" ? (
              <ShieldCheck className="size-5" />
            ) : (
              <CircleX className="size-5" />
            )}
            <span>
              {wallet === "hybrid" ? "Hybrid defenses held." : "Classical account compromised."}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-secondary" />
            Simulation only
          </div>
        )}
      </section>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="m-0 text-xs text-muted-foreground">
          Educational simulation. QoreChain rejects classical-only transactions.
        </p>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={switchAndRun} disabled={running}>
            Run it as the other wallet <ArrowRight />
          </Button>
          <Button asChild size="sm" variant="ghost">
            <Link to="/scan">
              Check readiness <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </>
  );
}
