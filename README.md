# Children Universe

A welcoming, responsive daycare website for **Mama Sy** in Southwest Philadelphia, built with **Ionic React, TypeScript, and Vite**. The visual direction takes inspiration from the Primrose reference while using original branding, copy, layout, and illustrations.

- **Live site:** https://childrens-universe-philly.web.app
- **GitHub:** https://github.com/youssouf0123/childrens-universe
- **Address:** 2919 S 67th St, Philadelphia, PA 19142
- **Phone:** 202 492 4898
- **Firebase project:** `childrens-universe-philly`

## Simple Firebase architecture

The Ionic React site is served by **Firebase Hosting**, with **Firebase Authentication** for the approved Google accounts, **Cloud Firestore** for activity metadata, and **Cloud Storage for Firebase** for photos/videos. There is no separate application server, Cloud Function, or custom backend.

The [Activity Studio guide](ACTIVITY_STUDIO.md) explains how Mama Sy can add, edit, publish, feature, archive, and delete activity media at **https://childrens-universe-philly.web.app/admin**. Drafts are private; only deliberately published activities appear on the public carousel. Sample cards are explicitly labeled illustrative and are replaced by real published activities automatically.

The visit planner still prepares an SMS addressed to Mama Sy rather than storing family inquiries. The visitor chooses to send it through their own messaging app. No family contact database or parent account system is introduced.

**Billing:** With the project owner's approval, the dedicated project was linked to its existing active Firebase billing account to enable Storage on the **Blaze pay-as-you-go plan**. Hosting, Firestore, and Storage quotas/free allowances and usage charges are controlled by Firebase. The 10 MB photo and 30 MB/90-second video limits are per-upload limits, not spending caps.

## Activity access and media handling

- Authorization is enforced in both `firestore.rules` and `storage.rules`, using a trusted `contentAdmin` custom claim and a verified email. Hiding the admin route is not the security boundary.
- Public Firestore queries select only published records, order featured activities and recent dates first on the server, and are bounded to 30 cards. The studio loads the latest 100 updates. The public site cannot read drafts or archived records, and visitors cannot write any content.
- Media URLs omit long-lived download tokens. Storage rules consult the matching activity record; unpublished and archived files cannot be fetched anonymously through ordinary media URLs. Publicly shared media can still be saved by visitors.
- Media replacements use unique file names and Firestore revision checks. Images are resized and re-encoded to WebP on the device before upload, stripping photo metadata. Video posters are generated in the browser. Speech/meaningful audio requires WebVTT captions before publication; silent videos can be marked explicitly.
- File types, upload sizes, data fields, permission confirmation, revision increments, and video descriptions/captions are validated by security rules as well as the UI. There is no anonymous upload preset or owner access based only on client-side email checks.
- Auth sessions use session persistence. Google sign-in is the only configured provider. The first verified Google login activates the previously assigned owner claim; no password needs to be shared.

A project administrator can add an approved content administrator locally, using Application Default Credentials, with `node scripts/grant-admin.mjs admin@example.com`. This preserves existing administrators and other custom claims. Authorized admins can manage shared activities while each activity’s original creator remains unchanged. Never deploy this administration script as a public endpoint.

## Run locally

Requires Node.js **22.12+** and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Edit content and components in `src/App.tsx`, visual styles in `src/styles.css`, and metadata in `index.html`. The phone number and map destination are constants near the top of `src/App.tsx`.

```sh
npm run build
npm run preview
```

Build output is `dist/`. `/admin` is a separately loaded Ionic interface; it is served by the same Hosting project. `ionic.config.json` identifies the project as an Ionic React Vite application; the Ionic UI components and styles are used in the actual application.

## Verify

```sh
npx playwright install chrome
npm test
```

The normal browser suite covers the public site, carousel filtering/navigation, photo viewer, admin login screen, responsive layouts, visit planner, and accessibility. Owner write tests are skipped unless the local emulators are explicitly enabled.

For full verification, install Java 21+ and Firebase CLI 15.38.1+, stop any other local Firebase emulators, and run:

```sh
npm run test:firebase
```

The script uses Firebase CLI 15.38.1 (which fixes the old Storage emulator concurrency hang). This runs seven security-rule tests, then the browser suite including photo/video uploads, private drafts, live publishing, editing, archiving, deleting, and rejecting another signed-in account. Tests use synthetic/emulated accounts and a one-second generated video fixture; they never log into or write to production. The test-only unsigned Auth Emulator tokens are absent from the production build.

To run public/read-only checks against the deployed site:

```sh
PLAYWRIGHT_BASE_URL=https://childrens-universe-philly.web.app npm test
```

Firebase client settings in `src/firebase-config.json` are public web-app identifiers, not admin credentials. The Firebase 12 application/compat packages are pinned centrally to avoid duplicate application registries; the gRPC dependency is overridden to its patched 1.14 release. Keep those overrides in place until testing an SDK upgrade. Google Font files, illustrative images, and illustrations are served locally. Shared daycare media is served from Firebase Storage; Firebase is the only content backend.

## Deploy to Firebase

Install the Firebase CLI and log into an account with access to the dedicated project:

```sh
npm install -g firebase-tools
firebase login
npm run deploy
```

`.firebaserc` selects `childrens-universe-philly`. `npm run deploy` builds the production site and deploys Hosting, Firestore rules/indexes, and Storage rules. HTTPS, SPA routing, service-specific security headers, and asset caching are configured in `firebase.json`. Only authorized project operators can deploy rules or change owner claims.

## Content and imagery

Only the daycare name, owner name, address, and phone number were supplied as business facts. Hours, tuition, availability, age eligibility, licensing, credentials, meal arrangements, and policies must be confirmed directly with Mama Sy. The site does not invent testimonials, accreditations, exact schedules, or enrollment promises.

The activity carousel includes the owner-supplied iCloud media: 13 photos and a 34-second video, published December 6, 2026. These files are stored in Firebase Storage, outside the public repository, and are editable through the studio. The “Our story” photo follows the published classroom activity and falls back to a labeled stock image if it is removed or made private. The welcome photo, day explorer, and sample activity cards use **illustrative stock photography**, identified on the page and in the photo credits. Real activities are labeled “Shared by Mama Sy.” See [the studio guide](ACTIVITY_STUDIO.md) for import details and management instructions.

### Content references

The [Primrose Dublin Riverside gallery](https://www.primroseschools.com/schools/dublin-riverside) informed the use of short captions explaining what children discover. The [KinderCare App FAQ](https://classroom.kindercare.com/faq) reinforced the distinction between public highlights and private family updates. Children Universe uses a public, permission-confirmed activity gallery; it does not replicate a parent journal or claim those schools' programs.

### Photo credits

Photos are downloaded from Pexels, optimized to WebP, and served locally under the [Pexels license](https://www.pexels.com/license/):

- `public/images/inclusive/art.webp`: [Pexels — Focused Multiethnic Kids Painting](https://www.pexels.com/photo/focused-multiethnic-kids-creating-paintings-with-watercolors-5063465/).
- `public/images/inclusive/classroom.webp`: [Pexels — Teachers with Their Pupils](https://www.pexels.com/photo/teachers-with-their-pupils-in-a-classroom-8422126/).
- `public/images/inclusive/friends.webp`: [Pexels — Children in a Classroom](https://www.pexels.com/photo/children-in-a-classroom-8363783/).
- `public/images/hero.webp`: [Yan Krukau — Two Boys Playing With Wooden Blocks](https://www.pexels.com/photo/two-boys-playing-with-wooden-blocks-in-a-room-8612970/).
- `public/images/together.webp`: [Ksenia Chernaya — A Woman Playing With Children](https://www.pexels.com/photo/a-woman-playing-with-the-children-in-the-school-8535183/).
- `public/images/storytime.webp`: [Yan Krukau — School Teacher Showing a Book](https://www.pexels.com/photo/school-teacher-showing-a-book-to-the-children-8613091/).
- `public/images/play.webp`: [Ksenia Chernaya — Kids Holding Colorful Balls](https://www.pexels.com/photo/kids-holding-colorful-balls-while-listening-to-their-teacher-8535234/).

DM Sans and Fraunces are self-hosted Google Fonts, used under the SIL Open Font License; their license files are in `public/fonts/`. The planet logo, sun, flower, rainbow, blocks, and neighborhood illustration are original SVG/CSS artwork. The neighborhood illustration is not a geographic map; the map link opens Google Maps with the exact supplied address.

`scripts/generate-social-card.mjs` generates the social preview image from the project's own fonts and vector artwork using Playwright:

```sh
node scripts/generate-social-card.mjs
```

No credentials, Firebase admin keys, service account files, or personal family records belong in this public repository.
