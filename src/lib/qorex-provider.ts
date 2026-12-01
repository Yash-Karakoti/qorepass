/** QoreX injected provider (see https://docs.qorechain.io/qorex/dapp-integration/). */
export const QORECHAIN_TESTNET_ID = "qorechain-diana";

export interface QorexNativeProvider {
  enable(chainId: string): Promise<void>;
  getKey(chainId: string): Promise<{ bech32Address: string; algo?: string }>;
  capabilities?: string[];
  signAndBroadcast(params: QorexSignAndBroadcastParams): Promise<QorexSignResult>;
}

export interface QorexSignAndBroadcastParams {
  chainId: string;
  messages: Array<{
    typeUrl: string;
    value: Uint8Array | number[];
  }>;
  memo?: string;
  gasLimit?: number;
}

export interface QorexSignResult {
  txHash: string;
  code: number;
  height?: number;
  shield?: string;
}

declare global {
  interface Window {
    qorex?: {
      native?: QorexNativeProvider;
    };
  }
}

export function getQorexNative(): QorexNativeProvider | undefined {
  if (typeof window === "undefined") return undefined;
  return window.qorex?.native;
}

export function hasSignAndBroadcast(native: QorexNativeProvider): boolean {
  if (native.capabilities?.includes("signAndBroadcast")) return true;
  return typeof native.signAndBroadcast === "function";
}
