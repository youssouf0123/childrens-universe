import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const email = process.argv[2];
const projectId = process.argv[3] || "childrens-universe-philly";
if (!email || !email.includes("@"))
  throw new Error(
    "Usage: node scripts/grant-admin.mjs owner@example.com [firebase-project-id]",
  );

// Run locally with Application Default Credentials or an authorized service
// identity. Credentials never belong in source control or the browser bundle.
const auth = getAuth(
  initializeApp({ projectId, credential: applicationDefault() }),
);
let owner;
try {
  owner = await auth.getUserByEmail(email);
} catch (error) {
  if (error.code !== "auth/user-not-found") throw error;
  owner = await auth.createUser({ email, displayName: "Mama Sy" });
}
// Adding an administrator preserves all existing administrators and claims.
await auth.setCustomUserClaims(owner.uid, {
  ...owner.customClaims,
  contentAdmin: true,
});
console.log(
  `Admin access added for ${email}. Existing admins are unchanged. Sign out and in with Google to refresh access.`,
);
