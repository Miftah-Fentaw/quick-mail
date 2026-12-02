# Quick Mail website

The homepage, privacy policy, terms and support page, at
[quickmail.miftahfentaw.site](https://quickmail.miftahfentaw.site/). Built with Astro, light mode only.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # the finished site, in dist/
```

## Settings

They are in [src/site.ts](src/site.ts):

| Setting | What it changes |
| --- | --- |
| `url` | The address of the website. Search engines and shared links need it. |
| `storeUrl` | The Chrome Web Store page. Until it is set, the homepage says "Coming to the Chrome Web Store" instead of "Add to Chrome". |
| `email` | Optional. Shown on the support page, next to the link to GitHub. |
| `author` | Your name, website and GitHub, shown on every page. Already filled in. |

It is on Vercel, but `dist/` works on any host for static sites. Most can build it from the
repository: the folder is `website`, the command `npm run build` and the output `dist`.

## Structure

- `src/pages/`: the four pages. Update the date at the top of `privacy.md` and `terms.md`
  when you change them
- `src/components/`: the header, the footer and the parts of the homepage
- `src/styles/global.css`: colours, the glass and the buttons
- `src/scripts/lens.ts`: bends what is behind the menu, like the glass in the extension
- `src/scripts/motion.ts`: starts the animations when they come into view. With reduced
  motion turned on, or without JavaScript, everything shows its last frame
- `src/assets/panel/`: pictures and a clip of the real extension with a made-up mailbox
- `public/social.png`: shown when someone shares a link

Nothing loads from other websites. The Inter font comes from this site, and there are no
cookies or analytics.
