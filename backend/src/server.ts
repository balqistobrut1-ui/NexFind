import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { registerSearchRoutes } from "./routes/search.js";

const app = Fastify({ logger: true, bodyLimit: 1024 * 1024 });
await app.register(helmet, { contentSecurityPolicy: false });
await app.register(cors, { origin: process.env.CORS_ORIGIN ?? "*" });
await app.register(rateLimit, { max: 90, timeWindow: "1 minute" });
app.get("/health", async () => ({ ok: true, service: "nexfind-api", version: "0.1.0" }));
await registerSearchRoutes(app);
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "0.0.0.0";
try { await app.listen({ port, host }); } catch (error) { app.log.error(error); process.exit(1); }
