export default function HomePage() {
  return (
    <main style={{ padding: 24, fontFamily: "ui-sans-serif, system-ui, sans-serif", lineHeight: 1.6 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700 }}>MCP HTTP Server</h1>
      <p>
        This deployment exposes a Model Context Protocol (MCP) HTTP endpoint at <code>/api/mcp</code>.
      </p>
      <h2 style={{ fontSize: 20, marginTop: 24 }}>Available Tools</h2>
      <ul>
        <li><strong>echo</strong>: Echo back provided text.</li>
        <li><strong>get_time</strong>: Return current ISO timestamp.</li>
        <li><strong>fetch_url</strong>: Fetch text content from a URL.</li>
      </ul>
      <h2 style={{ fontSize: 20, marginTop: 24 }}>Protocol</h2>
      <p>
        The endpoint implements minimal JSON-RPC 2.0 methods compatible with MCP: <code>tools/list</code> and <code>tools/call</code>.
      </p>
      <p>
        Send a POST to <code>/api/mcp</code> with a JSON-RPC 2.0 request.
      </p>
    </main>
  );
}
