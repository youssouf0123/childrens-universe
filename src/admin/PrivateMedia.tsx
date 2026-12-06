import { useEffect, useState } from "react";
import { getBlob, ref } from "firebase/storage";
import { storage } from "../activities/firebase";
import type { Activity } from "../activities/model";

export function usePrivateUrl(path: string) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let canceled = false;
    let objectUrl = "";
    setUrl("");
    if (path)
      getBlob(ref(storage, path), 31 * 1024 * 1024)
        .then((blob) => {
          if (canceled) return;
          objectUrl = URL.createObjectURL(blob);
          setUrl(objectUrl);
        })
        .catch(() => {
          if (!canceled) setUrl("");
        });
    return () => {
      canceled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path]);
  return url;
}

export default function PrivateMedia({
  activity,
  thumbnail = false,
}: {
  activity: Activity;
  thumbnail?: boolean;
}) {
  const url = usePrivateUrl(
    thumbnail && activity.kind === "video"
      ? activity.posterPath
      : activity.mediaPath,
  );
  const captions = usePrivateUrl(!thumbnail ? activity.captionsPath : "");
  if (!url) return <div className="media-placeholder">Media preview</div>;
  return activity.kind === "video" && !thumbnail ? (
    <video
      src={url}
      controls
      playsInline
      preload="metadata"
      aria-label={activity.alt}
    >
      {captions && (
        <track
          src={captions}
          kind="captions"
          srcLang="en"
          label="English"
          default
        />
      )}
    </video>
  ) : (
    <img src={url} alt={activity.alt} />
  );
}
