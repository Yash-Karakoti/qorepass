import { MsgSend } from "cosmjs-types/cosmos/bank/v1beta1/tx";
import { createContext, createElement, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import {
  getQorexNative,
  hasSignAndBroadcast,
  QORECHAIN_TESTNET_ID,
  type QorexNativeProvider,
} from "./qorex-provider";

export type QorexStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "wrong-network"
  | "not-installed";

/** Self-transfer amount for passport mint (matches scripts/hybrid-demo.ts default). */
const PASSPORT_MINT_UQOR = "1000";

interface QorexContextValue {
  status: QorexStatus;
  address: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  signPassportTx: (memo: string) => Promise<{ txHash: string }>;
  isMockApi: boolean;
}

const QorexContext = createContext<QorexContextValue | null>(null);

function isMockApiMode(): boolean {
  return import.meta.env.VITE_USE_MOCKS === "true";
}

async function connectLiveWallet(
  native: QorexNativeProvider,
): Promise<{ address: string }> {
  await native.enable(QORECHAIN_TESTNET_ID);
  const key = await native.getKey(QORECHAIN_TESTNET_ID);
  if (!key.bech32Address.startsWith("qor1")) {
    throw new Error("QoreX returned a non-QoreChain account.");
  }
  return { address: key.bech32Address };
}

export function QorexProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<QorexStatus>("disconnected");
  const [address, setAddress] = useState<string | null>(null);
  const isMockApi = isMockApiMode();

  const connect = useCallback(async () => {
    if (isMockApi) {
      setStatus("connecting");
      await new Promise((r) => setTimeout(r, 400));
      const { mockAddress } = await import("./mock");
      setAddress(mockAddress);
      setStatus("connected");
      return;
    }

    const native = getQorexNative();
    if (!native) {
      setStatus("not-installed");
      return;
    }

    setStatus("connecting");
    try {
      const { address: connected } = await connectLiveWallet(native);
      setAddress(connected);
      setStatus("connected");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (/network|chain|diana|testnet/i.test(message)) {
        setStatus("wrong-network");
      } else {
        setStatus("disconnected");
        console.error(error);
      }
    }
  }, [isMockApi]);

  const disconnect = useCallback(() => {
    setAddress(null);
    setStatus("disconnected");
  }, []);

  const signPassportTx = useCallback(
    async (memo: string) => {
      if (status !== "connected" || !address) {
        throw new Error("Connect QoreX before signing.");
      }

      if (isMockApi) {
        await new Promise((r) => setTimeout(r, 900));
        if (memo.includes("qorepass:simulate-rejection:")) {
          throw new Error("User rejected the QoreX signing request.");
        }
        const { mockPassportTxHash } = await import("./mock");
        return { txHash: mockPassportTxHash };
      }

      const native = getQorexNative();
      if (!native) {
        throw new Error("QoreX is not installed. Use the Chrome extension or QoreX in-app browser.");
      }
      if (!hasSignAndBroadcast(native)) {
        throw new Error("Please update QoreX — signAndBroadcast is required.");
      }

      await native.enable(QORECHAIN_TESTNET_ID);

      const msgSend = MsgSend.fromPartial({
        fromAddress: address,
        toAddress: address,
        amount: [{ denom: "uqor", amount: PASSPORT_MINT_UQOR }],
      });

      const res = await native.signAndBroadcast({
        chainId: QORECHAIN_TESTNET_ID,
        messages: [
          {
            typeUrl: "/cosmos.bank.v1beta1.MsgSend",
            value: MsgSend.encode(msgSend).finish(),
          },
        ],
        memo,
        gasLimit: 400_000,
      });

      if (res.code !== 0) {
        throw new Error(`Transaction failed on-chain (code ${res.code}).`);
      }

      return { txHash: res.txHash.toUpperCase() };
    },
    [address, isMockApi, status],
  );

  const value = useMemo(
    () => ({
      status,
      address,
      connect,
      disconnect,
      signPassportTx,
      isMockApi,
    }),
    [status, address, connect, disconnect, signPassportTx, isMockApi],
  );

  return createElement(QorexContext.Provider, { value }, children);
}

export function useQorex() {
  const context = useContext(QorexContext);
  if (!context) throw new Error("useQorex must be used within QorexProvider.");
  return context;
}