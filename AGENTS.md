# Quick Mail, for coding agents

A Chrome extension that shows Gmail in the side panel, made by Miftah Fentaw.

- `extension/`: WXT (Manifest V3), React 19, TypeScript, Tailwind CSS 4, TanStack Query 5
- `website/`: Astro, light mode only. It has its own [AGENTS.md](website/AGENTS.md)

Each folder has its own `package.json`. There is none at the root.

## Never

- Add or change OAuth scopes or Chrome permissions on your own. It forces everyone to sign
  in again and restarts Google's verification.
- Send a request to anyone but Google. No analytics, error tracking or outside fonts.
- Log or store email content, addresses or tokens. Lists live in `chrome.storage.session`,
  which is memory. Only settings go in `chrome.storage.local`.
- Build sending, composing or permanent deletion. Those open Gmail, through
  `lib/gmail-links.ts`.
- Show email HTML any other way than through `prepareEmailHtml` in `lib/email-html.ts` and
  `components/EmailFrame.tsx`.
- Overwrite or commit `extension/.env.local`. It holds someone's own client ID and key.

## Check your work

```bash
cd extension && npm run compile && npm run build
cd website && npm run build
```

There are no automated tests. Say what you could not try with a real Gmail account.

## Where things go

- `lib/gmail.ts` is the only file that calls the Gmail API, and `lib/auth.ts` the only one
  that asks for tokens.
- Data and state live in `hooks/`. Components get them from there.
- Changes to email go through `hooks/useMailActions.tsx`, which shows them at once and
  takes them back if Google refuses.
- Colours and the glass are in `entrypoints/popup/style.css`. The popup and the side panel
  are the same app.

## Worth knowing

- Service workers stop at any time. Keep nothing in variables in `background.ts` that has
  to survive.
- A document keeps its first Content Security Policy, so `EmailFrame` gets a new `key` when
  its HTML changes.
- On the website, animations stay off with reduced motion, and everything shows its last
  frame without JavaScript. `cssMinify` is off because the minifier breaks
  `animation-timeline`, so check the result of `npm run build`, not only `npm run dev`.
- Pictures of the app use a made-up mailbox. Never put real email in the repository.

## Style

- Plain words in the interface, and comments that explain why.
- Match the code around you.
- New behaviour also goes in `CHANGELOG.md`. New use of data also goes in
  `website/src/pages/privacy.md`.
