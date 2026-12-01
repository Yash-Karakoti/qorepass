/**
 * Mock API implementation for UI development (VITE_USE_MOCKS=true).
 */
import {
  mockAccountStatus,
  mockHealth,
  mockInvalidAddress,
  mockInvalidTxHash,
  mockNewAccountScan,
  mockNewAccountStatus,
  mockPassportTxHash,
  mockPreparePassport,
  mockScanFailed,
  mockScanResult,
  mockStaleTxHash,
  mockVerifyNotFound,
  mockVerifyStaleClaim,
  mockVerifyValid,
} from "./mock";
import { qorAddressSchema, txHashSchema } from "./validation";
import {
  isApiError,
  type AccountStatus,
  type ApiErrorBody,
  type BuildPassportResult,
  type HealthResult,
  type ScanResult,
  type VerifyPassportResult,
} from "./api-live";

export { isApiError, type ApiErrorCode, type ApiErrorBody } from "./api-live";

const mockDelay = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

export async function health(): Promise<HealthResult | ApiErrorBody> {
  await mockDelay();
  return mockHealth;
}

export async function scanAddress(
  address: string,
): Promise<ScanResult | ApiErrorBody> {
  await mockDelay();
  const parsed = qorAddressSchema.safeParse(address);
  if (!parsed.success) return mockInvalidAddress;
  if (parsed.data === mockScanResult.address) return mockScanResult;
  if (parsed.data.endsWith("scanfailed")) return mockScanFailed;
  return { ...mockNewAccountScan, address: parsed.data };
}

export async function preparePassport(
  address: string,
): Promise<BuildPassportResult | ApiErrorBody> {
  const scan = await scanAddress(address);
  if (isApiError(scan)) return scan;
  return {
    ...mockPreparePassport,
    passport: { ...mockPreparePassport.passport, address: scan.address },
  };
}

export async function accountStatus(
  address: string,
): Promise<AccountStatus | ApiErrorBody> {
  await mockDelay();
  const parsed = qorAddressSchema.safeParse(address);
  if (!parsed.success) return mockInvalidAddress;
  if (parsed.data === mockAccountStatus.address) return mockAccountStatus;
  return { ...mockNewAccountStatus, address: parsed.data };
}

export async function verifyTx(
  txHash: string,
): Promise<VerifyPassportResult | ApiErrorBody> {
  await mockDelay();
  const parsed = txHashSchema.safeParse(txHash);
  if (!parsed.success) return mockInvalidTxHash;
  if (parsed.data === mockPassportTxHash.toLowerCase()) return mockVerifyValid;
  if (parsed.data === mockStaleTxHash.toLowerCase()) return mockVerifyStaleClaim;
  return mockVerifyNotFound;
}