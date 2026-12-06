import { useEffect, useState, type ImgHTMLAttributes } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db, mediaUrl } from "./firebase";
import PhotoPlaceholder from "./PhotoPlaceholder";

export type PublishedPhotoProps = Pick<
  ImgHTMLAttributes<HTMLImageElement>,
  "className" | "width" | "height" | "loading" | "fetchPriority"
> & { activityId: string };

export default function PublishedPhoto({
  activityId,
  ...imageProps
}: PublishedPhotoProps) {
  const [photo, setPhoto] = useState<{
    id: string;
    src: string;
    alt: string;
  } | null>(null);
  useEffect(
    () =>
      onSnapshot(
        doc(db, "activities", activityId),
        (snapshot) => {
          const activity = snapshot.data();
          const src =
            activity?.status === "published" &&
            activity.permissionConfirmed === true &&
            activity.kind === "image" &&
            typeof activity.mediaPath === "string" &&
            activity.mediaPath.startsWith(`activity-media/${activityId}/`)
              ? mediaUrl(activity.mediaPath)
              : "";
          setPhoto(
            src && typeof activity?.alt === "string"
              ? { id: activityId, src, alt: activity.alt }
              : null,
          );
        },
        () => setPhoto(null),
      ),
    [activityId],
  );

  return photo?.id === activityId ? (
    <img
      {...imageProps}
      src={photo.src}
      alt={photo.alt}
      onError={() => setPhoto(null)}
    />
  ) : (
    <PhotoPlaceholder className={imageProps.className} />
  );
}
