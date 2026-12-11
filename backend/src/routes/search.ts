import type { FastifyInstance } from "fastify";
import { searchOpenverse } from "../providers/openverse.js";
import { searchPixabay } from "../providers/pixabay.js";
import { searchPexels } from "../providers/pexels.js";
import type { MediaKind, SearchOptions, SearchResult } from "../types.js";

export async function registerSearchRoutes(app: FastifyInstance): Promise<void> {
  app.get<{Querystring: {q?: string; type?: string; page?: string; per_page?: string; safe_search?: string; providers?: string}}>("/api/search", async (request, reply) => {
    const query = (request.query.q ?? "").trim();
    if (!query) return reply.code(400).send({ error: "Parameter q is required" });
    if (query.length > 160) return reply.code(400).send({ error: "Query must be 160 characters or fewer" });
    const kind: MediaKind = request.query.type === "videos" ? "videos" : "images";
    const options: SearchOptions = { query, kind, page: Math.max(1, Math.min(100, Number(request.query.page) || 1)), perPage: Math.max(1, Math.min(40, Number(request.query.per_page) || 20)), safeSearch: request.query.safe_search !== "false", providers: request.query.providers?.split(",").filter(Boolean) };
    const enabled = options.providers?.length ? options.providers : (kind === "images" ? ["openverse", "pixabay", "pexels"] : ["pixabay", "pexels"]);
    const tasks: Array<Promise<{name:string; items:any[]; total:number}>> = [];
    if (enabled.includes("openverse") && kind === "images") tasks.push(searchOpenverse(options).then(r => ({name:"Openverse",...r})));
    if (enabled.includes("pixabay")) tasks.push(searchPixabay(options, process.env.PIXABAY_API_KEY ?? "").then(r => ({name:"Pixabay",...r})));
    if (enabled.includes("pexels")) tasks.push(searchPexels(options, process.env.PEXELS_API_KEY ?? "").then(r => ({name:"Pexels",...r})));
    const settled = await Promise.allSettled(tasks);
    const items = settled.flatMap(result => result.status === "fulfilled" ? result.value.items : []);
    const providers = settled.flatMap(result => result.status === "fulfilled" ? [result.value.name] : []);
    const warnings = settled.flatMap(result => result.status === "rejected" ? [result.reason instanceof Error ? result.reason.message : "Provider failed"] : []);
    const unique = [...new Map(items.map(item => [item.url, item])).values()];
    const result: SearchResult = { items: unique, page: options.page, perPage: options.perPage, total: unique.length, providers, warnings };
    return result;
  });
  app.get("/api/providers", async () => ({ providers: [ { id:"openverse", kinds:["images"], requiresKey:false }, { id:"pixabay", kinds:["images","videos"], requiresKey:true }, { id:"pexels", kinds:["images","videos"], requiresKey:true } ] }));
}
