"use client";

import { useState } from "react";
import { trackEvent, EVENTS } from "@/lib/analytics";
import { safeCallbackUrl } from "@/lib/authRedirect";

export default function ConsentButtons({
  userId: _userId,
  callbackUrl = "/profile",
}: {
  userId: string;
  callbackUrl?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAccept = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/consent", { method: "POST" });
      if (res.ok) {
        trackEvent(EVENTS.AUTH_CONSENT_ACCEPT);
        window.location.href = safeCallbackUrl(callbackUrl, "/profile");
        return;
      }
      const data = (await res.json().catch(() => null)) as
        | { error?: string }
        | null;
      setError(data?.error ?? "Impossible d'enregistrer le consentement.");
    } catch {
      setError("Erreur réseau. Réessaie.");
    } finally {
      setLoading(false);
    }
  };

  const handleRefuse = async () => {
    trackEvent(EVENTS.AUTH_CONSENT_REFUSE);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/profile", { method: "DELETE" });
      if (res.ok) {
        window.location.href = "/";
        return;
      }
      setError("Impossible de supprimer le compte.");
    } catch {
      setError("Erreur réseau. Réessaie.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      {error && (
        <p className="text-center text-xs text-red-400">{error}</p>
      )}
      <button
        onClick={handleAccept}
        disabled={loading}
        className="w-full py-3 rounded-xl font-bold text-sm bg-naruto-orange hover:bg-[#e65500] text-white transition-all cursor-pointer"
      >
        J&apos;accepte et je continue
      </button>
      <button
        onClick={handleRefuse}
        disabled={loading}
        className="w-full py-2.5 rounded-xl text-sm text-white/35 hover:text-white/60 transition-colors cursor-pointer"
      >
        Refuser et supprimer mes données
      </button>
    </div>
  );
}
