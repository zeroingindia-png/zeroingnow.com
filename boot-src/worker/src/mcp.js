// Model Context Protocol endpoint (Streamable HTTP, stateless JSON): lets Claude, ChatGPT and other AI apps use Boot as a tool.
export const MCP_TOOLS = [
  { name: "check_product", description: "Read any product page and check it against the Zeroing standard (origin, honesty, craft, design, culture, sustainability, price), with the label checklist, price details and quoted evidence.",
    inputSchema: { type: "object", properties: { url: { type: "string", description: "Product page link" } }, required: ["url"] }, path: "/api/product" },
  { name: "check_site", description: "Audit a brand's page for search and trust basics and scan its claims against Indian advertising rules.",
    inputSchema: { type: "object", properties: { url: { type: "string" } }, required: ["url"] }, path: "/api/check" },
  { name: "ask_boot", description: "Ask Boot a question for a small Indian brand or a shopper. Boot picks the right skill (core team, design audit, standard check, fact desk, honest marketing, market research, SEO keywords) and answers, optionally reading a page.",
    inputSchema: { type: "object", properties: { task: { type: "string" }, url: { type: "string" }, skill: { type: "string" } }, required: ["task"] }, path: "/api/ask" },
  { name: "keyword_ideas", description: "Search words Indian shoppers use for a category.",
    inputSchema: { type: "object", properties: { seed: { type: "string" } }, required: ["seed"] }, path: "/api/keywords" },
];

export async function handleMcp(request, callApi) {
  const msg = await request.json().catch(() => null);
  const reply = (id, result) => ({ jsonrpc: "2.0", id, result });
  const fail = (id, code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });
  const one = async (m) => {
    if (!m || m.jsonrpc !== "2.0") return fail(null, -32600, "Invalid request");
    const { id, method, params = {} } = m;
    if (id === undefined) return null; // a notification: no reply
    switch (method) {
      case "initialize":
        return reply(id, { protocolVersion: params.protocolVersion || "2025-06-18", capabilities: { tools: {} },
          serverInfo: { name: "boot-by-zeroing", version: "0.2" },
          instructions: "Boot checks Indian products and brand pages against the Zeroing standard. Quote its evidence; never call a brand fake." });
      case "ping": return reply(id, {});
      case "tools/list": return reply(id, { tools: MCP_TOOLS.map(({ path: _p, ...t }) => t) });
      case "tools/call": {
        const t = MCP_TOOLS.find((x) => x.name === params.name);
        if (!t) return fail(id, -32602, "Unknown tool");
        const data = await callApi(t.path, params.arguments || {});
        return reply(id, { content: [{ type: "text", text: JSON.stringify(data) }], isError: Boolean(data && data.error) });
      }
      default: return fail(id, -32601, "Method not found");
    }
  };
  const out = Array.isArray(msg) ? (await Promise.all(msg.map(one))).filter(Boolean) : await one(msg);
  return out;
}

export function openapi(origin) {
  const op = (summary, props, req) => ({ post: { summary, operationId: summary.toLowerCase().replace(/[^a-z]+/g, "_").replace(/^_|_$/g, ""),
    requestBody: { required: true, content: { "application/json": { schema: { type: "object", properties: props, required: req } } } },
    responses: { 200: { description: "Result", content: { "application/json": { schema: { type: "object" } } } } } } });
  return { openapi: "3.1.0", info: { title: "Boot by Zeroing", version: "0.2", description: "Check Indian products and brand pages against the Zeroing standard. Free, open source." },
    servers: [{ url: origin }],
    paths: {
      "/api/product": op("Check product", { url: { type: "string" } }, ["url"]),
      "/api/check": op("Check site", { url: { type: "string" } }, ["url"]),
      "/api/ask": op("Ask Boot", { task: { type: "string" }, url: { type: "string" }, skill: { type: "string" } }, ["task"]),
      "/api/keywords": op("Keyword ideas", { seed: { type: "string" } }, ["seed"]),
    } };
}
