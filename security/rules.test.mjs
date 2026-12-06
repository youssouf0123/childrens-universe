import "firebase/compat/firestore";
import "firebase/compat/storage";
import { after, before, beforeEach, test } from "node:test";
import { readFile } from "node:fs/promises";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  deleteObject,
  getBytes,
  listAll,
  ref,
  uploadBytes,
} from "firebase/storage";

let environment;
const projectId = "childrens-universe-philly";
const bucket = "gs://childrens-universe-philly.firebasestorage.app";
const base = () => ({
  title: "A colorful day",
  caption: "Exploring colors together.",
  alt: "Children painting colorful paper",
  category: "Creative play",
  eventDate: "2026-12-06",
  kind: "image",
  status: "draft",
  mediaPath: "activity-media/moment/photo.webp",
  posterPath: "",
  captionsPath: "",
  transcript: "",
  silentVideo: true,
  permissionConfirmed: false,
  featured: false,
  revision: 1,
  createdBy: "mama",
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});
const owner = () =>
  environment.authenticatedContext("mama", {
    contentAdmin: true,
    email_verified: true,
    email: "owner@example.test",
  });
const outsider = () =>
  environment.authenticatedContext("visitor", {
    email_verified: true,
    email: "visitor@example.test",
  });
const anonymous = () => environment.unauthenticatedContext();
before(async () => {
  environment = await initializeTestEnvironment({
    projectId,
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: await readFile(
        new URL("../firestore.rules", import.meta.url),
        "utf8",
      ),
    },
    storage: {
      host: "127.0.0.1",
      port: 9199,
      rules: await readFile(
        new URL("../storage.rules", import.meta.url),
        "utf8",
      ),
    },
  });
});
beforeEach(async () => {
  await environment.clearFirestore();
  await environment.withSecurityRulesDisabled(async (context) => {
    const clear = async (path) => {
      const result = await listAll(path);
      await Promise.all(result.items.map(deleteObject));
      await Promise.all(result.prefixes.map(clear));
    };
    await clear(ref(context.storage(bucket)));
  });
});
after(async () => {
  await environment?.cleanup();
});

test("only the verified owner claim can create or edit activities", async () => {
  await assertSucceeds(
    setDoc(doc(owner().firestore(), "activities/moment"), base()),
  );
  await assertFails(
    setDoc(doc(outsider().firestore(), "activities/outsider"), {
      ...base(),
      createdBy: "visitor",
      mediaPath: "activity-media/outsider/photo.webp",
    }),
  );
  await assertFails(
    setDoc(doc(anonymous().firestore(), "activities/public"), base()),
  );
  const unverified = environment.authenticatedContext("mama", {
    contentAdmin: true,
    email_verified: false,
  });
  await assertFails(getDoc(doc(unverified.firestore(), "activities/moment")));
});

test("drafts stay private and public list queries must select published records", async () => {
  const database = owner().firestore();
  await setDoc(doc(database, "activities/moment"), base());
  await setDoc(doc(database, "activities/public"), {
    ...base(),
    status: "published",
    permissionConfirmed: true,
    mediaPath: "activity-media/public/photo.webp",
  });
  await assertFails(getDoc(doc(anonymous().firestore(), "activities/moment")));
  await assertFails(getDoc(doc(outsider().firestore(), "activities/moment")));
  await assertSucceeds(
    getDoc(doc(anonymous().firestore(), "activities/public")),
  );
  await assertFails(getDocs(collection(anonymous().firestore(), "activities")));
  await assertSucceeds(
    getDocs(
      query(
        collection(anonymous().firestore(), "activities"),
        where("status", "==", "published"),
        limit(30),
      ),
    ),
  );
  await assertFails(
    getDocs(
      query(
        collection(anonymous().firestore(), "activities"),
        where("status", "==", "published"),
        limit(100),
      ),
    ),
  );
});

test("permission, safe paths, and video descriptions/captions are enforced by rules", async () => {
  const target = doc(owner().firestore(), "activities/moment");
  await assertFails(setDoc(target, { ...base(), status: "published" }));
  await assertFails(
    setDoc(target, {
      ...base(),
      mediaPath: "https://untrusted.example/picture.jpg",
    }),
  );
  await assertFails(setDoc(target, { ...base(), title: "x".repeat(101) }));
  await assertFails(
    setDoc(target, {
      ...base(),
      kind: "video",
      mediaPath: "activity-media/moment/movie.mp4",
      posterPath: "activity-media/moment/poster.webp",
      status: "published",
      permissionConfirmed: true,
      silentVideo: false,
      transcript: "A teacher reads aloud to children.",
    }),
  );
  await assertSucceeds(
    setDoc(target, {
      ...base(),
      kind: "video",
      mediaPath: "activity-media/moment/movie.mp4",
      posterPath: "activity-media/moment/poster.webp",
      status: "published",
      permissionConfirmed: true,
      silentVideo: false,
      transcript: "A teacher reads aloud to children.",
      captionsPath: "activity-media/moment/captions.vtt",
    }),
  );
});

test("updates require a fresh revision and cannot alter the creator", async () => {
  const target = doc(owner().firestore(), "activities/moment");
  await setDoc(target, base());
  await assertFails(
    updateDoc(target, { title: "Stale edit", updatedAt: serverTimestamp() }),
  );
  await assertFails(
    updateDoc(target, {
      createdBy: "someone-else",
      revision: 2,
      updatedAt: serverTimestamp(),
    }),
  );
  await assertSucceeds(
    updateDoc(target, {
      title: "A new little story",
      revision: 2,
      updatedAt: serverTimestamp(),
    }),
  );
});

test("a second verified admin can edit shared activities without taking ownership", async () => {
  const second = environment.authenticatedContext("second-admin", {
    contentAdmin: true,
    email_verified: true,
    email: "second@example.test",
  });
  await setDoc(doc(owner().firestore(), "activities/moment"), base());
  await assertSucceeds(getDoc(doc(second.firestore(), "activities/moment")));
  await assertSucceeds(
    updateDoc(doc(second.firestore(), "activities/moment"), {
      title: "Updated by another authorized admin",
      revision: 2,
      updatedAt: serverTimestamp(),
    }),
  );
  await assertSucceeds(
    updateDoc(doc(owner().firestore(), "activities/moment"), {
      caption: "The original admin can still manage this activity.",
      revision: 3,
      updatedAt: serverTimestamp(),
    }),
  );
  await assertFails(
    setDoc(doc(second.firestore(), "activities/spoofed"), {
      ...base(),
      mediaPath: "activity-media/spoofed/photo.webp",
    }),
  );
  await assertFails(
    updateDoc(doc(second.firestore(), "activities/moment"), {
      createdBy: "second-admin",
      revision: 4,
      updatedAt: serverTimestamp(),
    }),
  );
});

test("only the owner can upload, and unsafe types, oversized files, and overwrites are rejected", async () => {
  const path = "activity-media/moment/photo.webp";
  await assertFails(
    uploadBytes(ref(anonymous().storage(bucket), path), new Uint8Array([1]), {
      contentType: "image/webp",
    }),
  );
  await assertFails(
    uploadBytes(ref(outsider().storage(bucket), path), new Uint8Array([1]), {
      contentType: "image/webp",
    }),
  );
  await assertFails(
    uploadBytes(
      ref(owner().storage(bucket), "activity-media/moment/file.svg"),
      new Uint8Array([1]),
      { contentType: "image/svg+xml" },
    ),
  );
  await assertFails(
    uploadBytes(
      ref(owner().storage(bucket), path),
      new Uint8Array(10 * 1024 * 1024 + 1),
      { contentType: "image/webp" },
    ),
  );
  await assertSucceeds(
    uploadBytes(ref(owner().storage(bucket), path), new Uint8Array([1, 2, 3]), {
      contentType: "image/webp",
    }),
  );
  await assertFails(
    uploadBytes(ref(owner().storage(bucket), path), new Uint8Array([4]), {
      contentType: "image/webp",
    }),
  );
});

test("raw media URLs are private until publication and restricted again after archiving", async () => {
  const path = "activity-media/moment/photo.webp";
  await setDoc(doc(owner().firestore(), "activities/moment"), base());
  await uploadBytes(
    ref(owner().storage(bucket), path),
    new Uint8Array([1, 2, 3]),
    { contentType: "image/webp" },
  );
  await assertFails(getBytes(ref(anonymous().storage(bucket), path)));
  await assertSucceeds(getBytes(ref(owner().storage(bucket), path)));
  await updateDoc(doc(owner().firestore(), "activities/moment"), {
    status: "published",
    permissionConfirmed: true,
    revision: 2,
    updatedAt: serverTimestamp(),
  });
  await assertSucceeds(getBytes(ref(anonymous().storage(bucket), path)));
  await updateDoc(doc(owner().firestore(), "activities/moment"), {
    status: "archived",
    revision: 3,
    updatedAt: serverTimestamp(),
  });
  await assertFails(getBytes(ref(anonymous().storage(bucket), path)));
});
