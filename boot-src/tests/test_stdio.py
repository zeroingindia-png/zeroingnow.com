"""End-to-end: start the connector over stdio like Claude Desktop does, list tools, call two."""
import asyncio, sys, json, os
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

async def main():
    here = os.path.dirname(os.path.abspath(__file__))
    params = StdioServerParameters(command=sys.executable, args=[os.path.join(here, "..", "connector", "boot_server.py")],
                                   env={**os.environ, "BOOT_HOME": "/tmp/boothome-e2e"})
    async with stdio_client(params) as (r, w):
        async with ClientSession(r, w) as s:
            await s.initialize()
            tools = [t.name for t in (await s.list_tools()).tools]
            print("tools:", tools)
            res = await s.call_tool("research_links", {"topic": "handloom saree"})
            print("research_links ok:", "data.gov.in" in json.dumps([c.model_dump() for c in res.content]))
            res = await s.call_tool("claim_scan", {"text": "Clinically proven. Hurry, ends tonight!"})
            print("claim_scan:", res.content[0].text[:160])
            res = await s.call_tool("read_page", {"url": "http://192.168.1.1/"})
            print("blocked private:", "blocked" in res.content[0].text.lower(), getattr(res, "is_error", getattr(res, "isError", None)))
asyncio.run(main())
