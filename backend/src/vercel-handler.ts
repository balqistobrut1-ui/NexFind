import type { IncomingMessage, ServerResponse } from "node:http";
import { app } from "./app.js";

let ready: Promise<void> | undefined;

export async function handleVercelRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  ready ??= app.ready();
  await ready;
  app.server.emit("request", req, res);
}
