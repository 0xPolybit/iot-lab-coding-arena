export const KIIT_ACCOUNT_ERROR: string;

export function isKiitEmail(email: string | null | undefined): email is string;

export function isVerifiedKiitGoogleIdentity(identity: {
  email: string | null | undefined;
  emailVerified: boolean;
  providerIds: readonly string[];
}): boolean;
