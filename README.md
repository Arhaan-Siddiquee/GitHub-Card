# Orbit Press

A GitHub profile editor with a self-contained animated SVG. The editor and Netlify function use the same renderer. The original profile and galaxy cards are still available.

[Open the studio](https://gitcommitcard.netlify.app/) · [Preview a card](https://gitcommitcard.netlify.app/api?card=atlas&user=Arhaan-Siddiquee)

1. Enter a GitHub username and an optional LeetCode handle. Select **Load profile**.
2. The initial map follows pinned repositories, falling back to recent public work. Select a planet or drag it. Use arrow keys for small moves and Shift + arrow for larger moves. The first change saves a fixed list of up to six names in the URL. **Use GitHub pins** restores automatic selection.
3. Edit the bio and the language strip finish. The language strip reports the top four by bytes from the top twelve languages per repository, across up to 100 recently pushed public non-forks. The displayed percentages need not sum to 100.
4. Choose **README.md · text over the galaxy** to use the Markdown block in your public profile README, **native text** for a right-aligned image, or **Editor** to edit the whole image here.
5. Click **Create live link** once and back up the **private edit link**. Only paste the public snippet from **Copy README** into GitHub. The browser remembers the last card via **Resume live card**. Use your private link on another device. Anyone holding it can edit your card. Losing both the key and the browser data means creating a new link.
6. Reopen the live card to change it. Wait for **Saved · live**. The website updates the same image without writing to GitHub. Markdown layout changes such as switching to a right-aligned image need a different embed. GitHub may cache images.
7. **Get card** without creating a live link exports a snapshot URL. **Download SVG** saves a local copy.

## Public wallpaper

[Open the public reader](https://gitcommitcard.netlify.app/wall?user=Arhaan-Siddiquee). The reader shows selectable, linked Markdown over a galaxy. It refreshes from the public profile repository's root README.md. No fixed bio fields are required. Use `/wall?user=USERNAME` or `/wall?live=PUBLIC_CARD_ID` to follow saved planet settings. Never share an editor URL containing an edit key.

The reader supports headings, lists, tables, blockquotes, code, links and images. The first horizontal rule starts the full-width section. It removes the previous Orbit Press picture from the reader to avoid duplicating the graphic. Other raw HTML support is limited. This page runs outside github.com.

## Editing in README.md

For a full-width card, copy the entire snippet including the hidden `orbit:bio` comment. Update the heading, two paragraphs, up to three bullets, comma-separated stack and sign-off in that comment, then commit. The renderer reads the public `USERNAME/USERNAME` repository's root `README.md` from its default branch. If the block is missing or inaccessible, the editor's saved bio is the fallback. The comment is public. Never include private details. The text is rendered inside an SVG and is not ordinary interactive Markdown. Keep contact links below it.

For native Markdown, replace only the previous picture with the right-aligned image. Your existing text and links remain normal GitHub content.

## Run

Set GH_TOKEN in Netlify's server-side functions environment with read access to public GitHub data. The static site needs no build step or client token. Run `npm install` for the Netlify Blobs dependency. Live designs use a site-wide store, a public ID derived from a random 256-bit edit key, and conditional writes. Use Netlify Dev locally and Node 20 or newer for tests.

```sh
node --test test/*.mjs
netlify dev
```

The new endpoints use /api?card=atlas&user=USERNAME and /api?card=data&user=USERNAME. Add layout=compact for the mobile version, ink=1 for dark paper or motion=0 to disable movement. Use the studio to encode custom text and planet parameters. GitHub and the CDN can cache images. The optional LeetCode statistic disappears when unavailable.
