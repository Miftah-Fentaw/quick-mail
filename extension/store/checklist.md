# Publishing Quick Mail

The text to paste is in [listing.md](listing.md) and the pictures in [images/](images/).
The homepage and privacy policy are in [website](../../website/README.md).

Checked against Google's documentation on 3 December 2026. Links are at the end.

## First: who is it for?

Quick Mail asks to read Gmail, and Google calls that kind of permission **restricted**.
That decides how much work publishing is.

| | Just you and people you know | Anyone |
| --- | --- | --- |
| Google's verification | Not needed | Needed. Google estimates 6 weeks |
| Website with a privacy policy and terms | Needed | Needed |
| Your own domain, verified | Not needed | Needed |
| What people see when signing in | A warning that Google hasn't verified the app | No warning |
| How many people | 100 in total | No limit |

The limit of 100 is for the whole life of the Google Cloud project and can't be reset.
So if you want anyone to use it, finish the verification before you share it widely.

For yourself only, do steps 4.3 and 4.4 and stop there. That ends the weekly sign-ins.

## 1. Put up a website

- [x] Put the website online: <https://quickmail.miftahfentaw.site/>.
- [x] Put the address in `website/src/site.ts` as `url`.
- [ ] Add an `email` there too if people may write to you. Otherwise the support page
      sends them to GitHub.
- [ ] Read `privacy.md` and `terms.md` in `website/src/pages`. They speak in your name.
- [x] Connect a domain of your own. Google wants "a verified domain you own", and people with
      a `vercel.app` address
      [got stuck](https://discuss.google.dev/t/396107) even after Search Console had
      accepted it. In Vercel, go to **Settings** > **Domains**, add an address such as
      `quickmail.miftahfentaw.site`, and make the DNS record it shows where you bought the
      domain. Don't let it redirect, because Google doesn't allow that for the homepage.
- [x] Check that `/`, `/privacy/`, `/terms/` and `/support/` open there.
- [ ] Verify the domain in [Search Console](https://search.google.com/search-console) as a
      **Domain**, with the same Google account as your Google Cloud project.
- [x] Change `url` in `website/src/site.ts` and the addresses in [listing.md](listing.md).

The homepage already has what Google looks for: what Quick Mail does, why it asks for each
permission and a link to the privacy policy, all without signing in.

## 2. Create a developer account

- [ ] [Register](https://chrome.google.com/webstore/devconsole) and pay the one-time
      fee. The email address of the account can't be changed later.
- [ ] Turn on [2-Step Verification](https://myaccount.google.com/signinoptions/two-step-verification)
      for that Google account. The store doesn't let you publish without it.
- [ ] On the **Account** page, fill in the publisher name and a contact email, and click
      the link that Google sends to it. **Everyone can see the contact email** on the
      extension's page, so use one you don't mind sharing. It can be a different one from
      the account's.
- [ ] Say whether you are a trader. The European Union asks for this. A trader offers
      something as part of their business or profession, and has to show a verified name
      and contact details. Only you can answer it.

## 3. Get the final extension ID

The store gives the extension its own ID, and Google sign-in only works for the ID its
client was made for. So upload first, without publishing.

- [ ] Run `npm run zip`. It makes a file in `.output` that ends in
      `-chrome-store.zip`.
- [ ] In the dashboard, click **Add new item** and upload it. **Don't submit it yet.**
- [ ] Copy the **Item ID**, the 32 letters near the top.

Your own copy in `chrome://extensions` keeps its old ID and its old client for now, so it
still works. The one from the store counts as another extension, with its own sign-in and
settings.

## 4. Set up Google for the public

In the [Google Auth platform](https://console.cloud.google.com/auth):

1. [ ] **Clients** > **Create client** > **Chrome Extension**, with the new ID as
       **Item ID**. Put the client ID in a new file, `.env.store.local`, as
       `WXT_GOOGLE_CLIENT_ID`. Only `npm run zip` reads it, and it isn't committed.
2. [ ] Run `npm run zip` again and upload it on the **Package** tab. If the dashboard
       wants a higher version, raise `version` in `package.json`.
3. [ ] **Branding**: name, logo, homepage, privacy policy (`/privacy/`), terms of service
       (`/terms/`), and your domain as authorized domain, without `quickmail.` in front.
       Google needs all of these before it lets you publish. The check of the name and logo
       takes 2 to 3 working days.
4. [ ] **Audience** > **Publish app**. While it says "Testing", only your test users can
       sign in, and only for 7 days at a time.

Only if it is for anyone:

5. [ ] Give your own copy the store's ID, so that you can test and film the real sign-in. In
       the store dashboard, **Package** > **View public key**: copy what is between the BEGIN
       and END lines, without line breaks, to `.env.local` as `WXT_EXTENSION_KEY`, and put the
       store's client ID there too. Run `npm run build`, remove Quick Mail from
       `chrome://extensions` and load `.output/chrome-mv3` again. Once you can sign in, delete
       the old client in **Clients**.
6. [ ] **Data Access**: all five permissions, with the reasons from [listing.md](listing.md).
7. [ ] Record the video described in [listing.md](listing.md) and put it on YouTube as
       **Unlisted**.
8. [ ] **Verification Center**: submit, then answer the emails from Google. The first one is a
       long checklist. The review waits until you reply, and [listing.md](listing.md) has a
       text for that.

Google's pages don't agree about the yearly security assessment.
[One](https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification)
asks for it when an app can reach Gmail data through a server, which Quick Mail doesn't have.
[Another](https://support.google.com/cloud/answer/13465431) asks for it from every app with a
restricted permission. So the reply asks Google to decide.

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
- [ ] **Test instructions**: the text from [listing.md](listing.md). It isn't required, but
      a reviewer who is stopped by the sign-in can't see anything else.
- [ ] Check that step 4.4 is done. While Google says "Testing", the reviewer can't sign in.
- [ ] **Distribution**: free, all regions. Choose **Unlisted** until Google has verified
      Quick Mail. Anyone with the link can then install it, but nobody finds it by
      searching, which keeps you under the 100 people.
- [ ] **Submit for review**.
- [ ] Once Google has verified it, change **Unlisted** to **Public** and submit again.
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
  [the homepage](https://support.google.com/cloud/answer/13807376),
  [name, logo and links](https://support.google.com/cloud/answer/15549049),
  [how long it takes](https://support.google.com/cloud/answer/13463817),
  [testing, publishing and the limit of 100](https://support.google.com/cloud/answer/15549945),
  [personal use](https://support.google.com/cloud/answer/7454865),
  [Gmail permissions](https://developers.google.com/workspace/gmail/api/auth/scopes)
- Chrome Web Store: [publishing](https://developer.chrome.com/docs/webstore/publish),
  [extension ID and key](https://developer.chrome.com/docs/extensions/reference/manifest/key),
  [pictures](https://developer.chrome.com/docs/webstore/images),
  [privacy answers](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy),
  [your account](https://developer.chrome.com/docs/webstore/set-up-account),
  [2-Step Verification](https://developer.chrome.com/docs/webstore/program-policies/two-step-verification),
  [traders](https://developer.chrome.com/docs/webstore/program-policies/trader-disclosure),
  [who can see it](https://developer.chrome.com/docs/webstore/cws-dashboard-distribution),
  [privacy rules of 2026](https://developer.chrome.com/blog/cws-policy-updates-2026),
  [Google's names and logos](https://developer.chrome.com/docs/webstore/branding)
