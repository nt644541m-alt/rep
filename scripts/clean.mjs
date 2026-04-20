import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const cacheOnly = process.argv.includes("--cache-only");

const removableTargets = [
  "dist",
  path.join("node_modules", ".vite"),
  path.join("data", "backups"),
];

const removed = [];

for (const relativePath of removableTargets) {
  const fullPath = path.resolve(root, relativePath);
  if (!fs.existsSync(fullPath)) continue;
  fs.rmSync(fullPath, { recursive: true, force: true });
  removed.push(relativePath);
}

const dataDir = path.resolve(root, "data");
if (fs.existsSync(dataDir)) {
  for (const fileName of fs.readdirSync(dataDir)) {
    if (!fileName.endsWith(".bak")) continue;
    const fullPath = path.join(dataDir, fileName);
    fs.rmSync(fullPath, { force: true });
    removed.push(path.join("data", fileName));
  }
}

if (!cacheOnly) {
  const distDir = path.resolve(root, "dist");
  if (fs.existsSync(distDir) && !removed.includes("dist")) {
    fs.rmSync(distDir, { recursive: true, force: true });
    removed.push("dist");
  }
}

if (removed.length === 0) {
  console.log("Nothing to clean.");
} else {
  console.log("Removed:");
  for (const item of removed) {
    console.log(`- ${item}`);
  }
}
