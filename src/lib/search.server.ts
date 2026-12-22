import type { Source } from "./research";

const FIRECRAWL = "https://connector-gateway.lovable.dev/firecrawl/v2";

export class SearchNotConnectedError extends Error {}
export class SearchCreditsError extends Error {}

function headers(): Record<string, string> {
  const gatewayKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["FIRECRAWL_API_KEY"];
  if (!gatewayKey || !connectionKey) throw new SearchNotConnectedError("Firecrawl is not linked");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${gatewayKey}`,
    "X-Connection-Api-Key": connectionKey,
  };
}

async function call(path: string, body: unknown, timeoutMs: number): Promise<unknown> {
  const response = await fetch(`${FIRECRAWL}${path}`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    const text = await response.text();
    console.error(`Firecrawl ${path} failed [${response.status}]: ${text}`);
    if (response.status === 402 || (response.status === 403 && text.includes("Credit limit"))) {
      throw new SearchCreditsError("Web search credits unavailable");
    }
    throw new Error(`Firecrawl ${path} failed [${response.status}]`);
  }
  return response.json();
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

// Search Agent: recent, relevant web results for the topic.
export async function searchWeb(topic: string, limit: number): Promise<Source[]> {
  const payload = asRecord(await call("/search", { query: topic, limit }, 30_000));
  const web = asRecord(payload["data"])["web"];
  if (!Array.isArray(web)) return [];
  return web
    .map((item) => {
      const result = asRecord(item);
      const url = asString(result["url"]);
      return {
        url,
        title: asString(result["title"]) || url,
        snippet: asString(result["description"]),
      };
    })
    .filter((source) => source.url.length > 0);
}

// Reader Agent: the main content of one page as text. Empty when it cannot be read.
export async function scrapePage(url: string): Promise<string> {
  try {
    const payload = asRecord(
      await call("/scrape", { url, formats: ["markdown"], onlyMainContent: true }, 40_000),
    );
    return asString(asRecord(payload["data"])["markdown"]);
  } catch (error) {
    if (error instanceof SearchCreditsError || error instanceof SearchNotConnectedError) {
      throw error;
    }
    return "";
  }
}
