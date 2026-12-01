import { createContext, createElement, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { mockAddress, mockPassportTxHash } from "./mock";

export type QorexStatus = "disconnected" | "connecting" | "connected" | "wrong-network" | "not-installed";

interface QorexContextValue {
  status: QorexStatus;
  address: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  signPassportTx: (memo: string) => Promise<{ txHash: string }>;
}

const QorexContext = createContext<QorexContextValue | null>(null);
const wait = (milliseconds: number) => new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

export function QorexProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<QorexStatus>("disconnected");
  const [address, setAddress] = useState<string | null>(null);

  const connect = useCallback(async () => {
    setStatus("connecting");
    await wait(650);
    // TODO: Replace the demo account with the QoreX wallet provider.
    setAddress(mockAddress);
    setStatus("connected");
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    setStatus("disconnected");
  }, []);

  const signPassportTx = useCallback(async (memo: string) => {
    if (status !== "connected") throw new Error("Connect QoreX before signing.");
    await wait(1500);
    if (memo.includes("qorepass:simulate-rejection:")) {
      throw new Error("User rejected the QoreX signing request.");
    }
    // TODO: Replace the demo response with a hybrid-signed QoreX bank send.
    return { txHash: mockPassportTxHash };
  }, [status]);

  const value = useMemo(() => ({ status, address, connect, disconnect, signPassportTx }), [status, address, connect, disconnect, signPassportTx]);
  return createElement(QorexContext.Provider, { value }, children);
}

export function useQorex() {
  const context = useContext(QorexContext);
  if (!context) throw new Error("useQorex must be used within QorexProvider.");
  return context;
}