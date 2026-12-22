// Packs main.js, preload.js, the updater, package.json and app/ into dist/app.asar.
const fs = require("fs"), os = require("os"), path = require("path");
(async () => {
  const { createPackage } = await import("@electron/asar");
  const root = path.join(__dirname, ".."), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hub-"));
  for (const f of ["main.js", "preload.js", "updater.js", "apply-update.js", "package.json", "app"]) fs.cpSync(path.join(root, f), path.join(tmp, f), { recursive: true });
  fs.mkdirSync(path.join(root, "dist"), { recursive: true });
  await createPackage(tmp, path.join(root, "dist", "app.asar"));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log("Wrote dist/app.asar");
})();
