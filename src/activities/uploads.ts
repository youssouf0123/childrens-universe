import { IMAGE_TYPES, MAX_VIDEO_SECONDS, validateFile } from "./model";

function canvasBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(
              new Error(
                "This image could not be processed. Try another photo.",
              ),
            ),
      "image/webp",
      0.85,
    ),
  );
}

export async function prepareMedia(
  file: File,
): Promise<{
  kind: "image" | "video";
  media: Blob;
  poster?: Blob;
  extension: string;
}> {
  validateFile(file);
  if (IMAGE_TYPES.includes(file.type)) {
    const bitmap = await createImageBitmap(file);
    try {
      const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas
        .getContext("2d")!
        .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      // Re-encoding also removes location and camera metadata from photos.
      return {
        kind: "image",
        media: await canvasBlob(canvas),
        extension: "webp",
      };
    } finally {
      bitmap.close();
    }
  }
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.preload = "metadata";
  video.muted = true;
  video.playsInline = true;
  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(
        () =>
          reject(
            new Error("This video could not be read. Try exporting it as MP4."),
          ),
        15000,
      );
      video.onloadedmetadata = () => {
        clearTimeout(timeout);
        resolve();
      };
      video.onerror = () => {
        clearTimeout(timeout);
        reject(
          new Error("This video could not be read. Try exporting it as MP4."),
        );
      };
      video.src = url;
    });
    if (!Number.isFinite(video.duration) || video.duration > MAX_VIDEO_SECONDS)
      throw new Error("Choose a short video of 90 seconds or less.");
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(
        () =>
          reject(
            new Error(
              "A video preview could not be created. Try a different MP4.",
            ),
          ),
        10000,
      );
      video.onseeked = () => {
        clearTimeout(timeout);
        resolve();
      };
      video.currentTime = Math.min(0.1, video.duration / 2);
    });
    const scale = Math.min(
      1,
      960 / Math.max(video.videoWidth, video.videoHeight),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    canvas
      .getContext("2d")!
      .drawImage(video, 0, 0, canvas.width, canvas.height);
    return {
      kind: "video",
      media: file,
      poster: await canvasBlob(canvas),
      extension: file.type === "video/mp4" ? "mp4" : "webm",
    };
  } finally {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
  }
}
