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
>    both permissions.
> 3. If Google says it hasn't verified the app, click "Advanced" and continue. Google's
>    verification isn't finished yet.
> 4. The inbox appears. Open an email, search for one, and use the buttons to star, archive
>    or delete it. "Undo" takes it back.
>
> Compose and reply open Gmail in a new tab. The extension never sends email.

Leave out step 3 once Google has verified it.

## Google verification

**Scopes.** These two and no others, because Google compares them with what the app asks for:

- `https://www.googleapis.com/auth/gmail.modify`
- `https://www.googleapis.com/auth/userinfo.profile`

**What features will you use?** Email client.

**Why `gmail.modify`:**

> Quick Mail is an email client in the browser's side panel. It lists, searches and
> shows the user's email, and lets them mark it as read or unread, star it, archive it,
> move it to the inbox, report it as spam and move it to the trash. All of these change
> labels, which needs gmail.modify. gmail.readonly can't change labels. gmail.labels can
> only manage the labels themselves, not put them on email. gmail.metadata can't show the
> text of an email or search. Quick Mail never sends email or deletes it permanently.
> Data goes directly between Google and the user's browser. There is no server.

**Why `userinfo.profile`:**

> Shows the user's own Google photo, so they can see which account they are using.

**The video.** Google wants to see the whole sign-in and every use of the data, in
English. About two minutes is enough:

1. Show your homepage and the extension's page in `chrome://extensions`, with its ID.
2. Click **Sign in with Google**. Show the warning that Google hasn't verified the app, and
   the whole consent screen, with the name Quick Mail and both permissions. Google also
   wants to see the client ID in the address bar of that window. If Chrome shows none, show
   the client ID in Google Cloud instead.
3. Show the inbox, open an email and search for one.
4. Mark an email as unread, star it, archive it, undo that, report spam and delete one.
   Show one of these changes in Gmail.
5. Open the settings and point out the photo.
6. Sign out.

The video has to show every client in the Google Cloud project. So use the store's client for
your own copy too, as in step 4.5 of [checklist.md](checklist.md), and delete the old one first.
Use an account without private email, or one you don't mind showing.
