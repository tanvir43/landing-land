import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { config } from "dotenv";

if (existsSync(".env")) config({ path: ".env" });
if (existsSync(".env.local")) config({ path: ".env.local", override: true });
if (existsSync(".env.ngrok.local")) {
  config({ path: ".env.ngrok.local", override: true });
} else {
  console.warn(
    "\n[dev:ngrok] Missing .env.ngrok.local — set NEXTAUTH_URL to your https ngrok URL.",
  );
  console.warn("  Copy .env.ngrok.local.example → .env.ngrok.local, or run: npm run ngrok:url\n");
}

const child = spawn("npx", ["next", "dev", "-p", "3001"], {
  stdio: "inherit",
  env: process.env,
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 1);
});
