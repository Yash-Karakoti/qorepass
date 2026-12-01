import { useState } from "react";
import { Check, CircleCheck, CircleX, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { ScanCheck } from "@/lib/types";

export function PageTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-title">
      <span className="eyebrow">{eyebrow}</span>
      <h1 className="page-heading">{title}</h1>
      <p className="page-description">{description}</p>
    </div>
  );
}

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(`${label} copied`);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not access the clipboard.");
    }
  };
  return (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      onClick={onCopy}
      aria-label={`Copy ${label.toLowerCase()}`}
      title={`Copy ${label.toLowerCase()}`}
    >
      {copied ? <Check /> : <Copy />}
      <span>{copied ? "Copied" : label}</span>
    </Button>
  );
}

export function ScoreGauge({ score, grade }: { score: number; grade: string }) {
  const circumference = 2 * Math.PI * 48;
  const offset = circumference * (1 - Math.min(100, Math.max(0, score)) / 100);
  return (
    <div
      className="score-gauge relative"
      aria-label={`Readiness score ${score} out of 100, grade ${grade}`}
    >
      <svg viewBox="0 0 120 120" role="img" aria-hidden="true" className="w-full -rotate-90">
        <circle
          cx="60"
          cy="60"
          r="48"
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
          className="text-muted"
        />
        <circle
          cx="60"
          cy="60"
          r="48"
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="text-secondary transition-all duration-1000"
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="font-mono text-4xl font-medium">{score}</span>
        <span className="mt-1 text-xs text-muted-foreground">
          GRADE <strong className="text-primary">{grade}</strong>
        </span>
      </div>
    </div>
  );
}

export function CheckList({ checks }: { checks: ScanCheck[] }) {
  return (
    <div>
      {checks.map((check) => (
        <details className="check-row" key={check.id}>
          <summary>
            {check.passed ? (
              <CircleCheck className="size-[18px] shrink-0 text-success" />
            ) : (
              <CircleX className="size-[18px] shrink-0 text-destructive" />
            )}
            <span className="min-w-0 flex-1 text-sm">{check.label}</span>
            <span className="font-mono text-xs text-muted-foreground">
              {check.weight ? `${check.weight} pts` : "Claim"}
            </span>
          </summary>
          <p className="check-explanation">{check.explanation}</p>
        </details>
      ))}
    </div>
  );
}

export function shortened(value: string, front = 10, back = 8) {
  if (value.length <= front + back + 3) return value;
  return `${value.slice(0, front)}…${value.slice(-back)}`;
}
