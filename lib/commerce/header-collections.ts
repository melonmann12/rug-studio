export type HeaderCollection = { handle: string; title: string };

/** Ignore a completed request after effect cleanup without aborting Next's dev fetch. */
export function startHeaderCollectionsRequest(
  onCollections: (collections: HeaderCollection[]) => void,
  onError: (error: unknown) => void,
  fetcher: typeof fetch = fetch,
): () => void {
  let active = true;

  void (async () => {
    try {
      const response = await fetcher("/api/collections");
      if (!response.ok) throw new Error(`Collections request failed (${response.status}).`);
      const data = await response.json() as { collections?: HeaderCollection[] };
      if (!Array.isArray(data.collections)) throw new Error("Collections response is invalid.");
      if (active) onCollections(data.collections);
    } catch (error) {
      if (active) onError(error);
    }
  })();

  return () => { active = false; };
}
