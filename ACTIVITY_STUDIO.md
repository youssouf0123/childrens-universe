# Mama Sy’s Activity Studio

Open **https://childrens-universe-philly.web.app/admin** and choose **Continue with Google** using an approved admin account. Only explicitly authorized accounts have content-management permission. Visitors do not need to sign in to browse published activities.

## Add a photo or video

1. Choose **Add an activity**.
2. Select a photo or short video. Photos can be JPG, PNG, or WebP, up to 10 MB. Videos can be MP4 or WebM, up to 30 MB and 90 seconds. Export an iPhone MOV/HEIC file as MP4/JPG if needed.
3. Add a short title, the activity date and category, a few sentences about the moment, and a description of the picture for visitors who use screen readers.
4. For a video, describe what happens. If the video has speech or meaningful audio, attach an English WebVTT `.vtt` captions file. A silent video can use the “no speech or meaningful audio” checkbox instead.
5. Choose **Save draft** if the update is not ready. Drafts and their files are private to the content owner.
6. Confirm that you have permission to publish the children’s images, then choose **Publish activity**. The activity appears in the public carousel without rebuilding the website.

Photos are resized to at most 1920 pixels and re-encoded in the browser, removing photo location/camera metadata before upload. Videos get a generated preview image and play only when a visitor chooses to open them; they do not autoplay.

## Keep the carousel fresh

- **Edit:** change the title, caption, category, date, description, or media. Save changes to update the published card. Replacing media requires confirming permission again.
- **Feature:** check “Feature this activity near the start” for a highlight. Featured activities appear first, then the most recent activity dates.
- **Move to draft:** take a published activity off the public carousel while working on it.
- **Archive:** remove a card from the public carousel while keeping its content in the private studio.
- **Delete:** permanently remove the activity and uploaded files. The studio asks for confirmation. If file cleanup fails, the item stays archived so deletion can be retried.

Published images and videos are public and can be downloaded or copied by visitors. Archiving removes access through the site and its normal media URLs, but cannot recall copies that people already saved. Use approved media and avoid children’s full names or private family details.

The public site displays up to 30 published activities; the studio shows the latest 100 updates. The starter examples are labeled illustrative and disappear when real activities are published. The home-page photographs remain illustrative stock photos until replaced in the source.

## Troubleshooting

- **Wrong account:** sign out, then choose the approved Google account. A different signed-in account cannot edit or upload.
- **Blocked sign-in window:** use the offered full-page sign-in option or allow the Google sign-in window.
- **Media storage unavailable:** check connectivity and the Firebase Storage service/billing setup. The application does not silently pretend an upload succeeded.
- **Someone edited in another window:** select the activity again to load its current version. Revision checks prevent overwriting a newer edit.
- **Upload canceled:** the activity is not published; select the file again when ready.

This is a public activity gallery, not a private parent portal. Individual child reports, medical details, and family messages do not belong here.
