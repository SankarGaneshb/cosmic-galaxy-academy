import { Buffer } from "node:buffer";
import { timingSafeEqual } from "node:crypto";
import type { IncomingMessage } from "node:http";
import process from "node:process";

export interface McpAuthOptions {
  authToken?: string | undefined;
  allowUnauthenticatedLocal?: boolean | undefined;
}

export interface McpAuthResult {
  authorized: boolean;
  status?: 401 | 503;
  error?: string;
}

const LOOPBACK_ADDRESSES = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

export function isLoopbackAddress(remoteAddress: string | undefined): boolean {
  if (!remoteAddress) return false;
  return LOOPBACK_ADDRESSES.has(remoteAddress.trim());
}

function safeTokenMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * Enforces Bearer-token authentication for remote HTTP MCP requests (#29).
 * Fails closed unless an explicit local-only opt-in is enabled on loopback.
 */
export function authorizeMcpHttpRequest(
  req: IncomingMessage,
  options: McpAuthOptions = {}
): McpAuthResult {
  const expectedToken = (options.authToken ?? process.env.ACADEMY_MCP_AUTH_TOKEN ?? "").trim();
  const allowLocal =
    options.allowUnauthenticatedLocal ??
    process.env.ACADEMY_MCP_ALLOW_UNAUTHENTICATED_LOCAL === "true";

  if (!expectedToken) {
    if (allowLocal && isLoopbackAddress(req.socket?.remoteAddress)) {
      return { authorized: true };
    }
    return {
      authorized: false,
      status: 503,
      error: "Remote MCP authentication is not configured (ACADEMY_MCP_AUTH_TOKEN missing)."
    };
  }

  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return {
      authorized: false,
      status: 401,
      error: "Missing Bearer authorization token."
    };
  }

  const providedToken = header.slice("Bearer ".length).trim();
  if (!providedToken || !safeTokenMatch(providedToken, expectedToken)) {
    return {
      authorized: false,
      status: 401,
      error: "Invalid Bearer authorization token."
    };
  }

  return { authorized: true };
}
