# Quick Mail extension

Gmail from the Chrome toolbar: read, search, filter, and mark as read, star,
archive or delete one or many emails. Composing and replying open Gmail.

It opens in the side panel, filling the right of the window. A setting switches
to a small popup under the icon.

Built with WXT (Manifest V3), React, TypeScript, Tailwind CSS and TanStack Query.

## Connect to Gmail

You need your own Google OAuth client. This takes about ten minutes, once.

1. **Get the extension ID.** This also creates `.env.local` and the manifest key
   that keeps the ID the same on every computer and build.

   ```bash
   npm install
   npm run key
   ```

2. **Create a project** at
   [console.cloud.google.com/projectcreate](https://console.cloud.google.com/projectcreate).
   Keep it selected for the next steps.
3. **Turn on the Gmail API**: open
   [its page](https://console.cloud.google.com/apis/library/gmail.googleapis.com)
   and click **Enable**.
4. **Set up the consent screen**: open
   [Google Auth platform > Branding](https://console.cloud.google.com/auth/branding)
   and click **Get started**. Fill in the app name and your email. Under
   **Audience**, choose **External**. Finish with **Create**.
5. **Add yourself as a tester**: **Audience** > **Test users** > **Add users**.
   Enter the Gmail address you will sign in with, then **Save**.
6. **Declare the permissions**: **Data Access** > **Add or remove scopes**. Select
   these two, then **Save**:
   - `https://www.googleapis.com/auth/gmail.modify`, the smallest permission that
     can mark email as read. Google describes it as including sending, which
     Quick Mail never does.
   - `https://www.googleapis.com/auth/userinfo.profile`, for your photo.
7. **Create the client**: **Clients** > **Create client**. Set the application
   type to **Chrome Extension** and paste the extension ID into **Item ID**.
8. **Copy the client ID** into `.env.local`:

   ```
   WXT_GOOGLE_CLIENT_ID=1234-abc.apps.googleusercontent.com
   ```

9. **Build and load it**: run `npm run build`. In `chrome://extensions`, turn on
   **Developer mode**, click **Load unpacked** and choose `.output/chrome-mv3`.

Neither value is secret, but both are specific to you, so `.env.local` is not
committed. Keep a copy of the key: a new one means a new extension ID and a new
OAuth client.

### If something goes wrong

| What you see | What to do |
| --- | --- |
| `bad client id` | The Item ID in step 7 does not match the ID in `chrome://extensions`. |
| `Access blocked` or `access_denied` | Add the account as a test user (step 5). |
| `Google hasn't verified this app` | Expected while testing. Click **Continue**. |
| `accessNotConfigured` | Enable the Gmail API (step 3), then wait a few minutes. |
| Asked to sign in again every 7 days | Google's limit for apps in testing. **Audience** > **Publish app** lifts it. Until Google verifies the app, it then shows a warning when signing in and allows 100 people. |
| Asked to sign in again after an update | The update needs a new permission. Add it in step 6 first. |
| No notifications | Allow Google Chrome in your computer's notification settings. |

Sign-in uses the account of your Chrome profile and only works in Google Chrome.

## Develop

```bash
npm run dev      # rebuilds on save, load .output/chrome-mv3-dev in Chrome
npm run compile  # type-check
npm run build    # production build in .output/chrome-mv3
npm run zip      # package for the Chrome Web Store, in .output
```

Both builds have the same extension ID, so load one at a time.

### Account chooser proof of concept

The Settings screen has a temporary test for Google's account chooser and
silent renewal. It needs a Web application OAuth client ID with the displayed
`chromiumapp.org` redirect address registered. The test uses the same scopes as
the extension's current manifest, checks the selected Gmail address, and then
discards the access token. It does not add or switch Quick Mail accounts.

The icons, logo and splash animation in `public/` are made from the two files in
`assets/`. To change them, replace those files and run `npm run images` (needs
ffmpeg).

## Publish

Follow [store/checklist.md](store/checklist.md). The texts and pictures for the Chrome
Web Store are in the same folder.

## Structure

- `entrypoints/background.ts`: sign-in, checking for new email every minute, and
  what the toolbar icon opens
- `entrypoints/popup/`: the app and its theme (`style.css`)
- `entrypoints/sidepanel/`: the same app at full height
- `entrypoints/code/`: the small window that shows a one-time code when it comes in
- `components/`: UI
- `hooks/`: account, preferences, data fetching and view state
- `lib/auth.ts`: Google tokens and who is signed in
- `lib/gmail.ts`, `lib/gmail-parse.ts`: Gmail API client
- `lib/email-html.ts`, `components/EmailFrame.tsx`: showing HTML email safely
- `lib/mail-actions.ts`, `lib/mail-cache.ts`: changing email, and showing it at once
- `lib/new-mail.ts`, `lib/notifications.ts`, `lib/badge.ts`: what happens when
  email arrives
- `lib/one-time-code.ts`, `lib/code-window.ts`: finding a one-time code, and showing it
- `lib/profile.ts`: your Google photo
- `lib/query.ts`: turns tabs, filters and search text into a Gmail query
- `lib/query-client.ts`: caching
- `lib/gmail-links.ts`: links that hand over to Gmail
- `lib/lens-map.ts`, `components/Lens.tsx`: how the glass bends what is behind it

## Privacy

Requests only go to Google: `gmail.googleapis.com` for email, and
`www.googleapis.com` and `googleusercontent.com` for your photo. The one exception is
pictures inside email, which come from the sender's website. They stay hidden until you
click **Show pictures** or turn on **Always show pictures**.

HTML email is cleaned with DOMPurify and shown in a frame that can't run scripts, send
forms or load anything but those pictures.

Lists are cached in `chrome.storage.session`, which is held in memory, so Quick Mail
never writes email to disk. Notifications show the sender, subject and first words, and
your computer may keep those in its notification history. The signed-in address, saved
tabs and preferences are kept in `chrome.storage.local`.
