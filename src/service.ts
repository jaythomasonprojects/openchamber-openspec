import { createOpenSpecService } from "./service/http.js";
import { createServiceHost, type JsonValue } from "@openchamber/sdk";

export { createOpenSpecService } from "./service/http.js";
export { runOpenSpec, resolveOpenSpecLaunch, resolveWindowsCommand } from "./service/cli.js";

export function createHostedService(env: NodeJS.ProcessEnv = process.env) {
  const token = env.OPENCHAMBER_SERVICE_TOKEN;
  if (!token) throw new Error("OpenChamber service token is required.");
  const host = createServiceHost({ env });
  return createOpenSpecService(token, undefined, {
    notify: async (topic, data) => {
      await host.emit(topic, data as JsonValue);
    },
  });
}

const port = Number(process.env.OPENCHAMBER_SERVICE_PORT);
const token = process.env.OPENCHAMBER_SERVICE_TOKEN;
if (token && Number.isSafeInteger(port) && port > 0)
  createHostedService().listen(port, "127.0.0.1");
