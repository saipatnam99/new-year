"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("New Year experience failed to render.", error);
  }, [error]);

  return (
    <main className="error-experience">
      <p className="scene-eyebrow">A SMALL INTERRUPTION</p>
      <h1 className="scene-title">Let&apos;s try that <em>again.</em></h1>
      <p className="scene-copy">The greeting ran into a temporary issue.</p>
      <button className="gold-button" onClick={() => reset()} type="button">TRY AGAIN</button>
      <Link className="glass-button" href="/">RETURN TO THE GREETING</Link>
    </main>
  );
}
