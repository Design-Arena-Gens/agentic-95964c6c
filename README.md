# MCP HTTP Server on Vercel

- Endpoint: `/api/mcp`
- Methods: `tools/list`, `tools/call`
- Tools: `echo`, `get_time`, `fetch_url`

Example request:

```bash
curl -s https://agentic-95964c6c.vercel.app/api/mcp \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | jq
```
