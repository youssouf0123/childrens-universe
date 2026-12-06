export const CATEGORIES = [
  "Creative play",
  "Little discoveries",
  "Story time",
  "Friendship",
  "Celebrations",
  "Outdoor play",
] as const;
export type Category = (typeof CATEGORIES)[number];
export type ActivityStatus = "draft" | "published" | "archived";
export interface Activity {
  id: string;
  title: string;
  caption: string;
  alt: string;
  category: Category;
  eventDate: string;
  kind: "image" | "video";
  status: ActivityStatus;
  mediaPath: string;
  posterPath: string;
  captionsPath: string;
  transcript: string;
  silentVideo: boolean;
  permissionConfirmed: boolean;
  featured: boolean;
  revision: number;
  createdBy: string;
  sample?: boolean;
}
export type ActivityDetails = Pick<
  Activity,
  | "title"
  | "caption"
  | "alt"
  | "category"
  | "eventDate"
  | "transcript"
  | "silentVideo"
  | "permissionConfirmed"
  | "featured"
>;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 30 * 1024 * 1024;
export const MAX_VIDEO_SECONDS = 90;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const VIDEO_TYPES = ["video/mp4", "video/webm"];

export function validateFile(file: File) {
  if (![...IMAGE_TYPES, ...VIDEO_TYPES].includes(file.type))
    throw new Error("Choose a JPG, PNG, WebP photo, or an MP4 or WebM video.");
  const limit = file.type.startsWith("video/")
    ? MAX_VIDEO_BYTES
    : MAX_IMAGE_BYTES;
  if (file.size === 0 || file.size > limit)
    throw new Error(
      file.type.startsWith("video/")
        ? "Choose a video under 30 MB."
        : "Choose a photo under 10 MB.",
    );
}

export function sortActivities(activities: Activity[]) {
  return [...activities].sort(
    (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      b.eventDate.localeCompare(a.eventDate) ||
      a.id.localeCompare(b.id),
  );
}

export const SAMPLE_ACTIVITIES: Activity[] = [
  {
    id: "sample-art",
    title: "A little color. A lot of imagination.",
    caption:
      "Paint, paper, and the freedom to make something wonderfully your own.",
    alt: "Three children painting together at a table",
    category: "Creative play",
    mediaPath: "/images/inclusive/art.webp",
  },
  {
    id: "sample-together",
    title: "Everyone brings a little spark.",
    caption:
      "Listening, sharing, and finding the joy of discovering something together.",
    alt: "A group of children sharing a classroom moment with their teachers",
    category: "Friendship",
    mediaPath: "/images/inclusive/classroom.webp",
  },
  {
    id: "sample-story",
    title: "Room for every little voice.",
    caption:
      "A shared story can open the door to questions, conversations, and new ideas.",
    alt: "Children learning together with an educator at a blue table",
    category: "Story time",
    mediaPath: "/images/inclusive/friends.webp",
  },
  {
    id: "sample-discover",
    title: "Small hands. Big discoveries.",
    caption:
      "Building and trying again, one colorful little discovery at a time.",
    alt: "Young children playing with colorful building blocks",
    category: "Little discoveries",
    mediaPath: "/images/hero.webp",
  },
].map((item) => ({
  ...item,
  category: item.category as Category,
  eventDate: "",
  kind: "image",
  status: "published",
  posterPath: "",
  captionsPath: "",
  transcript: "",
  silentVideo: true,
  permissionConfirmed: true,
  featured: false,
  revision: 0,
  createdBy: "",
  sample: true,
}));
