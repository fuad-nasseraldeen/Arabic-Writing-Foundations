// Preserve the user's ordering even when responses arrive out of order.
export async function collectFiles<T, R>(items: T[], read: (item: T) => Promise<R>, onDone: (count: number) => void, signal?: AbortSignal) {
  const results = new Array<R>(items.length);
  let next = 0;
  let count = 0;
  async function worker() {
    while (next < items.length) {
      signal?.throwIfAborted();
      const index = next++;
      results[index] = await read(items[index]);
      onDone(++count);
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, items.length) }, worker));
  return results;
}
