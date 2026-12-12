// The local search provider emits one lazily imported MiniSearch index per locale.
declare module "@localSearchIndex" {
  const sources: Record<string, () => Promise<{ default: string }>>;
  export default sources;
}
