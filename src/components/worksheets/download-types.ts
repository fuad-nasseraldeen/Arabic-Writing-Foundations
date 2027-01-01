export const downloadTypes: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export function downloadName(title: string, type: string) {
  const extension = type === "application/zip" ? "zip"
    : Object.keys(downloadTypes).find(key => downloadTypes[key] === type) ?? "webp";
  return title.replace(/\.(pdf|docx|pptx|jpe?g|png|webp|zip)$/i, "").replace(/[\\/:*?"<>|]/g, "-").slice(0, 120) + "." + extension;
}
