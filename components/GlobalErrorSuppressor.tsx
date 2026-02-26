"use client";
import { useEffect } from "react";

/**
 * Suppresses the known Radix UI "releasePointerCapture" NotFoundError.
 * This error is benign — it occurs when a pointer event ends outside the
 * element that captured it (e.g., fast taps on mobile or dialogs).
 * See: https://github.com/radix-ui/primitives/issues/2053
 */
export default function GlobalErrorSuppressor() {
  useEffect(() => {
    const originalError = console.error.bind(console);

    // Suppress the specific releasePointerCapture error from Radix/browser
    const handleError = (event: ErrorEvent) => {
      if (
        event.message?.includes("releasePointerCapture") ||
        event.message?.includes("No active pointer with the given id")
      ) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (
        event.reason?.message?.includes("releasePointerCapture") ||
        event.reason?.message?.includes("No active pointer with the given id")
      ) {
        event.preventDefault();
      }
    };

    console.error = (...args: unknown[]) => {
      if (
        typeof args[0] === "string" &&
        args[0].includes("releasePointerCapture")
      ) {
        return; // suppress
      }
      originalError(...args);
    };

    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    return () => {
      console.error = originalError;
      window.removeEventListener("error", handleError);
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
    };
  }, []);

  return null;
}
