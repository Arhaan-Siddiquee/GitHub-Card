# GitHub Card

A small GitHub profile card maker. Pick the bits you want to show, tweak the layout, and drop the result into your README.

**Live:** https://gitcommitcard.netlify.app/

**Bento editor:** https://gitcommitcard.netlify.app/bento.html

## The bento card

The bento view pulls public repositories from a GitHub account and lays them out as a compact patch grid. Each tile links to its repository and shows its name, primary language, and a short description. Pinned projects get a small green indicator.

You can change the display names and descriptions in the editor without renaming anything on GitHub. When it looks right, copy the Markdown snippet and add it to your profile README.

![Bento project card](https://gitcommitcard.netlify.app/api?card=bento&user=Arhaan-Siddiquee)

## Other card options

The original profile-card editor is still available at the live site. It supports editable profile details, project links, and a live image URL. The bento editor is a separate, simpler way to show projects.

## Use it

1. Open the [Bento editor](https://gitcommitcard.netlify.app/bento.html).
2. Enter a GitHub username and load the public repositories.
3. Edit the names and descriptions you want displayed.
4. Copy the README snippet and paste it where you want the card to appear.

The image is generated from the public API route:

```text
https://gitcommitcard.netlify.app/api?card=bento&user=USERNAME
```

## Run locally

You'll need Node.js 20 or newer and a GitHub token available to the Netlify function as `GH_TOKEN`.

```sh
npm install
netlify dev
```

Run the tests with:

```sh
node --test test/*.mjs
```

The static site has no client-side GitHub token. Repository data is fetched server-side by the Netlify function.
