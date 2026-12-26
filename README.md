# Orbit Press

A GitHub profile-card studio with an additional **Lo-Fi Bento Patch Grid** mode. Open the [Bento Studio](https://gitcommitcard.netlify.app/bento.html) to fetch up to twelve public repositories, edit their display names and short descriptions, preview the SVG, and copy a README-ready embed. The bento image is served from the same `/api` endpoint and uses the existing server-side GitHub data connection.

<a href="https://gitcommitcard.netlify.app/wall?live=3647bbdd7045650600cbbdf2c15937f901d7e3ba">
  <picture>
    <source media="(max-width: 700px)" srcset="https://gitcommitcard.netlify.app/api?live=3647bbdd7045650600cbbdf2c15937f901d7e3ba&amp;text=markdown&amp;layout=compact">
    <img width="100%" alt="Arhaan Siddiquee — CS undergrad at SRMIST, building backend systems, developer tools and interfaces" src="https://gitcommitcard.netlify.app/api?live=3647bbdd7045650600cbbdf2c15937f901d7e3ba&amp;text=markdown">
  </picture>
</a>

A GitHub profile editor with a self-contained animated SVG. The editor and Netlify function use the same renderer. The original profile and galaxy cards are still available.

[Open the studio](https://gitcommitcard.netlify.app/) · [Preview a card](https://gitcommitcard.netlify.app/api?card=atlas&user=Arhaan-Siddiquee)

1. Enter a GitHub username and an optional LeetCode handle. Select **Load profile**.
2. The initial map follows pinned repositories, falling back to recent public work. Select a planet or drag it. Use arrow keys for small moves and Shift + arrow for larger moves. The first change saves a fixed list of up to six names in the URL. **Use GitHub pins** restores automatic selection.
3. Edit the bio and the language strip finish. The language strip reports the top four by bytes from the top twelve languages per repository, across up to 100 recently pushed public non-forks. The displayed percentages need not sum to 100.
4. Choose **README.md · text over the galaxy** to use the Markdown block in your public profile README, **native text** for a right-aligned image, or **Editor** to edit the whole image here.
5. Click **Create live link** once and back up the **private edit link**. Only paste the public snippet from **Copy README** into GitHub. The browser remembers the last card via **Resume live card**. Use your private link on another device. Anyone holding it can edit your card. Losing both the key and the browser data means creating a new link.
6. Reopen the live card to change it. Wait for **Saved · live**. The website updates the same image without writing to GitHub. Markdown layout changes such as switching to a right-aligned image need a different embed. GitHub may cache images.
7. **Get card → SVG · live image** without creating a live link exports a snapshot URL. **Download SVG** saves a local copy.

[Make an editable copy of this profile](https://gitcommitcard.netlify.app/?setup=profile&user=Arhaan-Siddiquee). Choose **Create live link** in your own browser. For an existing Orbit Press cover or a recognized legacy galaxy layout, **Copy full README** keeps the sections below the intro. Review the result before replacing the file. For other layouts the editor offers just the intro snippet.

## Native Markdown with linked planets

[See the right panel](public/example-right.md) · [Copy just the right side](https://gitcommitcard.netlify.app/?example=right) · [See the GitHub version](public/fast.md) · [Copy or save the README](https://gitcommitcard.netlify.app/?example=fast) · [Open the full static galaxy](https://gitcommitcard.netlify.app/galaxy/)

For an existing profile choose **Get card → Right side only · clickable planets**. Replace the old picture with the block in [right.md](public/right.md), with a blank line before and after it. The six right-aligned links form a floating galaxy with transparent edges. Keep them on one line so that the spiral stays connected. Add `<br clear="both">` before the section that should span the full width again. The planet names and their links work without a diagram viewer.

For a two-column layout select **Get card → Native Markdown · clickable planets**. Copy the block into your profile README. The bio is ordinary Markdown. Leave the blank lines around it and keep each pair of images together. Each project has its own repository link. The example uses six static SVGs that share one continuous galaxy. A custom planet uses a cached image endpoint with the chosen name, size, tint and finish. The GitHub layout fixes the six hit areas in place. Export again after changing project assignments or styling.

GitHub places text beside the galaxy. The optional live map link opens a script-free page with text on top of the background. It reads the published README and may take a minute to update. With a live card, the public reader can also follow saved positions. Only a public ID goes in the README. The [static edition](https://gitcommitcard.netlify.app/galaxy/) contains a snapshot of the example with its sky, stylesheet and project links in one HTML response.

Run `node scripts/galaxy.mjs` after changing the example or reader styles. Run `node scripts/tiles.cjs` with Sharp installed locally only when rebuilding the default images from the existing sky. Pass `--right-only` to rebuild just the transparent galaxy. The production functions need no image processing package.

## Experimental Mermaid export

[See all six links on GitHub](public/planets.md) · [Copy the complete example](https://gitcommitcard.netlify.app/?example=planets)

In the studio choose **Get card → Mermaid · experimental**. Each project is a separate link to the matching repository under the loaded username. Use a public repo name and check its spelling. Copy the diagram once and keep normal links underneath. Edit the `bio` line for text and use `<br/>` for a new line. To rename a project manually, update its label and the URL and tooltip on the following `click` line.

This export is a snapshot. The layout uses its own galaxy, rings and sizes. It imports the studio’s names, colors and approximate positions. Copy again after changing the design. SVG live links continue to work separately. GitHub’s web editor can keep spinning on Mermaid. Check the saved Markdown in a repository file view or use an unsent issue preview. Visitors need a GitHub client that renders Mermaid.

## Public wallpaper

[Open the public reader](https://gitcommitcard.netlify.app/wall?user=Arhaan-Siddiquee). The reader shows selectable, linked Markdown over a galaxy. It refreshes from the public profile repository's root README.md. No fixed bio fields are required. Use `/wall?user=USERNAME` or `/wall?live=PUBLIC_CARD_ID` to follow saved planet settings. Never share an editor URL containing an edit key.

The reader supports headings, lists, tables, blockquotes, code, links and images. The first horizontal rule starts the full-width section. It removes the previous Orbit Press picture from the reader to avoid duplicating the graphic. Other raw HTML support is limited. This page runs outside github.com.

## Free-form GitHub cover

The image at the top of this page demonstrates the public GitHub embed. No viewer extension is needed. Choose **README.md · text over the galaxy** in the studio, then **Get card → Free-form Markdown cover for GitHub**. For autosave, create a live link before copying. In your profile README replace the original introduction and its picture with the entire generated block.

Edit the text inside the `orbit:markdown` comment on GitHub. Use headings, paragraphs, lists, bold, italic, inline code and quotes in any order. The server reads the committed public Markdown, so the GitHub editing preview can still show the previous cover. The image supports up to 6,000 characters and 96 lines. Keep interactive links and other images outside the comment. Only the image itself can be clicked, which opens the selectable reader. Do not use nested HTML comments or the closing comment delimiter in the text.

## Editing in README.md

For a full-width card, copy the entire snippet including the hidden `orbit:bio` comment. Update the heading, two paragraphs, up to three bullets, comma-separated stack and sign-off in that comment, then commit. The renderer reads the public `USERNAME/USERNAME` repository's root `README.md` from its default branch. If the block is missing or inaccessible, the editor's saved bio is the fallback. The comment is public. Never include private details. The text is rendered inside an SVG and is not ordinary interactive Markdown. Keep contact links below it.

For native Markdown, replace only the previous picture with the right-aligned image. Your existing text and links remain normal GitHub content.

## Run

Set GH_TOKEN in Netlify's server-side functions environment with read access to public GitHub data. The static site needs no build step or client token. Run `npm install` for the Netlify Blobs dependency. Live designs use a site-wide store, a public ID derived from a random 256-bit edit key, and conditional writes. Use Netlify Dev locally and Node 20 or newer for tests.

```sh
node --test test/*.mjs
netlify dev
```

The endpoints use /api?card=atlas&user=USERNAME, /api?card=bento&user=USERNAME, and /api?card=data&user=USERNAME. The bento editor is available at /bento.html. Add layout=compact for the mobile version, ink=1 for dark paper or motion=0 to disable movement. Use the studio to encode custom text and planet parameters. GitHub and the CDN can cache images. The optional LeetCode statistic disappears when unavailable.
