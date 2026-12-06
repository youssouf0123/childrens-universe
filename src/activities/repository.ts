import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  deleteDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import {
  deleteObject,
  ref,
  uploadBytesResumable,
  type UploadTask,
} from "firebase/storage";
import { auth, db, storage } from "./firebase";
import {
  CATEGORIES,
  sortActivities,
  validateFile,
  type Activity,
  type ActivityDetails,
  type ActivityStatus,
} from "./model";
import { prepareMedia } from "./uploads";

const activities = collection(db, "activities");

function readActivity(
  id: string,
  data: Record<string, unknown>,
): Activity | null {
  if (
    typeof data.title !== "string" ||
    typeof data.caption !== "string" ||
    typeof data.alt !== "string" ||
    !["image", "video"].includes(String(data.kind)) ||
    !["draft", "published", "archived"].includes(String(data.status)) ||
    !CATEGORIES.includes(data.category as Activity["category"]) ||
    typeof data.mediaPath !== "string" ||
    !data.mediaPath.startsWith(`activity-media/${id}/`)
  )
    return null;
  return { id, ...data } as unknown as Activity;
}

export function watchActivities(
  admin: boolean,
  next: (items: Activity[]) => void,
  error: (error: Error) => void,
): Unsubscribe {
  const selection = admin
    ? query(activities, orderBy("updatedAt", "desc"), limit(100))
    : query(
        activities,
        where("status", "==", "published"),
        orderBy("featured", "desc"),
        orderBy("eventDate", "desc"),
        limit(30),
      );
  return onSnapshot(
    selection,
    (snapshot) =>
      next(
        sortActivities(
          snapshot.docs
            .map((item) => readActivity(item.id, item.data()))
            .filter((item): item is Activity => item !== null),
        ),
      ),
    error,
  );
}

function upload(
  path: string,
  file: Blob,
  onProgress: (percent: number) => void,
  setTask: (task: UploadTask | null) => void,
) {
  return new Promise<void>((resolve, reject) => {
    const task = uploadBytesResumable(ref(storage, path), file, {
      contentType: file.type,
      cacheControl: "private,max-age=0,no-store",
    });
    setTask(task);
    task.on(
      "state_changed",
      (state) =>
        onProgress(
          Math.round((state.bytesTransferred / state.totalBytes) * 100),
        ),
      reject,
      () => {
        setTask(null);
        resolve();
      },
    );
  });
}

async function removePaths(paths: string[]) {
  const failures: string[] = [];
  for (const path of paths.filter(Boolean)) {
    try {
      await deleteObject(ref(storage, path));
    } catch (error) {
      if ((error as { code?: string }).code !== "storage/object-not-found")
        failures.push(path);
    }
  }
  return failures;
}

export async function saveActivity(options: {
  existing?: Activity;
  details: ActivityDetails;
  file: File | null;
  captions: File | null;
  status: ActivityStatus;
  onProgress: (percent: number) => void;
  setTask: (task: UploadTask | null) => void;
}) {
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in again before saving.");
  const { existing, details, file, captions, status, onProgress, setTask } =
    options;
  const id = existing?.id || crypto.randomUUID();
  let mediaPath = existing?.mediaPath || "";
  let posterPath = existing?.posterPath || "";
  let captionsPath = existing?.captionsPath || "";
  let kind = existing?.kind || "image";
  const uploaded: string[] = [];
  if (!file && !existing)
    throw new Error("Add a photo or video to this activity.");
  if (file) validateFile(file);
  if (status === "published" && !details.permissionConfirmed)
    throw new Error(
      "Confirm that you have permission to share this media publicly.",
    );
  try {
    if (file) {
      const prepared = await prepareMedia(file);
      kind = prepared.kind;
      const folder = `activity-media/${id}/${crypto.randomUUID()}`;
      mediaPath = `${folder}.${prepared.extension}`;
      uploaded.push(mediaPath);
      await upload(mediaPath, prepared.media, onProgress, setTask);
      posterPath = "";
      captionsPath = "";
      if (prepared.poster) {
        posterPath = `${folder}-poster.webp`;
        uploaded.push(posterPath);
        await upload(posterPath, prepared.poster, onProgress, setTask);
      }
    }
    if (kind === "video" && captions) {
      if (
        !captions.name.toLowerCase().endsWith(".vtt") ||
        captions.size > 256 * 1024 ||
        !(await captions.text()).trimStart().startsWith("WEBVTT")
      )
        throw new Error(
          "Use a valid WebVTT (.vtt) captions file under 256 KB.",
        );
      captionsPath = `activity-media/${id}/${crypto.randomUUID()}.vtt`;
      uploaded.push(captionsPath);
      await upload(
        captionsPath,
        new Blob([await captions.arrayBuffer()], { type: "text/vtt" }),
        onProgress,
        setTask,
      );
    }
    if (kind === "image") {
      posterPath = "";
      captionsPath = "";
    }
    if (status === "published" && kind === "video") {
      if (details.transcript.trim().length < 10)
        throw new Error(
          "Add a short text description of what happens in the video.",
        );
      if (!details.silentVideo && !captionsPath)
        throw new Error(
          "Add a captions file for a video with speech or meaningful audio, or confirm that it is silent.",
        );
    }
    const target = doc(activities, id);
    const record = {
      ...details,
      title: details.title.trim(),
      caption: details.caption.trim(),
      alt: details.alt.trim(),
      transcript: kind === "video" ? details.transcript.trim() : "",
      status,
      kind,
      mediaPath,
      posterPath,
      captionsPath,
      revision: (existing?.revision || 0) + 1,
      updatedAt: serverTimestamp(),
    };
    await runTransaction(db, async (transaction) => {
      const current = await transaction.get(target);
      if (
        existing &&
        (!current.exists() || current.data().revision !== existing.revision)
      )
        throw new Error(
          "This activity changed in another window. Select it again to load the latest version before saving.",
        );
      if (!existing && current.exists())
        throw new Error(
          "This activity already exists. Reload the page before trying again.",
        );
      transaction.set(target, {
        ...record,
        createdBy: existing?.createdBy || user.uid,
        createdAt: current.exists()
          ? current.data().createdAt
          : serverTimestamp(),
      });
    });
    const retained = [mediaPath, posterPath, captionsPath];
    const leftovers = existing
      ? await removePaths(
          [
            existing.mediaPath,
            existing.posterPath,
            existing.captionsPath,
          ].filter((path) => !retained.includes(path)),
        )
      : [];
    return { id, cleanupWarning: leftovers.length > 0 };
  } catch (error) {
    await removePaths(uploaded);
    const code = (error as { code?: string }).code;
    if (code === "storage/canceled")
      throw new Error("Upload canceled. Your changes were not published.");
    if (
      code === "storage/unauthorized" ||
      code === "storage/bucket-not-found" ||
      code === "storage/unknown"
    )
      throw new Error(
        "Media storage is not available. The project owner needs to finish Firebase Storage setup, then try again.",
      );
    throw error;
  } finally {
    setTask(null);
  }
}

export async function archiveActivity(activity: Activity) {
  await updateDoc(doc(activities, activity.id), {
    status: "archived",
    updatedAt: serverTimestamp(),
    revision: activity.revision + 1,
  });
}

export async function deleteActivity(activity: Activity) {
  // Hide first. If cleanup fails, retain an archived record so deletion can be
  // retried without leaving a broken card on the public website.
  await archiveActivity(activity);
  const remaining = await removePaths([
    activity.mediaPath,
    activity.posterPath,
    activity.captionsPath,
  ]);
  if (remaining.length)
    throw new Error(
      "The activity is archived, but its media could not be removed. Try deleting it again when your connection is restored.",
    );
  await deleteDoc(doc(activities, activity.id));
}
