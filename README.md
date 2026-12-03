<p align="center">
  <img src=".github/assets/banner.webp" alt="Quick Mail. Your Gmail, beside the page you're on. Made by Miftah Fentaw." width="100%">
</p>

<p align="center">
  <a href="https://github.com/Miftah-Fentaw/quick-mail/actions/workflows/check.yml"><img src="https://github.com/Miftah-Fentaw/quick-mail/actions/workflows/check.yml/badge.svg" alt="Check"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0b57d0" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/manifest-V3-0b57d0" alt="Manifest V3">
  <img src="https://img.shields.io/badge/Chrome-125%2B-0b57d0" alt="Chrome 125 or newer">
  <a href="https://www.miftahfentaw.site/"><img src="https://img.shields.io/badge/made%20by-Miftah%20Fentaw-0b57d0" alt="Made by Miftah Fentaw"></a>
</p>

<p align="center">
  <a href="https://quickmail.miftahfentaw.site/"><b>quickmail.miftahfentaw.site</b></a>
</p>

<p align="center">
  <a href="#what-it-does">What it does</a> ·
  <a href="#a-day-with-it">A day with it</a> ·
  <a href="#finding-email">Finding email</a> ·
  <a href="#make-it-yours">Settings</a> ·
  <a href="#private-by-design">Privacy</a>
  <br>
  <a href="#how-it-works">How it works</a> ·
  <a href="#run-it-yourself">Run it yourself</a> ·
  <a href="#inside-the-repository">Code</a> ·
  <a href="#questions">Questions</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

Quick Mail is a Chrome extension that opens your Gmail in the side of the window. Read,
search and tidy your email without losing the page you were on.

<p align="center">
  <img src=".github/assets/beside.webp" alt="Clicking the Quick Mail icon opens a flight booking beside a travel plan, and its reference is copied into the plan." width="100%">
</p>

## What it does

<table>
<tr>
<td width="42%" valign="top">
  <img src=".github/assets/tour.webp" alt="A tour of Quick Mail: opening a newsletter, searching for attachments, archiving three emails at once and switching to the dark theme." width="100%">
</td>
<td valign="top">

**Read**<br>
Inbox, unread, starred, sent, drafts and spam are one click apart. Newsletters keep their
own design, shrunk to fit.

**Find**<br>
Search the way you do in Gmail, with `has:attachment`, `from:ada` or `older_than:1y`.
Filter by sender, date, size or label, and save any search as a tab.

**Tidy**<br>
Mark as read, star, archive, delete or report spam, for one email or fifty. Undo is one
click away.

**Know**<br>
The icon shows how many are unread. Notifications cover all new email, only Primary, or
nothing.

**Yours**<br>
Light and dark themes, tabs in the order you like, and a side panel or a small popup.

**What it leaves to Gmail**<br>
Writing. Compose, reply and forward open Gmail, and Quick Mail never sends anything.

</td>
</tr>
</table>

<table>
<tr>
<td align="center" width="25%"><img src="website/src/assets/panel/search.webp" alt="Search results for has:attachment" width="100%"><br><sub>Search like in Gmail</sub></td>
<td align="center" width="25%"><img src="website/src/assets/panel/tidy.webp" alt="Three emails picked, with a bar of actions" width="100%"><br><sub>Pick many, act once</sub></td>
<td align="center" width="25%"><img src="website/src/assets/panel/settings.webp" alt="Settings with a list of tabs to reorder" width="100%"><br><sub>Make it yours</sub></td>
<td align="center" width="25%"><img src="website/src/assets/panel/inbox-dark.webp" alt="The inbox in the dark theme" width="100%"><br><sub>Easy on the eyes</sub></td>
</tr>
</table>

<sub>The pictures show the real extension with a made-up mailbox.</sub>

## A day with it

<table>
<tr>
<td align="center" width="25%"><img src="website/src/assets/panel/day-morning.webp" alt="The inbox at 8:52 in the morning, with the unread email in bold" width="100%"></td>
<td align="center" width="25%"><img src="website/src/assets/panel/day-invoice.webp" alt="An invoice for 42 dollars, open in Quick Mail" width="100%"></td>
<td align="center" width="25%"><img src="website/src/assets/panel/day-undo.webp" alt="The inbox with the notice “3 archived” and a button to undo it" width="100%"></td>
<td align="center" width="25%"><img src="website/src/assets/panel/day-night.webp" alt="The dark theme with the words “You’re all caught up”" width="100%"></td>
</tr>
<tr>
<td valign="top"><b>8:52 AM</b><br>Skim the night's email beside your calendar.</td>
<td valign="top"><b>11:52 AM</b><br>In a call, type "invoice" and read out the amount.</td>
<td valign="top"><b>3:52 PM</b><br>Archive what you are done with. One too many? Undo.</td>
<td valign="top"><b>11:52 PM</b><br>Nothing is waiting, and Gmail on your phone agrees.</td>
</tr>
</table>

## Finding email

Type in the search box the way you do in Gmail. Quick Mail suggests the operators while
you type, and Gmail does the searching. It looks in the tab you are in, so start from
**All mail** to search everything.

| Type this | To find |
| --- | --- |
| `from:ada has:attachment` | What Ada sent with a file |
| `filename:pdf newer_than:1m` | PDFs from the past month |
| `larger:10M older_than:1y` | Big, old email that fills up your storage |
| `is:unread category:promotions` | Offers you never opened |
| `subject:(lisbon OR porto) -is:starred` | Either word in the subject, without a star |
| `label:receipts after:2026/01/01` | This year's receipts |
| `in:anywhere refund` | The word "refund", also in spam and trash |

Don't want to remember any of that? The **Filters** button has the same things to click:
sender, recipient, subject, words to include or leave out, read or unread, starred,
important, kind of attachment, date, size, category and label.

Found a search you keep repeating? **Save as tab** gives it a name and a place in the tab
bar, next to your inbox.

### Keys

| Key | What it does |
| --- | --- |
| <kbd>/</kbd> | Jump to the search box |
| <kbd>↑</kbd> <kbd>↓</kbd> <kbd>Enter</kbd> | Pick a suggestion while searching |
| <kbd>Esc</kbd> | One step back: close the email, stop selecting or clear the search |
| <kbd>↑</kbd> <kbd>↓</kbd> | Move a tab, on its handle in the settings |

You can reach everything else with <kbd>Tab</kbd>.

## Make it yours

Click your photo to open the settings.

| Setting | Choices | At first |
| --- | --- | --- |
| Tabs | Any order you like. All mail and Unread stay in front | Inbox, Starred, Sent, Drafts, Spam |
| Notifications | All email, Primary only, off | All email |
| Pop-up for one-time codes | On, off | On |
| Unread number on the icon | On, off | On |
| Opens on | Any of the seven built-in tabs | Inbox |
| Sender icons, message previews, group by date | On, off | On |
| Always show pictures | On, off | Off, so senders don't know you opened their email |
| Theme | Light, dark, auto | Light |
| Glass effect | On, off | On |
| Fill the right side | Side panel, or a small popup under the icon | Side panel |

## Private by design

Your email goes straight from Google to your browser. There is no server in between, so
there is nothing that could collect it.

```mermaid
flowchart LR
  G["Gmail"] <-->|"your email"| Q["Quick Mail<br>in your browser"]
  S["Websites of senders"] -.->|"pictures, only if you ask"| Q
```

- **No tracking, no ads, no analytics.** Requests go to Google and nowhere else, except
  for pictures inside email when you choose to show them.
- **Senders can't see that you opened their email.** Pictures from the web stay hidden
  until you click **Show pictures**, and tracking pixels are removed.
- **Email can't run code.** HTML is cleaned with DOMPurify and shown in a locked frame.
- **Email is never written to disk.** Lists stay in memory until you close Chrome or sign
  out. Only your settings and your own address are saved.

It asks for as little as it can:

| Permission | What it is for |
| --- | --- |
| `gmail.messages.readonly` | Showing and searching your email, and noticing new email |
| `gmail.messages.modify` | Marking, starring and archiving it, and moving it to spam or the trash |
| `gmail.labels.readonly` | The unread number, and filtering by your labels |
| `userinfo.email`, `userinfo.profile` | Your own address and photo, so you can see which account you are in |
| `identity`, `storage` | Signing in with Google, and remembering your settings |
| `alarms`, `notifications` | Checking for new email every minute, and telling you |
| `sidePanel` | Opening beside the page |
| `gmail.googleapis.com` | The one address it may reach to load and change your email |

None of them allows sending email or deleting it permanently. The full story is in the
[privacy policy](https://quickmail.miftahfentaw.site/privacy/).

## How it works

There is no server, so everything happens in three places: the window you see, a small
service worker in the background, and Gmail.

### It opens with your email already there

The first page of the lists you looked at last is kept in the browser's memory. When you
open Quick Mail, that shows at once while the newest email loads behind it. Email comes in
15 at a time as you scroll, and what was just loaded for one tab is reused in the next.

### It shows a change before Gmail has made it

Archiving should feel like putting something away, not like sending a form. So the list
changes the moment you click, and changes back if Gmail says no.

```mermaid
sequenceDiagram
  participant You
  participant Q as Quick Mail
  participant G as Gmail
  You->>Q: Archive three emails
  Q-->>You: They leave the list, with Undo below
  Q->>G: Take away the inbox label
  alt Gmail did it
    G-->>Q: Done
  else Something went wrong
    G-->>Q: Error
    Q-->>You: They come back, and you read why
  end
  Q->>G: Is the list still right?
```

In Gmail, read, starred, archived, spam and trash are all labels. Every action is a list of
labels to add and to remove, and undo puts back exactly the ones each email had.

### It notices new email without reading the inbox

```mermaid
flowchart LR
  A["Every minute"] --> B["How many are<br>unread?"]
  B --> C["The number<br>on the icon"]
  A --> D["What changed<br>since last time?"]
  D -->|"nothing"| E["Done"]
  D -->|"new email"| F["Still unread, and<br>wanted?"]
  F --> G["One notification"]
```

Gmail keeps a log of changes, and Quick Mail remembers how far it has read. Most minutes
that means two tiny requests. Ten new emails give you one notification, not ten, and
starting Chrome doesn't announce everything that came in overnight.

### It treats every email as a stranger

An email is a web page that someone else wrote. Before you see it, it goes through three
layers, and each one is enough to stop a script.

| Layer | What it does |
| --- | --- |
| Cleaning | DOMPurify removes scripts and forms. Tracking pixels go too, and pointing at a link shows where it really leads |
| A strict policy | The email may not load anything. With **Show pictures**, it may load pictures and nothing else |
| A locked frame | The email sits in a frame that can't run scripts, apart from the rest of the app |

### The glass really bends light

Most glass on the web is a blur. Here, the rim also bends what scrolls behind it, like a
thick piece of glass. Quick Mail draws a small picture for each button, in which the
colours say how far every pixel has to move, and an SVG filter does the moving. It is
[45 lines](extension/lib/lens-map.ts), and you can turn it off.

## Run it yourself

Quick Mail is on its way to the Chrome Web Store. Until then you can build it, with your
own Google sign-in. That takes about ten minutes, once.

You need Google Chrome 125 or newer and [Node.js](https://nodejs.org) 22.23.4 or newer.

```bash
git clone https://github.com/Miftah-Fentaw/quick-mail.git
cd quick-mail/extension
npm install
npm run key
```

Then follow [Connect to Gmail](extension/README.md#connect-to-gmail). It walks you through
Google Cloud step by step, and lists
[what to do when something goes wrong](extension/README.md#if-something-goes-wrong).

Once it runs, these are the commands you need. They go in `extension`:

| Command | What it does |
| --- | --- |
| `npm run dev` | Builds it again each time you save, in `.output/chrome-mv3-dev` |
| `npm run compile` | Checks the types |
| `npm run build` | Makes the version to use, in `.output/chrome-mv3` |
| `npm run zip` | Packs it for the Chrome Web Store |
| `npm run images` | Makes the icons and the splash again from the files in `assets`. Needs ffmpeg |

The website needs no setup. Run `npm install` and `npm run dev` in `website`.

## Inside the repository

| Folder | What is in it | Built with |
| --- | --- | --- |
| [`extension`](extension) | The extension itself | WXT, React, TypeScript, Tailwind CSS, TanStack Query |
| [`website`](website) | Homepage, privacy policy, terms and support page | Astro |
| [`extension/store`](extension/store) | Texts, pictures and a checklist for the Chrome Web Store | |

<details>
<summary><b>The folders, one by one</b></summary>

```
quick-mail
├── extension
│   ├── entrypoints
│   │   ├── background.ts    signing in, and checking for new email
│   │   ├── popup            the app, its colours and the glass
│   │   └── sidepanel        the same app, as tall as the window
│   ├── components           what you see
│   ├── hooks                data, settings and what is open
│   ├── lib                  Gmail, signing in, searching, showing email safely
│   ├── public               icons, logo and splash
│   ├── scripts              makes the extension's key and the pictures
│   └── store                everything for the Chrome Web Store
├── website
│   └── src
│       ├── pages            homepage, privacy policy, terms and support
│       ├── components       the parts of the homepage
│       ├── scripts          starts the animations, and bends the menu's glass
│       └── site.ts          the domain, the store link and the author
└── .github                  checks, issue forms and the pictures in this file
```

</details>

A few parts worth a look:

- [`lib/lens-map.ts`](extension/lib/lens-map.ts) draws the map that makes the glass bend
  what is behind it.
- [`lib/email-html.ts`](extension/lib/email-html.ts) turns any email into something safe
  to show.
- [`lib/query.ts`](extension/lib/query.ts) turns tabs, filters and what you type into one
  Gmail search.
- [`lib/new-mail.ts`](extension/lib/new-mail.ts) notices new email without loading the
  whole inbox.

## What it doesn't do

Some of these are choices, and some are limits of Gmail or Chrome.

- **Writing email.** Compose, reply, forward and drafts open Gmail. That way, Quick Mail
  never has to send anything in your name.
- **Deleting for good.** Delete moves email to the trash, where Gmail keeps it for 30 days.
- **Opening attachments.** You see their names and sizes. A click opens the email in Gmail.
- **Several accounts at once.** It uses the Google account of your Chrome profile. Each
  profile has its own Quick Mail.
- **Other browsers.** Signing in goes through Google Chrome itself.
- **Instant notifications.** Those need a server. Without one, new email takes up to about
  a minute.

## Questions

<details>
<summary><b>Is it free?</b></summary>

Yes. There are no ads and no paid version, and the code is open under the MIT license.

</details>

<details>
<summary><b>Can it send email in my name?</b></summary>

No. It doesn't ask Google for permission to send. The permissions are in
[`wxt.config.ts`](extension/wxt.config.ts), and the only file that talks to Gmail is
[`lib/gmail.ts`](extension/lib/gmail.ts), so you can check.

</details>

<details>
<summary><b>Does it change my mailbox?</b></summary>

Opening an email marks it as read, as in Gmail. Everything else happens only when you
click, and shows up in Gmail on all your devices.

</details>

<details>
<summary><b>What happens without internet?</b></summary>

The last lists you loaded stay until you close Chrome, with a notice that you are offline.
Changes need a connection. If you try one, you are told that nothing was changed.

</details>

<details>
<summary><b>It asks me to sign in every week. Why?</b></summary>

That is Google's rule for apps in testing, which includes the one you build yourself.
[Here is how to lift it](extension/README.md#if-something-goes-wrong).

</details>

<details>
<summary><b>How do I get rid of it?</b></summary>

Sign out in the settings and remove it from Chrome. To take away its access too, go to
[your Google account](https://myaccount.google.com/connections).

</details>

## What's next

- [x] Reading, searching, filtering and tidying
- [x] Notifications and the unread number
- [x] Side panel and popup, light and dark
- [x] [Website](https://quickmail.miftahfentaw.site/) with a privacy policy
- [ ] Google's verification, so that anyone can sign in without a warning
- [ ] The Chrome Web Store

Missing something?
[Share your idea](https://github.com/Miftah-Fentaw/quick-mail/issues/new/choose).

## Contributing

Bug reports, ideas and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) has
the setup and the few rules that keep Quick Mail private. What changed is in the
[changelog](CHANGELOG.md).

Found a security problem? Please [report it privately](SECURITY.md).

## Made by

<table>
<tr>
<td><a href="https://github.com/Miftah-Fentaw"><img src="https://github.com/Miftah-Fentaw.png?size=160" alt="Miftah Fentaw" width="80"></a></td>
<td>
  <b>Miftah Fentaw</b><br>
  Full-stack software engineer<br>
  <a href="https://www.miftahfentaw.site/">Website</a> · <a href="https://github.com/Miftah-Fentaw">GitHub</a>
</td>
</tr>
</table>

If Quick Mail is useful to you, a star helps others find it.

It stands on the work of others: [WXT](https://wxt.dev),
[React](https://react.dev), [TanStack Query](https://tanstack.com/query),
[Tailwind CSS](https://tailwindcss.com), [DOMPurify](https://github.com/cure53/DOMPurify),
[Lucide](https://lucide.dev), [Astro](https://astro.build) and
[Inter](https://rsms.me/inter/). Thank you.

## License

[MIT](LICENSE) © 2026 Miftah Fentaw

<sub>Gmail and Google Chrome are trademarks of Google LLC. Quick Mail is not made or
endorsed by Google.</sub>

<p align="center">
  <img src=".github/assets/closing.webp" alt="Quick Mail in big letters, with an envelope that hops from one i to the other" width="100%">
</p>
