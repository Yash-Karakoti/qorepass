import { ArrowRight, BadgeCheck, Fingerprint, Orbit, ShieldCheck } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "QorePass | Prove you're ready before Q-Day" },
      {
        name: "description",
        content:
          "Scan your QoreChain testnet account, mint a quantum readiness passport, and verify signed claims.",
      },
      { property: "og:title", content: "QorePass | Prove you're ready before Q-Day" },
      {
        property: "og:description",
        content: "A quantum readiness passport for the QoreChain testnet.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <section className="hero-section -mx-[max(14px,calc((100vw-1120px)/2))] px-[max(14px,calc((100vw-1120px)/2))]">
        <div className="hero-visual" aria-hidden="true" />
        <div className="hero-content">
          <div className="eyebrow">QoreChain · Diana testnet</div>
          <h1 className="hero-title">
            Qore<span>Pass</span>
          </h1>
          <p className="max-w-[660px] text-2xl font-medium leading-tight sm:text-4xl">
            Prove you're ready before Q-Day.
          </p>
          <p className="hero-copy mt-5">
            A quantum readiness passport for your on-chain account. Scan your protections, sign a
            hybrid claim, and let anyone verify it.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/scan">
                Check my readiness <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/attack-lab">
                Try the Attack Lab <Orbit />
              </Link>
            </Button>
          </div>
          <div className="signal-strip">
            <span>
              <i className="signal-dot" />
              Testnet only
            </span>
            <span>
              <Fingerprint className="size-3.5 text-primary" />
              secp256k1 + ML-DSA-87
            </span>
            <span>
              <BadgeCheck className="size-3.5 text-secondary" />
              EVM chain 9800
            </span>
          </div>
        </div>
      </section>
      <section className="section-band">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">The passport flow</span>
            <h2 className="mt-3 text-3xl font-semibold">Three steps. One signed claim.</h2>
          </div>
          <Link
            to="/verify"
            className="inline-flex items-center gap-2 text-sm text-secondary no-underline"
          >
            Open verifier <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="step-grid">
          <article className="step-tile glass-panel">
            <span className="step-number">01 / SCAN</span>
            <h3 className="step-title">Measure readiness</h3>
            <p className="step-copy">
              Check funding, registered PQC keys, ML-DSA-87, and proof of possession.
            </p>
          </article>
          <article className="step-tile glass-panel">
            <span className="step-number">02 / MINT</span>
            <h3 className="step-title">Sign a passport</h3>
            <p className="step-copy">
              QoreX signs a compact on-chain memo with a SHAKE-256 passport hash.
            </p>
          </article>
          <article className="step-tile glass-panel">
            <span className="step-number">03 / VERIFY</span>
            <h3 className="step-title">Check the claim</h3>
            <p className="step-copy">
              Anyone can verify the transaction and compare its claim with today's chain.
            </p>
          </article>
        </div>
      </section>
      <section className="section-band">
        <div className="info-grid">
          <div>
            <span className="eyebrow">Why post-quantum?</span>
            <h2 className="info-title">Harvest now. Decrypt later.</h2>
            <p className="info-copy">
              Data captured today may be exposed when cryptographically relevant quantum computers
              arrive. Readiness starts with knowing which accounts still rely on classical
              signatures.
            </p>
          </div>
          <div>
            <span className="eyebrow">Hybrid by design</span>
            <h2 className="info-title">Two signature families, one proof.</h2>
            <p className="info-copy">
              QorePass demonstrates a hybrid transaction that combines secp256k1 with ML-DSA-87,
              then binds the readiness snapshot to a compact, verifiable memo.
            </p>
            <div className="mt-5 flex items-center gap-3 text-sm text-secondary">
              <ShieldCheck className="size-5" />
              Signed on QoreChain testnet
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
