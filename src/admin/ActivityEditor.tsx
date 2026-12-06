import { useEffect, useRef, useState, type FormEvent } from "react";
import { IonIcon } from "@ionic/react";
import {
  cloudUploadOutline,
  closeOutline,
  imagesOutline,
  playCircleOutline,
} from "ionicons/icons";
import type { UploadTask } from "firebase/storage";
import {
  CATEGORIES,
  validateFile,
  type Activity,
  type ActivityDetails,
  type ActivityStatus,
  type Category,
} from "../activities/model";
import { saveActivity } from "../activities/repository";
import PrivateMedia from "./PrivateMedia";

function localToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function ActivityEditor({
  existing,
  onSaved,
  onCancel,
  onDirtyChange,
  onBusyChange,
}: {
  existing?: Activity;
  onSaved: (notice: string) => void;
  onCancel: () => void;
  onDirtyChange: (value: boolean) => void;
  onBusyChange: (value: boolean) => void;
}) {
  const initial = useRef<ActivityDetails>({
    title: existing?.title || "",
    caption: existing?.caption || "",
    alt: existing?.alt || "",
    category: existing?.category || "Creative play",
    eventDate: existing?.eventDate || localToday(),
    transcript: existing?.transcript || "",
    silentVideo: existing?.silentVideo || false,
    permissionConfirmed: existing?.permissionConfirmed || false,
    featured: existing?.featured || false,
  });
  const [details, setDetails] = useState(initial.current);
  const [file, setFile] = useState<File | null>(null);
  const [captions, setCaptions] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const task = useRef<UploadTask | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const dirty =
    file !== null ||
    captions !== null ||
    JSON.stringify(details) !== JSON.stringify(initial.current);
  const isVideo = file
    ? file.type.startsWith("video/")
    : existing?.kind === "video";
  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);
  useEffect(() => {
    onBusyChange(busy);
  }, [busy, onBusyChange]);
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty || busy) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, busy]);
  const chooseFile = (chosen?: File) => {
    if (!chosen) return;
    try {
      validateFile(chosen);
      setFile(chosen);
      setCaptions(null);
      setDetails((value) => ({ ...value, permissionConfirmed: false }));
      setError("");
    } catch (problem) {
      setError((problem as Error).message);
    }
  };
  const set = <K extends keyof ActivityDetails>(
    key: K,
    value: ActivityDetails[K],
  ) => setDetails((current) => ({ ...current, [key]: value }));
  const save = async (status: ActivityStatus) => {
    if (!form.current?.reportValidity()) return;
    if (!file && !existing) {
      setError("Choose a photo or video before saving this activity.");
      return;
    }
    if (status === "published" && !details.permissionConfirmed) {
      setError(
        "Confirm permission to share this media publicly before publishing.",
      );
      return;
    }
    if (
      status === "published" &&
      isVideo &&
      details.transcript.trim().length < 10
    ) {
      setError("Describe what happens in the video before publishing.");
      return;
    }
    if (
      status === "published" &&
      isVideo &&
      !details.silentVideo &&
      !captions &&
      (!existing?.captionsPath || file)
    ) {
      setError(
        "Add WebVTT captions for meaningful audio, or confirm that the video has no meaningful audio.",
      );
      return;
    }
    setBusy(true);
    setError("");
    setProgress(0);
    try {
      const result = await saveActivity({
        existing,
        details,
        file,
        captions,
        status,
        onProgress: setProgress,
        setTask: (value) => {
          task.current = value;
        },
      });
      setBusy(false);
      onDirtyChange(false);
      onBusyChange(false);
      onSaved(
        result.cleanupWarning
          ? "Saved. An older media file could not be removed; contact the project owner for cleanup."
          : status === "published"
            ? "Activity published. It is now on the website."
            : "Draft saved. Only approved admins can see it.",
      );
    } catch (problem) {
      setError(
        (problem as Error).message ||
          "This activity could not be saved. Please try again.",
      );
      setBusy(false);
    }
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void save(existing?.status === "published" ? "published" : "draft");
  };
  return (
    <section className="activity-editor" aria-labelledby="editor-title">
      <div className="editor-heading">
        <div>
          <p className="eyebrow">A LITTLE MOMENT WORTH SHARING</p>
          <h2 id="editor-title">
            {existing ? "Edit this moment." : "Make a little update."}
          </h2>
        </div>
        <button
          className="icon-button"
          type="button"
          aria-label="Close activity editor"
          disabled={busy}
          onClick={onCancel}
        >
          <IonIcon icon={closeOutline} aria-hidden="true" />
        </button>
      </div>
      <form ref={form} onSubmit={submit}>
        <fieldset disabled={busy}>
          <label
            className={`media-picker ${dragging ? "is-dragging" : ""}`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              chooseFile(event.dataTransfer.files[0]);
            }}
          >
            <IonIcon icon={cloudUploadOutline} aria-hidden="true" />
            <strong>
              {file
                ? file.name
                : existing
                  ? "Replace the photo or video"
                  : "Choose a photo or short video"}
            </strong>
            <span>Choose a file, or drop it here</span>
            <small>
              JPG, PNG, WebP · up to 10 MB
              <br />
              MP4, WebM · up to 30 MB and 90 seconds
            </small>
            <input
              type="file"
              aria-label="Activity photo or video"
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
              onChange={(event) => {
                chooseFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
          {(preview || existing) && (
            <div className="editor-preview">
              {preview ? (
                isVideo ? (
                  <video
                    src={preview}
                    controls
                    playsInline
                    preload="metadata"
                    aria-label="Selected video preview"
                  />
                ) : (
                  <img src={preview} alt="Selected photo preview" />
                )
              ) : (
                existing && <PrivateMedia activity={existing} />
              )}
              <span>
                <IonIcon
                  aria-hidden="true"
                  icon={isVideo ? playCircleOutline : imagesOutline}
                />
                {file
                  ? "New media · not saved yet"
                  : existing?.status === "published"
                    ? "Currently published media"
                    : "Private media preview"}
              </span>
            </div>
          )}
          <label htmlFor="activity-title">Activity title</label>
          <input
            id="activity-title"
            value={details.title}
            onChange={(event) => set("title", event.target.value)}
            minLength={3}
            maxLength={100}
            required
            placeholder="A little paint, a lot of possibility"
          />
          <div className="editor-form-row">
            <div>
              <label htmlFor="activity-category">Category</label>
              <select
                id="activity-category"
                value={details.category}
                onChange={(event) =>
                  set("category", event.target.value as Category)
                }
              >
                {CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="activity-date">Activity date</label>
              <input
                id="activity-date"
                type="date"
                value={details.eventDate}
                onChange={(event) => set("eventDate", event.target.value)}
                required
              />
            </div>
          </div>
          <label htmlFor="activity-caption">Tell the little story</label>
          <textarea
            id="activity-caption"
            value={details.caption}
            onChange={(event) => set("caption", event.target.value)}
            minLength={3}
            maxLength={700}
            rows={4}
            required
            placeholder="What did the children explore, create, or discover?"
          />
          <span className="field-hint">
            A few warm sentences are enough. Avoid children’s full names or
            personal details.
          </span>
          <label htmlFor="activity-alt">
            Describe the {isVideo ? "video" : "photo"}
          </label>
          <input
            id="activity-alt"
            value={details.alt}
            onChange={(event) => set("alt", event.target.value)}
            minLength={5}
            maxLength={180}
            required
            placeholder="Children making a colorful paper collage together"
          />
          <span className="field-hint">
            Helps visitors who use screen readers understand the image.
          </span>
          {isVideo && (
            <div className="video-fields">
              <label htmlFor="activity-transcript">
                Video description / transcript
              </label>
              <textarea
                id="activity-transcript"
                value={details.transcript}
                onChange={(event) => set("transcript", event.target.value)}
                maxLength={2000}
                rows={4}
                placeholder="Describe what happens, and include any spoken words."
              />
              <label className="editor-checkbox">
                <input
                  type="checkbox"
                  checked={details.silentVideo}
                  onChange={(event) => set("silentVideo", event.target.checked)}
                />
                <span>This video has no speech or meaningful audio.</span>
              </label>
              <label htmlFor="activity-captions">
                Video captions <span>(WebVTT .vtt)</span>
              </label>
              <input
                id="activity-captions"
                type="file"
                accept=".vtt,text/vtt"
                onChange={(event) =>
                  setCaptions(event.target.files?.[0] || null)
                }
              />
              <span className="field-hint">
                {captions
                  ? `Selected: ${captions.name}.`
                  : !file && existing?.captionsPath
                    ? "Saved captions are attached. Choose a file to replace them."
                    : "Required before publishing a video with speech or meaningful sound."}
              </span>
            </div>
          )}
          <label className="editor-checkbox">
            <input
              type="checkbox"
              checked={details.featured}
              onChange={(event) => set("featured", event.target.checked)}
            />
            <span>Feature this activity near the start of the carousel.</span>
          </label>
          <label className="editor-checkbox permission-checkbox">
            <input
              type="checkbox"
              checked={details.permissionConfirmed}
              onChange={(event) =>
                set("permissionConfirmed", event.target.checked)
              }
            />
            <span>
              I have permission from the relevant parents or guardians to
              publish this photo or video on the public website.
            </span>
          </label>
          <p className="field-hint">
            Only published activities are public. Save as a draft if you are
            still checking permission.
          </p>
        </fieldset>
        {error && (
          <p role="alert" className="admin-error">
            {error}
          </p>
        )}
        {busy && (
          <div className="upload-progress" role="status">
            <label htmlFor="upload-progress">
              Preparing and saving your activity…{" "}
              {task.current ? `${progress}%` : ""}
            </label>
            <progress id="upload-progress" max="100" value={progress} />
            {task.current && (
              <button type="button" onClick={() => task.current?.cancel()}>
                Cancel upload
              </button>
            )}
          </div>
        )}
        <div className="editor-actions">
          <button
            className="admin-button secondary"
            type="button"
            disabled={busy}
            onClick={() => void save("draft")}
          >
            {existing?.status === "published" ? "Move to draft" : "Save draft"}
          </button>
          <button
            className="admin-button"
            type="button"
            disabled={busy}
            onClick={() => void save("published")}
          >
            {existing?.status === "published"
              ? "Save changes"
              : "Publish activity"}
          </button>
        </div>
        <p className="editor-save-note">
          No website rebuild needed. Published changes appear on the activity
          carousel.
        </p>
      </form>
    </section>
  );
}
