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
// This project has exactly one content owner. Revoke any previous content-admin
// grants before assigning a different owner, without altering other claims.
let pageToken;
do {
  const users = await auth.listUsers(1000, pageToken);
  for (const user of users.users) {
    if (user.uid !== owner.uid && user.customClaims?.contentAdmin) {
      const claims = { ...user.customClaims };
      delete claims.contentAdmin;
      await auth.setCustomUserClaims(user.uid, claims);
      await auth.revokeRefreshTokens(user.uid);
    }
  }
  pageToken = users.pageToken;
} while (pageToken);
await auth.setCustomUserClaims(owner.uid, {
  ...owner.customClaims,
  contentAdmin: true,
});
console.log(
  `Content management is assigned to ${email}. Sign out and in with Google to refresh access.`,
);
