import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db, mediaUrl } from "./firebase";

const classroomActivity = "icloud-359d2b439d19bcdd140a8f19";

export default function ClassroomPhoto() {
  const [photo, setPhoto] = useState<{ src: string; alt: string } | null>(null);
  useEffect(
    () =>
      onSnapshot(
        doc(db, "activities", classroomActivity),
        (snapshot) => {
          const activity = snapshot.data();
          const src =
            activity?.status === "published" &&
            activity.permissionConfirmed === true &&
            activity.kind === "image" &&
            typeof activity.mediaPath === "string" &&
            activity.mediaPath.startsWith(
              `activity-media/${classroomActivity}/`,
            )
              ? mediaUrl(activity.mediaPath)
              : "";
          setPhoto(
            src && typeof activity?.alt === "string"
              ? { src, alt: activity.alt }
              : null,
          );
        },
        () => setPhoto(null),
      ),
    [],
  );
  return (
    <>
      <img
        className="about-photo"
        src={photo?.src || "/images/inclusive/classroom.webp"}
        width="1400"
        height="935"
        alt={
          photo?.alt ||
          "Children and an educator sharing a creative play activity"
        }
        loading="lazy"
        onError={() => setPhoto(null)}
      />
      <span className="about-photo-credit">
        {photo ? "Inside Children Universe" : "Illustrative classroom photo"}
      </span>
    </>
  );
}
