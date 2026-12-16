// What npm run dev's helper hands an agent for Paper Mirror's MCP server:
// bridge/cli.mjs, which has an mcp mode. dev.mjs has none, and run as one
// it would start a second dev server.
import { fileURLToPath } from 'node:url';

export const DEV_MCP_SCRIPT = fileURLToPath(new URL('../bridge/cli.mjs', import.meta.url));
export const devBridgeOptions = (options) => ({ ...options, mcpScript: DEV_MCP_SCRIPT });
