"use client";

import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect, useRef } from "react";

export default function AuthenticatedUser() {
  const { isAuthenticated } = useConvexAuth();
  const { user, isSignedIn } = useUser();
  const storeUser = useMutation(api.users.storeUser);
  const updatePresence = useMutation(api.users.updatePresence);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const syncedRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    // --- 1. Sync the user profile to Convex on first load ---
    const syncUser = async () => {
      try {
        await storeUser({
          name:
            user.fullName ||
            user.username ||
            user.emailAddresses[0].emailAddress.split("@")[0] ||
            "Anonymous",
          email: user.emailAddresses[0].emailAddress,
          image: user.imageUrl,
        });
        syncedRef.current = true;
      } catch (err) {
        console.error("Failed to sync user:", err);
      }
    };

    if (!syncedRef.current) {
      syncUser();
    }

    // --- 2. Mark online immediately ---
    updatePresence({ online: true }).catch(() => {});

    // --- 3. Heartbeat every 15 seconds (tight window for fast offline detection) ---
    intervalRef.current = setInterval(() => {
      // Only send heartbeat if the tab is visible
      if (document.visibilityState === "visible") {
        updatePresence({ online: true }).catch(() => {});
      }
    }, 15000);

    // --- 4. Page Visibility: go offline when the tab is hidden, online when back ---
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        updatePresence({ online: false }).catch(() => {});
      } else if (document.visibilityState === "visible") {
        updatePresence({ online: true }).catch(() => {});
      }
    };

    // --- 5. Mark offline when the user navigates away / closes the tab ---
    // Note: beforeunload is best-effort; Convex WebSocket may close before the mutation fires.
    // We keep it as a best-effort signal. The heartbeat missing 2+ cycles (30s) also handles crash/close.
    const handleBeforeUnload = () => {
      updatePresence({ online: false }).catch(() => {});
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      // Cleanup: mark offline on component unmount (e.g. sign-out triggers re-auth)
      updatePresence({ online: false }).catch(() => {});
      if (intervalRef.current) clearInterval(intervalRef.current);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isAuthenticated, user, storeUser, updatePresence]);

  // --- 6. On sign-out: isSignedIn goes false → mark offline explicitly ---
  useEffect(() => {
    if (isSignedIn === false && syncedRef.current) {
      // User explicitly signed out — mark them offline
      updatePresence({ online: false }).catch(() => {});
      syncedRef.current = false;
    }
  }, [isSignedIn, updatePresence]);

  return null;
}
