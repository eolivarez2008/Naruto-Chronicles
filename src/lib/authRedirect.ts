export function safeCallbackUrl(
  value: string | null | undefined,
  fallback = "/",
): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}

export function loginHref(callbackUrl: string): string {
  return `/profile?callbackUrl=${encodeURIComponent(safeCallbackUrl(callbackUrl))}`;
}
