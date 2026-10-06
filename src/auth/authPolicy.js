export const KIIT_ACCOUNT_ERROR =
  "This application is available only to users with a @kiit.ac.in Google account.";

export function isKiitEmail(email) {
  return Boolean(email && /^[^@\s]+@kiit\.ac\.in$/i.test(email));
}

export function isVerifiedKiitGoogleIdentity(identity) {
  return (
    identity.emailVerified &&
    isKiitEmail(identity.email) &&
    identity.providerIds.includes("google.com")
  );
}
