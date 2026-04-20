import express from "express";
import cors from "cors";
import { createApiRouter } from "./routes.js";
import { loadData } from "./dataStore.js";

const app = express();
const PORT = Number(process.env.PORT || 3001);

const boot = loadData();
console.log(
  `[verkeersborden-api] ${boot.count} signs, ${boot.situations.length} situations`
);
console.log(`[verkeersborden-api] data root: ${boot.paths.root}`);
console.log(`[verkeersborden-api] situations: ${boot.paths.situations}`);

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || true,
  })
);
app.use(express.json({ limit: "512kb" }));

app.use("/api", createApiRouter());

app.get("/", (req, res) => {
  res.type("text/plain").send("Verkeersborden plugin API — use GET /api/health");
});

const server = app.listen(PORT, () => {
  console.log(`Verkeersborden plugin API http://localhost:${PORT}/api/health`);
});

server.on("error", (err) => {
  if (err && err.code === "EADDRINUSE") {
    console.error(
      `[verkeersborden-api] Poort ${PORT} is al in gebruik. ` +
        `Een oude API draait nog: stop die (Taakbeheer) of voer in de map plugin uit: npm run free-port`
    );
    process.exit(1);
  }
  throw err;
});
