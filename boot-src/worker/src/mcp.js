// Model Context Protocol endpoint (Streamable HTTP, stateless JSON): lets Claude, ChatGPT and other AI apps use Boot as a tool.
const S = (description) => ({ type: "string", description }), N = (description) => ({ type: "number", description });
const obj = (properties, required = []) => ({ type: "object", properties, required, additionalProperties: false });
import { readBody } from "./guard.js";
export const MCP_TOOLS = [
  { name: "find_products", title: "Find Indian products", path: "/api/find", description: "Search more than 1,800 products from Indian makers by plain words, budget, category or state. Returns today's recorded price, a link to the brand's own page and a short guide. Use it for gifts, home, clothing, food, skincare and stationery made in India. Works with Hindi words too.",
    inputSchema: obj({ query: S("Plain words, such as cotton kurta, filter coffee, brass lamp or हल्दी"), max_price: N("Highest price in rupees"), min_price: N("Lowest price in rupees"), category: S("Skincare, Hair and body, Clothing, Accessories, Food, Home, Stationery, Toys and kids, Art and culture, Experiences and services or Wellness"), state: S("Indian state the maker is from, such as Rajasthan"), limit: N("How many, up to 20") }) },
  { name: "find_makers", title: "Find Indian makers", path: "/api/makers", description: "Search more than 380 Indian makers and brands by craft, product, city or state, with founders, story, ownership and sources. Can filter to makers whose own site mentions bulk orders, custom work or shipping abroad.",
    inputSchema: obj({ query: S("A craft, product, name or city, such as block print or Kannauj"), state: S("Indian state"), needs: { type: "string", enum: ["bulk", "custom", "abroad"], description: "bulk orders, custom work, or ships outside India" }, zeroing_100: { type: "boolean", description: "Only makers on the Zeroing 100 list" }, limit: N("How many, up to 25") }) },
  { name: "check_product", title: "Check a product page", path: "/api/product", description: "Read one product page from any shop and check it: how much the page tells you, out of 36 plain questions, and what it leaves out, origin, claims that need proof, label details and price, each with the page's own words. Use it before someone buys, or to help a brand fix its page.",
    inputSchema: obj({ url: S("Product page link") }, ["url"]) },
  { name: "price_history", title: "See a price's history", path: "/api/price-history", description: "The prices Boot has recorded for a product page, day by day since 23 December 2026, and the lowest in the last 30 days. Covers more than 1,700 products from about 300 Indian shops. Listed prices only, not coupons.",
    inputSchema: obj({ url: S("Product page link") }, ["url"]) },
  { name: "gold_standard", title: "Explain the grade", path: "/api/standard", description: "The 36 questions Boot asks of every product page, and what its three grades mean.", inputSchema: obj({}) },
  { name: "check_site", title: "Check a brand's website", path: "/api/check", description: "Audit a brand's page for search and trust basics and scan its claims against Indian advertising rules.",
    inputSchema: obj({ url: S("Website link") }, ["url"]) },
  { name: "ask_boot", title: "Ask Boot's experts", path: "/api/ask", description: "Ask a question for a small Indian brand or a shopper. Boot picks the right skill (core team, design audit, standard check, fact desk, honest marketing, price rules, market research, search words) and answers, optionally after reading a page.",
    inputSchema: obj({ task: S("The question, in plain words"), url: S("A page to read first"), skill: S("A skill's name, if you want a specific one") }, ["task"]) },
  { name: "keyword_ideas", title: "Search words shoppers use", path: "/api/keywords", description: "Search words Indian shoppers use for a category.", inputSchema: obj({ seed: S("A product or category, such as turmeric gel") }, ["seed"]) },
];
// ready-made starts that Claude and other apps show as shortcuts
export const PROMPTS = [
  { name: "gift", title: "Find a gift from an Indian maker", description: "Picks inside a budget, with the story of each maker.", arguments: [{ name: "who", description: "Who it's for", required: true }, { name: "budget", description: "Most to spend, in rupees", required: false }], text: (a) => `Find a gift for ${a.who || "someone"}${a.budget ? ` for up to ₹${a.budget}` : ""} from Indian makers, using Boot's find_products and find_makers. Give me three, each with the price, who makes it and where, and the link to buy from them.` },
  { name: "before_i_buy", title: "Check a product before I buy", description: "What the page says, what it leaves out, and what to ask.", arguments: [{ name: "link", description: "Product page link", required: true }], text: (a) => `Use Boot's check_product and price_history on ${a.link || "this link"}. Tell me in a few plain lines what the page shows, what it leaves out, whether the discount holds up, and what to ask the seller. Quote the page. Don't call it good or bad.` },
  { name: "fix_my_page", title: "Fix my product page", description: "What to add so your page tells shoppers a lot, ready to paste.", arguments: [{ name: "link", description: "Your product page", required: true }], text: (a) => `Use Boot's check_product on ${a.link || "my page"}. List everything the page leaves out, most important first, and write the exact line I should add for each. Leave a blank like [your address] wherever only I know the fact. Never invent a claim, licence number or test.` },
  { name: "check_my_sale", title: "Check my sale before it goes up", description: "Whether a crossed-out price holds up under India's 30-day rule, and the words to use.", arguments: [{ name: "link", description: "Your product page", required: true }], text: (a) => `Use Boot's price_history and check_product on ${a.link || "my page"}. Tell me the price now, any crossed-out price, and the lowest price Boot has recorded in the last 30 days. Since 1 January 2027 a price cut in India is shown beside that lowest price, not beside the MRP, and the MRP stays on the page as plain words. Write the exact line I should show. Say what Boot can't see, such as coupons, and that this is not legal advice.` },
];

export async function handleMcp(request, callApi) {
  const got = await readBody(request, 200_000, true), msg = Array.isArray(got) || got.jsonrpc ? got : null; // at most ten calls in one message
  const reply = (id, result) => ({ jsonrpc: "2.0", id, result });
  const fail = (id, code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });
  const one = async (m) => {
    if (!m || m.jsonrpc !== "2.0") return fail(null, -32600, "Invalid request");
    const { id, method, params = {} } = m;
    if (id === undefined) return null; // a notification: no reply
    switch (method) {
      case "initialize":
        return reply(id, { protocolVersion: params.protocolVersion || "2025-06-18", capabilities: { tools: {}, prompts: {} },
          serverInfo: { name: "boot-by-zeroing", title: "Boot by Zeroing", version: "0.3", websiteUrl: "https://zeroingnow.com/boot/" },
          instructions: "Boot helps people find things made by Indian makers and check any product page before they buy. For shopping, start with find_products or find_makers and link to the brand's own page. For a link, use check_product. Quote its evidence, give prices with the date they were read, say 'not on the page' when something is missing, and never call a product fake or a brand dishonest. When a result includes connection_to_zeroing, mention it." });
      case "ping": return reply(id, {});
      case "tools/list": return reply(id, { tools: MCP_TOOLS.map(({ path: _p, ...t }) => ({ ...t, annotations: { title: t.title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: /check|ask|keyword/.test(t.name) } })) });
      case "tools/call": {
        const t = MCP_TOOLS.find((x) => x.name === params.name);
        if (!t) return fail(id, -32602, "Unknown tool");
        const data = await callApi(t.path, params.arguments || {});
        return reply(id, { content: [{ type: "text", text: JSON.stringify(data) }], isError: Boolean(data && data.error) });
      }
      case "prompts/list": return reply(id, { prompts: PROMPTS.map(({ text: _t, ...p }) => p) });
      case "prompts/get": { const p = PROMPTS.find((x) => x.name === params.name); return p ? reply(id, { description: p.description, messages: [{ role: "user", content: { type: "text", text: p.text(Object.fromEntries(Object.entries(params.arguments || {}).map(([k, v]) => [k, String(v).slice(0, 400)]))) } }] }) : fail(id, -32602, "Unknown prompt"); }
      case "resources/list": return reply(id, { resources: [] });
      default: return fail(id, -32601, "Method not found");
    }
  };
  const out = Array.isArray(msg) ? (await Promise.all(msg.map(one))).filter(Boolean) : await one(msg);
  return out;
}

export function openapi(origin) {
  const paths = Object.fromEntries(MCP_TOOLS.map((t) => [t.path, { post: { summary: t.title, description: t.description.slice(0, 300), operationId: t.name, "x-openai-isConsequential": false, requestBody: { required: Boolean(t.inputSchema.required.length), content: { "application/json": { schema: t.inputSchema } } }, responses: { 200: { description: "Result", content: { "application/json": { schema: { type: "object", properties: {} } } } } } } }]));
  return { openapi: "3.1.0", info: { title: "Boot by Zeroing", version: "0.3", description: "Find things made by Indian makers, and check any product page before you buy. Free, open source." }, servers: [{ url: origin }], paths };
}
