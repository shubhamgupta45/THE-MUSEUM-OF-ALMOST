import { execFile, spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { story, type requestSchema } from "./creation";
import type { z } from "zod";

let running = false;
let artWorker: ChildProcessWithoutNullStreams | null = null;
let artBuffer = "";
let artIdleTimer: ReturnType<typeof setTimeout> | null = null;
let pendingArt:
  | {
      resolve: (value: string) => void;
      reject: (reason?: unknown) => void;
      timer: ReturnType<typeof setTimeout>;
    }
  | null = null;

const workerEnv = () => ({
  NODE_ENV: process.env.NODE_ENV,
  HOME: process.env.HOME,
  PATH: process.env.PATH,
  TMPDIR: process.env.TMPDIR,
  HF_HUB_OFFLINE: "1",
  PYTORCH_ENABLE_MPS_FALLBACK: "1",
  TOKENIZERS_PARALLELISM: "false",
});

function stopArtWorker(reason = "Local model failed") {
  if (artIdleTimer) {
    clearTimeout(artIdleTimer);
    artIdleTimer = null;
  }
  if (pendingArt) {
    clearTimeout(pendingArt.timer);
    pendingArt.reject(Error(reason));
    pendingArt = null;
  }
  if (artWorker) {
    artWorker.kill();
    artWorker = null;
  }
  artBuffer = "";
}

function scheduleIdleStop() {
  if (artIdleTimer) clearTimeout(artIdleTimer);
  artIdleTimer = setTimeout(() => stopArtWorker(), 45000);
  artIdleTimer.unref?.();
}

function ensureArtWorker() {
  if (artWorker && artWorker.exitCode === null && !artWorker.killed) {
    return artWorker;
  }
  const child = spawn(".local-ai/venv/bin/python", ["scripts/local-art.py", "--worker"], {
    env: workerEnv(),
    stdio: ["pipe", "pipe", "pipe"],
  });
  artBuffer = "";
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (chunk: string) => {
    artBuffer += chunk;
    const lines = artBuffer.split("\n");
    artBuffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!pendingArt) continue;
      if (line.startsWith("RESULT ")) {
        const current = pendingArt;
        pendingArt = null;
        clearTimeout(current.timer);
        current.resolve(line.slice(7));
      } else if (line.startsWith("ERROR ")) {
        const current = pendingArt;
        pendingArt = null;
        clearTimeout(current.timer);
        current.reject(Error("Local model failed"));
      }
    }
  });
  child.on("error", () => stopArtWorker());
  child.on("close", () => {
    if (artWorker === child) artWorker = null;
    if (pendingArt) stopArtWorker();
  });
  artWorker = child;
  return child;
}

function runArt(input: z.infer<typeof requestSchema>) {
  if (artIdleTimer) {
    clearTimeout(artIdleTimer);
    artIdleTimer = null;
  }
  return new Promise<string>((resolve, reject) => {
    const child = ensureArtWorker();
    const timer = setTimeout(() => stopArtWorker(), 480000);
    pendingArt = { resolve, reject, timer };
    child.stdin.write(JSON.stringify(input) + "\n", (err) => {
      if (err) stopArtWorker();
    });
  }).finally(() => {
    if (artWorker) scheduleIdleStop();
  });
}

// Use a short-lived process per stage so text and diffusion weights never
// have to coexist on an 8 GB Mac. Only fixed executables receive user data.
export async function localGeneration(input: z.infer<typeof requestSchema>) {
  if (running) throw Error("Busy");
  running = true;
  const text = "idea" in input;
  try {
    if (text) {
      stopArtWorker();
      const output = await new Promise<string>((resolve, reject) => {
        const child = execFile(
          process.execPath,
          ["--import", "tsx", "scripts/local-story.mjs"],
          {
            encoding: "utf8",
            timeout: 480000,
            maxBuffer: 4 * 1024 * 1024,
            env: workerEnv(),
          },
          (err, stdout) => {
            if (err) return reject(Error("Local model failed"));
            const result = stdout
              .split("\n")
              .find((line) => line.startsWith("RESULT "));
            if (!result) return reject(Error("Conflict"));
            resolve(result.slice(7));
          },
        );
        child.stdin?.on("error", reject);
        child.stdin?.end(JSON.stringify(input));
      });
      return { world: story.parse(JSON.parse(output)) };
    }

    const output = await runArt(input);
    if (!output.startsWith("data:image/webp;base64,UklGR"))
      throw Error("Invalid image");
    return { image: output };
  } finally {
    running = false;
  }
}
