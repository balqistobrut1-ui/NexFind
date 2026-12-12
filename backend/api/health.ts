import type { IncomingMessage, ServerResponse } from "node:http";
import { handleVercelRequest } from "../src/vercel-handler.js";

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  req.url = "/health";
  await handleVercelRequest(req, res);
}
