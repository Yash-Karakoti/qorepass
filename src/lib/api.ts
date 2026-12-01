/**
 * Programmatic API surface for QorePass (no HTTP server).
 * Set VITE_USE_MOCKS=true for static fixtures; otherwise uses src/core.
 */
import * as live from "./api-live";
import * as mock from "./api-mock";

const useMocks = import.meta.env.VITE_USE_MOCKS === "true";
const impl = useMocks ? mock : live;

export const health = impl.health;
export const scanAddress = impl.scanAddress;
export const preparePassport = impl.preparePassport;
export const accountStatus = impl.accountStatus;
export const verifyTx = impl.verifyTx;

export type {
  AccountStatus,
  ApiErrorBody,
  ApiErrorCode,
  BuildPassportResult,
  CheckStateComparison,
  HealthResult,
  PassportGrade,
  PassportV1,
  ScanCheck,
  ScanResult,
  VerifyCurrentState,
  VerifyPassportResult,
} from "./api-live";

export { isApiError } from "./api-live";
