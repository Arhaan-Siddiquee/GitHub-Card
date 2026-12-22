# Orbit Press

A GitHub profile editor with a self-contained animated SVG. The editor and Netlify function use the same renderer. The original profile and galaxy cards are still available.

[Open the studio](https://gitcommitcard.netlify.app/) · [Preview a card](https://gitcommitcard.netlify.app/api?card=atlas&user=Arhaan-Siddiquee)

1. Enter a GitHub username and an optional LeetCode handle. Select **Load profile**.
2. The initial map follows pinned repositories, falling back to recent public work. Select a planet or drag it. Use arrow keys for small moves and Shift + arrow for larger moves. The first change saves a fixed list of up to six names in the URL. **Use GitHub pins** restores automatic selection.
3. Edit the bio and the language strip finish. The language strip reports the top four by bytes from the top twelve languages per repository, across up to 100 recently pushed public non-forks. The displayed percentages need not sum to 100.
4. **Get card** provides an image URL or a responsive README snippet. **Copy edit link** restores the design. Changing a design creates a new URL. Replace your previous snippet to publish edits. Links are public. Never enter secrets.
5. Keep social and project links in regular Markdown outside the picture. **Download SVG** saves a snapshot. The editor labels offline example data and the live API never substitutes demo statistics.

## Run

Set GH_TOKEN in Netlify's server-side functions environment with read access to public GitHub data. The static site needs no build step or client token. Use Netlify Dev locally and Node 20 or newer for tests.

```sh
node --test test/*.mjs
netlify dev
```

The new endpoints use /api?card=atlas&user=USERNAME and /api?card=data&user=USERNAME. Add layout=compact for the mobile version, ink=1 for dark paper or motion=0 to disable movement. Use the studio to encode custom text and planet parameters. GitHub and the CDN can cache images. The optional LeetCode statistic disappears when unavailable.
