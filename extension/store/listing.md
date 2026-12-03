# What to paste where

## Store listing

**Name:** Quick Mail (comes from the package)

**Summary:** Read, search, filter and tidy your Gmail from the toolbar. (comes from the
package)

**Category:** Communication

**Language:** English

**Description:**

> Quick Mail puts your Gmail™ beside the page you're on. Check what came in, deal with
> it and carry on, without switching tabs.
>
> READ
> • Your inbox, unread, starred, sent, drafts and spam, one click apart
> • Newsletters with their own design, shrunk to fit
> • Your last email shows at once, then refreshes
>
> FIND
> • Search the way you do in Gmail, such as has:attachment or from:ada
> • Filter by sender, date, size, label and more
> • Save any search as a tab
>
> TIDY
> • Mark as read, star, archive, delete or report spam
> • Pick many emails and do it once
> • Undo if you change your mind
>
> KNOW
> • The number of unread emails on the icon
> • Notifications for all new email, only Primary, or none
>
> YOURS
> • Fills the right side of the window, or opens as a small popup
> • Light and dark themes
> • Tabs in the order you like
>
> PRIVATE
> • Your email goes straight from Google to your browser. There is no server in between,
>   and no tracking or ads
> • Pictures from the web stay hidden until you ask, so senders can't see that you opened
>   their email
>
> Writing and replying open Gmail in a new tab. Quick Mail never sends email.
>
> Works in Google Chrome, with the Google account of your Chrome profile.
>
> Made by Miftah Fentaw. The code is open: github.com/Miftah-Fentaw/quick-mail
>
> Gmail and Google Chrome are trademarks of Google LLC. Quick Mail is not made or
> endorsed by Google.

**Pictures:** `public/icon/128.png`, the five `images/screenshot-*.png`,
`images/promo-small.png` and `images/promo-marquee.png`. They show the real app with a
made-up mailbox.

**Homepage:** https://quickmail.miftahfentaw.site/

**Support:** https://quickmail.miftahfentaw.site/support/

## Privacy practices

**Single purpose:**

> Quick Mail lets people read, search and organise their own Gmail from the browser
> toolbar.

**Why each permission is needed:**

| Permission | Reason |
| --- | --- |
| `identity` | Signs the user in with Google, so the extension can show their Gmail. |
| `storage` | Keeps the user's settings and saved tabs, and the last loaded email lists in memory so they show at once. |
| `alarms` | Checks for new email once a minute, to update the unread number and show notifications. |
| `notifications` | Tells the user about new email. They can limit this or turn it off. |
| `sidePanel` | Shows the mailbox beside the current page. |
| `https://gmail.googleapis.com/*` | The Gmail API, where the user's email is loaded and changed. |

**Remote code:** No, I am not using remote code.

**Data usage.** Tick these three. The store counts data that stays on the user's computer
too.

- Personally identifiable information: the user's email address and photo
- Authentication information: the Google sign-in, which Chrome manages
- Personal communications: the user's email

**Certify** all the statements below that. They are true: no data is sold or passed on,
used for anything else, or used for credit.

**Privacy policy:** https://quickmail.miftahfentaw.site/privacy/

## Test instructions

> No special account is needed. Any Google account with Gmail works.
>
> 1. Use Google Chrome, signed in to a profile with a Google account.
> 2. Click the Quick Mail icon. The side panel opens. Click "Sign in with Google" and allow
>    everything it asks for.
> 3. If Google says it hasn't verified the app, click "Advanced" and continue. Google's
>    verification isn't finished yet.
> 4. The inbox appears. Open an email, search for one, and use the buttons to star, archive
>    or delete it. "Undo" takes it back.
>
> Compose and reply open Gmail in a new tab. The extension never sends email.

Leave out step 3 once Google has verified it.

## Google verification

**Scopes.** These five and no others, because Google compares them with what the app asks for:

- `https://www.googleapis.com/auth/gmail.messages.readonly`
- `https://www.googleapis.com/auth/gmail.messages.modify`
- `https://www.googleapis.com/auth/gmail.labels.readonly`
- `https://www.googleapis.com/auth/userinfo.email`
- `https://www.googleapis.com/auth/userinfo.profile`

Take `gmail.modify` away there. Quick Mail no longer uses it.

**What features will you use?** Email client. If there is also one for productivity, choose
that too: Google's [rules](https://developers.google.com/workspace/workspace-api-user-data-developer-policy)
describe an email client as one that sends email, and Quick Mail leaves that to Gmail.

**Why the three Gmail scopes:**

> Quick Mail shows the user's own Gmail in Chrome's side panel, so they can deal with email
> without leaving the page they are on. gmail.messages.readonly: list, search and show email,
> notify about new email, and find one-time codes in it on the user's computer.
> gmail.metadata can't search or show the text. gmail.messages.modify: mark email as read or
> unread, star it, archive it, move it to the inbox, report it as spam and move it to the
> trash, when the user asks. No read-only scope can do that. gmail.labels.readonly: show the
> number of unread emails and filter by the user's labels. We don't use gmail.modify, because
> it also allows sending. Quick Mail can't send email or delete it permanently. Writing and
> replying open Gmail. Data goes directly between Google and the user's browser. There is no
> server.

**Why `userinfo.email` and `userinfo.profile`:**

> Shows the user's own address and Google photo, so they can see which account they are using,
> and opens the right account in Gmail.

**The video.** Google wants to see the whole sign-in and every use of the data, in
English. Say or write on the screen what you are doing. Three or four minutes is enough:

1. Show your homepage and the extension's page in `chrome://extensions`, with its ID.
2. Click **Sign in with Google**. Show the warning that Google hasn't verified the app, and
   the whole consent screen in English, with the name Quick Mail. If it says **Show all
   services**, click that, and stay on it until every permission can be read. Google also
   wants to see the client ID in the address bar of that window. If Chrome shows none, show
   the client ID in Google Cloud instead.
3. Show the inbox, open an email and search for one. Show in Gmail that the email you opened
   is now read.
4. Keep Gmail open beside Quick Mail. Mark an email as unread, star it, archive it, move it
   back to the inbox, report one as spam and delete one. **Show each change in Gmail**, not
   only one of them. Google asks for this for everything that changes an account. For the
   last one, open the trash in Gmail and say that Quick Mail never deletes permanently.
5. Send yourself an email with a one-time code, and one without. Show the small window with
   the code, the notification and the number on the icon.
6. Click **Reply** and show that it opens Gmail. Say that Quick Mail can't send email.
7. Open the settings and point out the photo and the link to the privacy policy.
8. Sign out.

The video has to show every client in the Google Cloud project. So use the store's client for
your own copy too, as in step 4.5 of [checklist.md](checklist.md), and delete the old one first.
Use an account without private email, or one you don't mind showing.

## Reply to Google's checklist

Google answers a submission with a long checklist and waits until you reply to that email.
Replace what is between [ ] and only send it once all of it is true:

- The new privacy policy is online.
- The video shows everything above, and its link is also in Google Cloud.
- **Data Access** in Google Cloud has the same permissions as `wxt.config.ts`.
- The store has the version of Quick Mail that asks for these permissions.
- The store's page is set to **Unlisted**.

> Hello,
>
> Thank you for the checklist. I have gone through it for [project ID] and confirm the
> following.
>
> **What it is.** Quick Mail is a Chrome extension that shows the user's own Gmail in Chrome's
> side panel, so they can read, search and organise email without leaving the page they are on.
> It enhances the email experience for productivity purposes. Writing and replying open Gmail.
>
> **Scopes.** I have replaced gmail.modify with narrower scopes, so Quick Mail no longer has
> access to sending email. The app, the Cloud Console and the video now have the same five
> scopes:
>
> - gmail.messages.readonly, to show and search email, to notify about new email and to find
>   one-time codes in it. gmail.metadata can't search or show the text of email.
> - gmail.messages.modify, to mark email as read or unread, star it, archive it, move it to the
>   inbox, report it as spam and move it to the trash, when the user asks. Read-only scopes
>   can't do that.
> - gmail.labels.readonly, to show the number of unread emails and to filter by the user's
>   labels.
> - userinfo.email and userinfo.profile, to show the user's own address and Google photo.
>
> **Demo video.** [link]. It is unlisted. It shows the whole consent screen with all scopes,
> every feature that uses them, and each change in the user's Gmail account.
>
> **Testing.** No test account, payment or phone number is needed. Any Google account with
> Gmail works:
>
> 1. In Google Chrome, open [store link] and click "Add to Chrome".
> 2. Click the Quick Mail icon in the toolbar. It may be behind the puzzle piece.
> 3. Click "Sign in with Google" and allow everything it asks for. The inbox
>    appears.
>
> The store's page is unlisted until verification is finished.
>
> **Privacy policy.** https://quickmail.miftahfentaw.site/privacy/ says what is accessed, how
> it is used, who receives something, how it is protected, and how long it is kept and how to
> delete it. It is linked from the homepage and, in the extension, from the sign-in screen and
> the settings.
>
> **Limited Use and AI.** Google user data is only used for the features the user sees. It is
> not sold, and not used for advertising or lending. Quick Mail has no AI or machine learning
> models, and sends nothing to an AI service.
>
> **Security assessment.** Quick Mail has no server. The extension loads email directly from
> gmail.googleapis.com into the user's browser and keeps it in memory. It never passes through
> a server of mine or of anyone else. Your documentation asks for an assessment when an app can
> access restricted data from or through a third-party server. Please confirm whether Quick
> Mail needs one.
>
> Kind regards,
> Miftah Fentaw
