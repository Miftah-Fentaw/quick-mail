# Publishing Quick Mail

The text to paste is in [listing.md](listing.md) and the pictures in [images/](images/).
The homepage and privacy policy are in [website](../../website/README.md).

Checked against Google's documentation on 2 December 2026. Links are at the end.

## First: who is it for?

Quick Mail asks for `gmail.modify`, which Google calls a **restricted** permission.
That decides how much work publishing is.

| | Just you and people you know | Anyone |
| --- | --- | --- |
| Google's verification | Not needed | Needed. Google estimates 6 weeks |
| Website on your own domain | Not needed for Google | Needed |
| What people see when signing in | A warning that Google hasn't verified the app | No warning |
| How many people | 100 in total | No limit |

The limit of 100 is for the whole life of the Google Cloud project and can't be reset.
So if you want anyone to use it, finish the verification before you share it widely.

For yourself only, do step 4.3 and stop there. That ends the weekly sign-ins.

## 1. Put up a website

If it is only for people you know, you just need the privacy policy somewhere online,
such as on GitHub, because the store asks for a link to it.

- [ ] Get a domain and verify it in
      [Search Console](https://search.google.com/search-console), with the same Google
      account as your Google Cloud project. An address on GitHub or the Chrome Web
      Store can't be verified as yours.
- [ ] Put the domain in `website/src/site.ts` as `url`. Add an `email` too if people may
      write to you. Otherwise the support page sends them to GitHub.
- [ ] Read `website/src/pages/privacy.md`. It speaks in your name.
- [ ] Put the website online. Any host for static sites works: the folder is `website`,
      the command `npm run build` and the output `dist`.
- [ ] Connect your domain to it, and check that `/`, `/privacy/` and `/support/` open.

The homepage already has what Google looks for: what Quick Mail does, why it asks for each
permission and a link to the privacy policy, all without signing in.

## 2. Create a developer account

- [ ] [Register](https://chrome.google.com/webstore/devconsole) and pay the one-time
      fee. The email address of the account can't be changed later.

## 3. Get the final extension ID

The store gives the extension its own ID, and Google sign-in only works for the ID its
client was made for. So upload first, without publishing.

- [ ] Run `npm run zip`. It makes `.output/quick-mail-extension-1.0.0-chrome-store.zip`.
- [ ] In the dashboard, click **Add new item** and upload it. **Don't submit it yet.**
- [ ] On the **Package** tab, click **View public key**. Copy what is between the BEGIN
      and END lines, remove the line breaks, and put it in `.env.local` as
      `WXT_EXTENSION_KEY`. Keep a copy of the old one.
- [ ] Run `npm run build`, remove Quick Mail from `chrome://extensions` and load
      `.output/chrome-mv3` again. Its ID should now match the one in the dashboard.

A new ID counts as a new extension, so you sign in once more, and your settings and
saved tabs start fresh.

## 4. Set up Google for the public

In the [Google Auth platform](https://console.cloud.google.com/auth):

1. [ ] **Clients** > **Create client** > **Chrome Extension**, with the new ID as
       **Item ID**. Put the client ID in `.env.local` as `WXT_GOOGLE_CLIENT_ID`.
2. [ ] Run `npm run zip` again and upload it on the **Package** tab. If the dashboard
       wants a higher version, raise `version` in `package.json`.
3. [ ] **Audience** > **Publish app**. While it says "Testing", only your test users can
       sign in, and only for 7 days at a time.

Only if it is for anyone:

4. [ ] **Branding**: name, logo, homepage, privacy policy and your domain. This has its
       own check, which takes 2 to 3 working days.
5. [ ] **Data Access**: both permissions, with the reasons from [listing.md](listing.md).
6. [ ] Record the video described in [listing.md](listing.md) and put it on YouTube as
       **Unlisted**.
7. [ ] **Verification Center**: submit, then answer the emails from Google.

Google also asks for a yearly security assessment from apps that can reach Gmail data
through a server. Quick Mail has no server, so it should not need one, but Google
decides that during the verification.

## 5. Try it with your real account

- [ ] Sign in. The number on the icon matches the unread number in Gmail.
- [ ] Send yourself an email. Within about a minute there is a notification, and
      clicking it opens that email.
- [ ] Open a newsletter, then click **Show pictures**.
- [ ] Archive an email and click **Undo**. Check both in Gmail.
- [ ] Turn off Wi-Fi and open Quick Mail. Your last email is still there, with a notice.
- [ ] Click **Reply**, **Compose**, a draft and an email in spam. Each opens the right
      place in Gmail.
- [ ] Sign out. The number and any notifications disappear.

## 6. Fill in the store dashboard

- [ ] **Store listing**: the text from [listing.md](listing.md), the icon
      `public/icon/128.png` and the five screenshots. The two promo images are optional.
- [ ] **Privacy practices**: the answers from [listing.md](listing.md) and the link to
      your privacy policy.
- [ ] **Distribution**: free, all countries. Choose **Unlisted** if only people with the
      link should find it.
- [ ] **Submit for review**. Turn off publishing automatically if Google hasn't finished
      verifying yet. After the review you have 30 days to publish.
- [ ] Once it is published, put its address in `website/src/site.ts` as `storeUrl`. The
      homepage then says **Add to Chrome**.

## Later updates

1. Raise `version` in `package.json`.
2. Run `npm run zip` and upload it on the **Package** tab.
3. If it handles data in a new way, update the privacy policy and the privacy answers
   first. A new Google permission also means a new verification, and everyone has to
   sign in again.

## Sources

- Google: [restricted permissions](https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification),
  [what verification needs](https://support.google.com/cloud/answer/13464321),
  [how long it takes](https://support.google.com/cloud/answer/13463817),
  [testing, publishing and the limit of 100](https://support.google.com/cloud/answer/15549945),
  [personal use](https://support.google.com/cloud/answer/7454865),
  [Gmail permissions](https://developers.google.com/workspace/gmail/api/auth/scopes)
- Chrome Web Store: [publishing](https://developer.chrome.com/docs/webstore/publish),
  [extension ID and key](https://developer.chrome.com/docs/extensions/reference/manifest/key),
  [pictures](https://developer.chrome.com/docs/webstore/images),
  [privacy answers](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy),
  [privacy rules of 2026](https://developer.chrome.com/blog/cws-policy-updates-2026),
  [Google's names and logos](https://developer.chrome.com/docs/webstore/branding)
