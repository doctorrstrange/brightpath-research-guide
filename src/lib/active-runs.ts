// Reports whose pipeline this browser tab is driving. Only ever changed in the
// browser, from event handlers and effects.
export const ownedRuns = new Set<string>();
