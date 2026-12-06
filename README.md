# Children Universe

A welcoming, responsive daycare website for **Mama Sy** in Southwest Philadelphia, built with **Ionic React, TypeScript, and Vite**. The visual direction takes inspiration from the Primrose reference while using original branding, copy, layout, and illustrations.

- **Live site:** https://childrens-universe-philly.web.app
- **GitHub:** https://github.com/youssouf0123/childrens-universe
- **Address:** 2919 S 67th St, Philadelphia, PA 19142
- **Phone:** 202 492 4898
- **Firebase project:** `childrens-universe-philly`

## Simple by design

This is a static website on **Firebase Hosting**, with no separate backend, server, account system, or database. It has no paid service integrations or analytics trackers.

The visit planner validates a parent's first name, child's age group, and optional preferred day and message. It then **prepares an SMS addressed to Mama Sy**. The visitor chooses to send it through their messaging app. A desktop visitor can copy the message and send it from a phone. Nothing is submitted to or saved by this website, and a request is not presented as a confirmed booking. Details are kept only in React memory and reset when a fresh planner is opened or the page is reloaded.

Firestore is deliberately not provisioned. If persistent inquiries become necessary later, Firebase can supply authentication, App Check, Firestore validation rules, and a restricted owner dashboard without introducing a separate backend. Do not add an anonymously writable database of family contact information.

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

Build output is `dist/`. `ionic.config.json` identifies the project as an Ionic React Vite application; the Ionic UI components and styles are used in the actual application.

## Verify

```sh
npx playwright install chrome
npm test
```

Playwright checks desktop and phone layouts, daycare information and links, image loading, keyboard-operated day tabs, expandable FAQs, mobile navigation, the full visit-message workflow, and WCAG A/AA accessibility with axe. It also verifies that the visit planner does not make a POST request. Tests do not send texts or contact the daycare. Chrome is used so the checks can use the locally installed browser.

To run the same checks against the published site:

```sh
PLAYWRIGHT_BASE_URL=https://childrens-universe-philly.web.app npm test
```

## Deploy to Firebase

Install the Firebase CLI and log into an account with access to the dedicated project:

```sh
npm install -g firebase-tools
firebase login
npm run deploy
```

`.firebaserc` selects `childrens-universe-philly`. `firebase.json` deploys only the static production build, with HTTPS provided by Firebase, SPA routing, security headers, and asset caching. No billing account or database is needed for this implementation. Firebase's service limits still apply.

## Content and imagery

Only the daycare name, owner name, address, and phone number were supplied as business facts. Hours, tuition, availability, age eligibility, licensing, credentials, meal arrangements, and policies must be confirmed directly with Mama Sy. The site does not invent testimonials, accreditations, exact schedules, or enrollment promises.

All photography is **illustrative stock photography**, explicitly identified on the page and in the photo credits. It is not represented as the actual daycare, its staff, or enrolled children. Replace it with approved real daycare photos when available.

### Photo credits

Photos are downloaded from Pexels, optimized to WebP, and served locally under the [Pexels license](https://www.pexels.com/license/):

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
