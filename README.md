# martynazwoinska.github.io

The source repository for [Martyna Katarzyna Zwoińska’s personal website](https://martynazwoinska.github.io/),
published with GitHub Pages.

The site uses plain HTML, CSS, and JavaScript. There is no build system, package
manager, or installation step.

## Site structure

- `index.html`: primary academic profile and the Beyond Research landing section
- `home-core.js` and `home-i18n.js`: homepage behaviour and page-local EN/SV/PL dictionary
- `shared/`: prefixed visual tokens plus language and theme preference storage
- `game-of-worms/`: interactive browser game inspired by nematode biology
- `cabinet-of-curiosities/`: interactive Cabinet of Curiosities, object data and assets
- `fonts/`: locally hosted Cormorant Garamond display fonts
- `docs/`: durable project instructions and kickoff context
- `PROJECT_STATUS.md`: approved decisions and current implementation status
- `AGENTS.md`: repository-specific working rules
- `docs/agent-workflow.md`: worktree, ownership and integration protocol

## Deployment

GitHub Pages publishes the repository from the `main` branch at:

<https://martynazwoinska.github.io/>

Changes are deployed only after they have been committed and pushed to `main`.
After pushing, verify the affected live paths rather than assuming deployment
has completed.

## Editing the site

Most homepage content and styling live in `index.html`. The interactive game has
its own HTML, CSS, and JavaScript under `game-of-worms/`. The Cabinet is a
separate interactive collection under `cabinet-of-curiosities/`, with responsive
hotspots, a collection index, object details and maps of shops and makers.
The flavour wheel and the Bristol worm preview are on the homepage. The profile
and The Feed share a saved theme. The URL determines the language. The Cabinet
is dark and the Game is light. Both are in English.

### Language pages

Edit the English originals in `index.html` and `feed/index.html`. The homepage
uses `data-copy` keys from `home-i18n.js`. Shared navigation labels are in
`shared/profile.js`. Keep the three versions of each Feed post together,
including its title, date and body. Preserve the post ID across languages.

Each film has a page under `feed/<post-id>/` in all three languages. The Feed
still plays both films and retains the original fragment links. Edit the
summaries and durations in `scripts/feed_pages.py`. The generator takes the
title, publication date, article and player from the Feed. Use `data-feed-only`
on any invitation that refers to a player below the text on the listing.

Run `python -B scripts/sync-language-pages.py` after editing these sources and
commit the generated HTML under `feed/`, `pl/` and `sv/` and `sitemap.xml` with
the originals. Maintain the dates of significant changes in the sitemap.
Check with `python -B scripts/sync-language-pages.py --check`. The helper uses
only the Python standard library. GitHub Pages serves the files directly.

Before making changes, read:

1. `AGENTS.md`
2. `PROJECT_STATUS.md`
3. `.agents/skills/personal-website-maintainer/SKILL.md`

Preserve the existing plain-web stack, accessibility, responsive behaviour,
light and dark themes, and the restrained Art Nouveau / Pre-Raphaelite visual
direction. Do not introduce frameworks or dependencies without explicit
approval.

## Cabinet assets

The Cabinet uses two distinct source assets:

- `cabinet-of-curiosities/assets/cabinet-of-curiosities.png`: approved stylised
  website image
- `cabinet-of-curiosities/assets/cabinet-original-photo.jpg`: untouched real
  reference photograph and source of truth for wrapper identities, text, and
  object placement

Do not overwrite, regenerate, or confuse these files.

The live Cabinet uses separate derivatives for the authentic photographed board
and its extended fantasy surround. Preserve the source assets above when revising
those derivatives.

## Maintenance

Follow the [quarterly review checklist](AGENTS.md#quarterly-website-maintenance-review)
for a read-only review of the published site, the deployed commit and local
working copies. Keep screenshots, reports and experiment folders outside Git.

## Validation

For interface changes, check the relevant pages at mobile and desktop widths,
light and dark modes, keyboard focus, reduced motion, local asset paths, browser
console errors, and horizontal overflow. Also run:

```text
git diff --check
git status --short
```

Nothing under `game-of-worms/` should change unless the task explicitly concerns
the game.
