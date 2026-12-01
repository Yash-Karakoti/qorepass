import { describe, expect, it } from "vitest";
import { health, isApiError, preparePassport, scanAddress, verifyTx } from "@/lib/api";
import { mockAddress, mockStaleTxHash } from "@/lib/mock";

describe("QorePass mock API contract", () => {
  it("targets the requested Diana testnet and EVM chain", async () => {
    const result = await health();
    expect(isApiError(result)).toBe(false);
    if (isApiError(result)) throw new Error(result.error.message);
    expect(result).toMatchObject({
      network: "testnet",
      chainId: "qorechain-diana",
      evmChainId: 9800,
    });
  });

  it("scores the fully prepared sample account at 100 with grade A", async () => {
    const result = await scanAddress(mockAddress);
    expect(isApiError(result)).toBe(false);
    if (isApiError(result)) throw new Error(result.error.message);
    expect(result.score).toBe(100);
    expect(result.grade).toBe("A");
  });

  it("keeps the compact passport memo within 256 bytes and the hash at 64 hex characters", async () => {
    const result = await preparePassport(mockAddress);
    expect(isApiError(result)).toBe(false);
    if (isApiError(result)) throw new Error(result.error.message);
    expect(new TextEncoder().encode(result.memo).length).toBeLessThanOrEqual(256);
    expect(result.passportHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("keeps a stale claim cryptographically valid while flagging changed chain state", async () => {
    const result = await verifyTx(mockStaleTxHash);
    expect(isApiError(result)).toBe(false);
    if (isApiError(result)) throw new Error(result.error.message);
    expect(result.valid).toBe(true);
    expect(result.status).toBe("VALID");
    expect(result.currentState?.allMatch).toBe(false);
  });
});
