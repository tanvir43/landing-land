export type TenantDomainErrorCode =
  | "INVALID_HOSTNAME"
  | "RESERVED_HOSTNAME"
  | "HOSTNAME_TAKEN"
  | "TENANT_NOT_FOUND"
  | "DOMAIN_NOT_FOUND"
  | "DOMAIN_NOT_OWNED"
  | "DOMAIN_NOT_ACTIVE"
  | "PRIMARY_REQUIRED"
  | "CONFLICT";

export class TenantDomainError extends Error {
  readonly code: TenantDomainErrorCode;
  readonly status: number;

  constructor(code: TenantDomainErrorCode, message: string, status = 400) {
    super(message);
    this.name = "TenantDomainError";
    this.code = code;
    this.status = status;
  }
}

export function isTenantDomainError(error: unknown): error is TenantDomainError {
  return error instanceof TenantDomainError;
}
