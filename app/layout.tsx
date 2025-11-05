import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MCP Server on Vercel",
  description: "HTTP MCP server with basic tools"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
