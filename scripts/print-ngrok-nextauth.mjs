/**
 * Reads the public HTTPS URL from a running ngrok agent (web UI on :4040).
 * Usage: start `ngrok http 3001`, then run `npm run ngrok:url`
 */

try {
  const res = await fetch("http://127.0.0.1:4040/api/tunnels");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const tunnels = Array.isArray(data.tunnels) ? data.tunnels : [];
  const https = tunnels.find((t) => t.proto === "https");
  const url = https?.public_url;
  if (!url || typeof url !== "string") {
    console.error(
      "No HTTPS ngrok tunnel found. Start the tunnel first, in another terminal:\n  ngrok http 3001\n",
    );
    process.exit(1);
  }
  console.log(`NEXTAUTH_URL="${url}"`);
  console.log("\nPut that line in .env.ngrok.local (gitignored), then run:\n  npm run dev:ngrok\n");
} catch {
  console.error(
    "Could not reach ngrok (http://127.0.0.1:4040). Is ngrok running?\n  ngrok http 3001\n",
  );
  process.exit(1);
}
