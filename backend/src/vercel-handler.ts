import type { IncomingMessage, ServerResponse } from "node:http";
import { app } from "./app.js";

export async function handleVercelRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await app.ready();
  app.server.emit("request", req, res);
}
