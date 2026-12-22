import type { Source } from "./research";

export class SearchNotConnectedError extends Error {
  constructor() {
    super("Web search is not connected");
    this.name = "SearchNotConnectedError";
  }
}

// The Search Agent's provider call. No web search service is connected to the
// project yet, so this refuses instead of inventing sources.
export async function searchWeb(_topic: string): Promise<Source[]> {
  throw new SearchNotConnectedError();
}
