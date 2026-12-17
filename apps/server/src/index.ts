import { Hono } from "hono";
import { REGIONAL_PRICING_CATALOG } from "@codearena/billing";
import { GRIDPULSE_CONFIG } from "@codearena/game-core";

export const app = new Hono();

app.get("/health", (c) =>
  c.json({
    ok: true,
    service: "codearena-server",
    flagshipGame: GRIDPULSE_CONFIG.slug,
  }),
);

app.get("/api/billing/catalog", (c) =>
  c.json({
    regions: REGIONAL_PRICING_CATALOG,
  }),
);
