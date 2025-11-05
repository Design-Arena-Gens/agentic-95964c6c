import { NextRequest, NextResponse } from "next/server";

// JSON-RPC 2.0 types
interface JsonRpcRequest {
  jsonrpc: "2.0";
  id: number | string | null;
  method: string;
  params?: any;
}

interface JsonRpcSuccess {
  jsonrpc: "2.0";
  id: number | string | null;
  result: any;
}

interface JsonRpcError {
  jsonrpc: "2.0";
  id: number | string | null;
  error: { code: number; message: string; data?: any };
}

function createCorsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400"
  } as Record<string, string>;
}

const tools = [
  {
    name: "echo",
    description: "Echo back provided text.",
    inputSchema: {
      type: "object",
      properties: { text: { type: "string", description: "Text to echo" } },
      required: ["text"]
    }
  },
  {
    name: "get_time",
    description: "Return current ISO timestamp.",
    inputSchema: {
      type: "object",
      properties: {}
    }
  },
  {
    name: "fetch_url",
    description: "Fetch text content from a URL.",
    inputSchema: {
      type: "object",
      properties: { url: { type: "string", description: "HTTP(S) URL" } },
      required: ["url"]
    }
  }
];

async function handleToolsCall(name: string, args: Record<string, any>) {
  switch (name) {
    case "echo": {
      const text = String(args?.text ?? "");
      return { content: [{ type: "text", text }], isError: false };
    }
    case "get_time": {
      const now = new Date().toISOString();
      return { content: [{ type: "text", text: now }], isError: false };
    }
    case "fetch_url": {
      const url = String(args?.url ?? "");
      if (!/^https?:\/\//i.test(url)) {
        return { content: [{ type: "text", text: "Invalid URL. Must start with http(s)://" }], isError: true };
      }
      try {
        const response = await fetch(url, { headers: { "User-Agent": "mcp-vercel/1.0" } });
        const text = await response.text();
        const snippet = text.length > 4000 ? text.slice(0, 4000) + "\n...[truncated]" : text;
        return { content: [{ type: "text", text: snippet }], isError: false };
      } catch (error: any) {
        return { content: [{ type: "text", text: `Fetch failed: ${error?.message ?? "unknown error"}` }], isError: true };
      }
    }
    default:
      return { content: [{ type: "text", text: `Unknown tool: ${name}` }], isError: true };
  }
}

function jsonRpcError(id: JsonRpcRequest["id"], code: number, message: string, data?: any): JsonRpcError {
  return { jsonrpc: "2.0", id, error: { code, message, data } };
}

function jsonRpcSuccess(id: JsonRpcRequest["id"], result: any): JsonRpcSuccess {
  return { jsonrpc: "2.0", id, result };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: createCorsHeaders() });
}

export async function POST(req: NextRequest) {
  const cors = createCorsHeaders();
  let payload: JsonRpcRequest | JsonRpcRequest[] | null = null;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(jsonRpcError(null, -32700, "Parse error"), { status: 400, headers: cors });
  }

  const processOne = async (r: JsonRpcRequest): Promise<JsonRpcSuccess | JsonRpcError> => {
    if (r?.jsonrpc !== "2.0" || typeof r?.method !== "string") {
      return jsonRpcError(r?.id ?? null, -32600, "Invalid Request");
    }

    try {
      switch (r.method) {
        case "tools/list": {
          return jsonRpcSuccess(r.id, { tools });
        }
        case "tools/call": {
          const name = r?.params?.name as string;
          const args = (r?.params?.arguments as Record<string, any>) || {};
          if (!name) {
            return jsonRpcError(r.id, -32602, "Missing tool name");
          }
          const result = await handleToolsCall(name, args);
          return jsonRpcSuccess(r.id, result);
        }
        default:
          return jsonRpcError(r.id, -32601, `Method not found: ${r.method}`);
      }
    } catch (err: any) {
      return jsonRpcError(r.id, -32000, "Server error", { message: err?.message });
    }
  };

  if (Array.isArray(payload)) {
    const results = await Promise.all(payload.map(processOne));
    return NextResponse.json(results, { headers: cors });
  }

  const result = await processOne(payload as JsonRpcRequest);
  return NextResponse.json(result, { headers: cors });
}
