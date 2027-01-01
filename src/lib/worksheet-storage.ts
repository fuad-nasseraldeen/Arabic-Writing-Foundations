export const worksheetBucket = "worksheet-files";

// A legacy worksheet references an unrelated personal upload. Match the
// upload, not the worksheet, so replacing its file restores it automatically.
export function isMislinkedUpload(reference: string | null) {
  return Boolean(reference?.includes("1962c902-1345-473e-b3c8-f18ecf879c8b"));
}

export function isWorksheetPath(path: string) {
  return /^worksheets\/(?:[a-z\d_-]+\/)*[a-z\d_-][a-z\d_.-]*\.(?:pdf|png|jpe?g|webp)$/i.test(path);
}

export function resolveWorksheetPath(reference: string, supabaseUrl: string) {
  if (isMislinkedUpload(reference)) return null;
  if (isWorksheetPath(reference)) return reference;
  try {
    const url = new URL(reference);
    const prefix = "/storage/v1/object/public/site-media/";
    if (url.origin !== new URL(supabaseUrl).origin || !url.pathname.startsWith(prefix)) return null;
    const path = decodeURIComponent(url.pathname.slice(prefix.length));
    return isWorksheetPath(path) ? path : null;
  } catch {
    return null;
  }
}
