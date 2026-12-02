# Contributing to Quick Mail

Thank you for helping. Small fixes can go straight to a pull request. For anything bigger,
please [open an issue](https://github.com/Miftah-Fentaw/quick-mail/issues/new/choose)
first, so we can agree on it before you spend your time.

## Rules that don't bend

People trust Quick Mail with their email. A change can't be merged if it:

1. **Asks for more access.** No new Google permissions or Chrome permissions without an
   issue that shows there is no other way. A new Google permission also makes everyone
   sign in again and sends the app back to Google for approval.
2. **Talks to anyone but Google.** No servers, analytics, error tracking or outside fonts.
   Pictures inside email are the one exception, and only when the reader asks.
3. **Logs email.** No subjects, senders, text or tokens in the console or in storage that
   outlives the browser session.
4. **Sends or permanently deletes email.** Writing belongs to Gmail. Deleting means moving
   to the trash.

## Set up

You need Node.js 22.23.4 or newer.

**The extension** needs Google Chrome and your own Google sign-in. Follow
[Connect to Gmail](extension/README.md#connect-to-gmail) once, then:

```bash
cd extension
npm run dev
```

Load `extension/.output/chrome-mv3-dev` in `chrome://extensions`. It rebuilds when you
save.

**The website** needs nothing else:

```bash
cd website
npm install
npm run dev
```

## Where things go

The [extension README](extension/README.md#structure) explains every folder. In short:
talking to Google lives in `lib/`, state in `hooks/` and what you see in `components/`.
Components never call the Gmail API themselves.

## Before you open a pull request

GitHub runs these too:

```bash
cd extension && npm run compile && npm run build
```

```bash
cd website && npm run build
```

There are no automated tests, so please try your change by hand:

- in the side panel and in the popup
- in the light and the dark theme
- with the keyboard only
- with **Reduce motion** turned on, if something moves
- offline, if it loads something

Pull requests with a picture or a short recording get reviewed faster. **Use a test
account or blur it. Never post real email.**

## Style

- Match the code around you. TypeScript is strict, and `any` needs a good reason.
- Write comments for what the code can't say: why, not what.
- Keep text in the app short and plain. Say what happens, not how it works.
- One subject per pull request, with a title like "Keep the search when switching tabs".

By contributing you agree that your work is shared under the [MIT license](LICENSE), and
to be kind to each other, as in the [code of conduct](CODE_OF_CONDUCT.md).

Thank you,<br>
[Miftah Fentaw](https://www.miftahfentaw.site/)
