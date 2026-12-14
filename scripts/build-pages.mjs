import { spawn } from "node:child_process";
import { access, rename } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const apiRoutes = path.join(root, "src/app/api");
const apiBackup = path.join(root, "scripts/.github-pages-api-backup");
const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

if (
  !apiBaseUrl ||
  !URL.canParse(apiBaseUrl) ||
  !apiBaseUrl.startsWith("https://")
) {
  throw new Error(
    "Set NEXT_PUBLIC_API_BASE_URL to the HTTPS URL of the deployed backend before building GitHub Pages.",
  );
}

await access(apiRoutes);
try {
  await access(apiBackup);
  throw new Error(`Unexpected API backup directory exists: ${apiBackup}`);
} catch (error) {
  if (error.code !== "ENOENT") {
    throw error;
  }
}

await rename(apiRoutes, apiBackup);
let buildError;

try {
  const nextBin = path.join(root, "node_modules/next/dist/bin/next");
  const result = await new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [nextBin, "build", "--webpack"],
      {
        cwd: root,
        stdio: "inherit",
        env: {
          ...process.env,
          GITHUB_PAGES: "true",
          NEXT_PUBLIC_BASE_PATH: "/buku-saku",
          NEXT_PUBLIC_REQUIRE_API_AUTH: "true",
        },
      },
    );

    child.once("error", reject);
    child.once("exit", (code, signal) => {
      if (signal) {
        reject(new Error(`Next.js build terminated by ${signal}.`));
      } else {
        resolve(code);
      }
    });
  });

  if (result !== 0) {
    buildError = new Error(`GitHub Pages build exited with code ${result}.`);
  }
} catch (error) {
  buildError = error;
} finally {
  await rename(apiBackup, apiRoutes);
}

if (buildError) {
  throw buildError;
}
