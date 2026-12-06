import { useEffect, useRef, useState } from "react";
import { IonIcon, IonModal } from "@ionic/react";
import {
  closeOutline,
  imagesOutline,
  playCircleOutline,
  sparklesOutline,
} from "ionicons/icons";
import { SAMPLE_ACTIVITIES, type Activity } from "./model";
import { mediaUrl } from "./firebase";
import { watchActivities } from "./repository";

export default function ActivityGallery() {
  const [items, setItems] = useState<Activity[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");
  const [selected, setSelected] = useState<Activity | null>(null);
  const [position, setPosition] = useState({ start: true, end: false });
  const rail = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        unsubscribe = watchActivities(
          false,
          (activities) => {
            setItems(activities);
            setLoaded(true);
          },
          () => {
            setItems([]);
            setLoaded(true);
          },
        );
      },
      { rootMargin: "300px" },
    );
    if (section.current) observer.observe(section.current);
    return () => {
      observer.disconnect();
      unsubscribe?.();
    };
  }, []);
  const showingSamples = items.length === 0;
  const displayed = (showingSamples ? SAMPLE_ACTIVITIES : items).filter(
    (item) => filter === "all" || item.kind === filter,
  );
  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    element.scrollTo({ left: 0, behavior: "instant" });
    const update = () =>
      setPosition({
        start: element.scrollLeft < 5,
        end:
          element.scrollLeft + element.clientWidth >= element.scrollWidth - 5,
      });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, [items, filter]);
  const source = (activity: Activity, path = activity.mediaPath) =>
    activity.sample ? path : mediaUrl(path);
  const move = (direction: number) => {
    const element = rail.current;
    if (!element) return;
    element.scrollBy({
      left:
        direction *
          (element.querySelector("article")?.getBoundingClientRect().width ||
            element.clientWidth) +
        direction * 22,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };
  return (
    <section
      ref={section}
      id="activities"
      className="activities-section section-pad"
      aria-labelledby="activities-title"
      aria-busy={!loaded}
    >
      <div className="container">
        <div className="section-heading activity-heading">
          <div>
            <p className="eyebrow">
              MANY LITTLE PERSONALITIES. ONE BIG WELCOME.
            </p>
            <h2 id="activities-title">
              Moments from
              <br />
              our <em>little universe.</em>
            </h2>
          </div>
          <p>
            A little creativity, a new friendship,
            <br />a reason to smile. There’s room for everyone.
          </p>
        </div>
        <div className="gallery-toolbar">
          <div
            className="gallery-filters"
            role="group"
            aria-label="Filter activities"
          >
            {(
              [
                ["all", "All moments"],
                ["image", "Photos"],
                ["video", "Videos"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <div
            className="gallery-controls"
            role="group"
            aria-label="Activity carousel controls"
          >
            <button
              onClick={() => move(-1)}
              disabled={position.start || displayed.length === 0}
              aria-label="Previous activities"
            >
              Previous
            </button>
            <button
              onClick={() => move(1)}
              disabled={position.end || displayed.length === 0}
              aria-label="Next activities"
            >
              Next
            </button>
          </div>
        </div>
        <div
          ref={rail}
          className="activity-rail"
          tabIndex={0}
          role="region"
          aria-label="Activity photos and videos"
          aria-roledescription="carousel"
        >
          {displayed.map((activity) => (
            <article key={activity.id} className="activity-card">
              <button
                className="activity-cover"
                onClick={() => setSelected(activity)}
                aria-label={`${activity.kind === "video" ? "Watch video" : "View photo"}: ${activity.title}`}
              >
                <img
                  src={source(
                    activity,
                    activity.kind === "video"
                      ? activity.posterPath
                      : activity.mediaPath,
                  )}
                  alt={activity.alt}
                  loading="lazy"
                  width="600"
                  height="450"
                />
                <span className="media-badge">
                  <IonIcon
                    aria-hidden="true"
                    icon={
                      activity.kind === "video"
                        ? playCircleOutline
                        : imagesOutline
                    }
                  />
                  {activity.kind === "video" ? "Video" : "Photo"}
                </span>
                {activity.kind === "video" && (
                  <span className="video-play">
                    <IonIcon aria-hidden="true" icon={playCircleOutline} />
                  </span>
                )}
              </button>
              <div className="activity-card-copy">
                <div className="activity-meta">
                  <span>{activity.category}</span>
                  <span>
                    {activity.sample
                      ? "Illustrative inspiration"
                      : new Date(
                          `${activity.eventDate}T12:00:00`,
                        ).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                  </span>
                </div>
                <h3>{activity.title}</h3>
                <p>{activity.caption}</p>
                {!activity.sample && (
                  <span className="shared-by">Shared by Mama Sy</span>
                )}
              </div>
            </article>
          ))}
        </div>
        {displayed.length === 0 && (
          <div className="gallery-empty">
            <IonIcon aria-hidden="true" icon={sparklesOutline} />
            <h3>A little movie magic is on its way.</h3>
            <p>
              Videos will appear here when Mama Sy shares them. Explore our
              photo moments in the meantime.
            </p>
            <button className="text-link" onClick={() => setFilter("image")}>
              Explore photos
            </button>
          </div>
        )}
        <p className="gallery-note">
          {showingSamples
            ? "Illustrative stock photos, not our daycare. Real activity updates will appear here as Mama Sy shares them."
            : "A few moments shared with our community. Published photos and videos are public."}
        </p>
      </div>
      <IonModal
        isOpen={selected !== null}
        onDidDismiss={() => setSelected(null)}
        className="activity-viewer"
        aria-labelledby="activity-viewer-title"
      >
        <div className="activity-viewer-body">
          <button
            className="modal-close"
            aria-label="Close activity viewer"
            onClick={() => setSelected(null)}
          >
            <IonIcon aria-hidden="true" icon={closeOutline} />
          </button>
          {selected && (
            <>
              <div className="activity-viewer-media">
                {selected.kind === "video" ? (
                  <video
                    key={selected.id}
                    src={source(selected)}
                    poster={source(selected, selected.posterPath)}
                    controls
                    playsInline
                    preload="metadata"
                    crossOrigin="anonymous"
                    aria-label={selected.alt}
                  >
                    {selected.captionsPath && (
                      <track
                        kind="captions"
                        src={source(selected, selected.captionsPath)}
                        srcLang="en"
                        label="English"
                        default
                      />
                    )}
                  </video>
                ) : (
                  <img src={source(selected)} alt={selected.alt} />
                )}
              </div>
              <div className="activity-viewer-copy">
                <p className="eyebrow">
                  {selected.category}{" "}
                  {selected.sample
                    ? "· ILLUSTRATIVE PHOTO"
                    : "· SHARED BY MAMA SY"}
                </p>
                <h2 id="activity-viewer-title">{selected.title}</h2>
                <p>{selected.caption}</p>
                {selected.kind === "video" && (
                  <details>
                    <summary>Read the video description</summary>
                    <p>{selected.transcript}</p>
                  </details>
                )}
              </div>
            </>
          )}
        </div>
      </IonModal>
    </section>
  );
}
