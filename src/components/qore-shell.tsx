import type { ReactNode } from "react";
import { Activity, ScanLine, ShieldCheck } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { chainModeLabel } from "@/lib/live-mode";
import { useQorex } from "@/lib/wallet";
import { shortened } from "./qore-ui";

const navigation = [
  { to: "/scan" as const, label: "Scan", icon: ScanLine },
  { to: "/verify" as const, label: "Verify", icon: ShieldCheck },
  { to: "/attack-lab" as const, label: "Attack Lab", icon: Activity },
];

export function QoreShell({ children }: { children: ReactNode }) {
  const { status, address, connect, disconnect } = useQorex();
  const onWalletClick = () => (address ? disconnect() : void connect());
  const walletLabel = address
    ? shortened(address, 7, 5)
    : status === "connecting"
      ? "Connecting…"
      : "Connect QoreX";
  return (
    <div className="app-backdrop">
      <header className="site-header sticky top-0 z-30">
        <div className="page-frame header-inner">
          <Link to="/" className="brand-link" aria-label="QorePass home">
            <span className="brand-mark">
              <ShieldCheck />
            </span>
            <span>QorePass</span>
          </Link>
          <nav className="nav-links" aria-label="Main navigation">
            {navigation.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className="nav-link"
                activeProps={{ className: "nav-link nav-link-active" }}
              >
                {label}
              </Link>
            ))}
          </nav>
          <span
            className={`mr-2 hidden rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide sm:inline ${chainModeLabel() === "live" ? "border-success/40 text-success" : "border-warning/40 text-warning"}`}
            title={
              chainModeLabel() === "live"
                ? "Chain reads use testnet via /lcd"
                : "VITE_USE_MOCKS=true — fixture data only"
            }
          >
            {chainModeLabel()}
          </span>
          <Button
            className="wallet-connect"
            size="sm"
            variant={address ? "secondary" : "default"}
            onClick={onWalletClick}
            disabled={status === "connecting"}
          >
            <span className="size-1.5 rounded-full bg-success" />
            {walletLabel}
          </Button>
        </div>
        <nav className="page-frame mobile-nav" aria-label="Mobile navigation">
          {navigation.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="nav-link"
              activeProps={{ className: "nav-link nav-link-active" }}
            >
              <Icon />
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="page-frame content-wrap">{children}</main>
      <footer className="site-footer">
        <div className="page-frame footer-inner">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-foreground">QorePass</span>
            <span>#BuildBeforeQDay</span>
          </div>
          <div className="footer-links">
            <a href="https://docs.qorechain.io" target="_blank" rel="noreferrer">
              QoreChain docs
            </a>
            <a href="https://build.qorechain.io" target="_blank" rel="noreferrer">
              Build on QoreChain
            </a>
            <span>Testnet · qorechain-diana</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
