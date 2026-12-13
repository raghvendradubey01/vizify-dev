"use client";
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: 40, textAlign: "center" }}>
        <h2>Something went wrong</h2>
        <button onClick={reset}>Reload</button>
      </body>
    </html>
  );
}
