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
  <a href="#what-it-does">What it does</a> ·
  <a href="#private-by-design">Privacy</a> ·
  <a href="#run-it-yourself">Run it yourself</a> ·
  <a href="#inside-the-repository">Code</a> ·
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
| `gmail.modify` | Showing your email, and marking, starring, archiving and deleting it |
| `userinfo.profile` | Your own photo, so you can see which account you are in |
| `identity`, `storage` | Signing in with Google, and remembering your settings |
| `alarms`, `notifications` | Checking for new email every minute, and telling you |
| `sidePanel` | Opening beside the page |
| `gmail.googleapis.com` | The one address it may reach to load and change your email |

Google describes `gmail.modify` as including sending. It is still the smallest permission
that can mark an email as read. The full story is in the
[privacy policy](website/src/pages/privacy.md).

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
Google Cloud step by step, and lists what to do when something goes wrong.

## Inside the repository

| Folder | What is in it | Built with |
| --- | --- | --- |
| [`extension`](extension) | The extension itself | WXT, React, TypeScript, Tailwind CSS, TanStack Query |
| [`website`](website) | Homepage, privacy policy and support page | Astro |
| [`extension/store`](extension/store) | Texts, pictures and a checklist for the Chrome Web Store | |

A few parts worth a look:

- [`lib/lens-map.ts`](extension/lib/lens-map.ts) draws the map that makes the glass bend
  what is behind it.
- [`lib/email-html.ts`](extension/lib/email-html.ts) turns any email into something safe
  to show.
- [`lib/query.ts`](extension/lib/query.ts) turns tabs, filters and what you type into one
  Gmail search.
- [`lib/new-mail.ts`](extension/lib/new-mail.ts) notices new email without loading the
  whole inbox.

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

## License

[MIT](LICENSE) © 2026 Miftah Fentaw

<sub>Gmail and Google Chrome are trademarks of Google LLC. Quick Mail is not made or
endorsed by Google.</sub>
