# AGENTS.md

## Project

This repository is Martyna Zwoińska’s personal academic website, published with GitHub Pages.

- Repository: `martynazwoinska/martynazwoinska.github.io`
- Stack: plain HTML, CSS, and JavaScript
- Deployment: GitHub Pages from the repository
- Primary page: `index.html`
- Interactive game: `game-of-worms/`
- Interactive collection: `cabinet-of-curiosities/`

Read `PROJECT_STATUS.md` before working on active features.

## Non-negotiable working rules

### At the start of every implementation task

Run and inspect:

```bash
pwd
git status --short
git branch --show-current
git log -5 --oneline
```

Then inspect the current relevant files. Do not rely on an older prompt, cached file contents, or a prior chat summary.

If the working tree contains unrelated changes:

- do not reset, revert, stash, delete, or overwrite them;
- identify the files and report the conflict;
- use a separate branch or worktree when safe;
- ask before touching overlapping files.

### Git and deployment

- Make minimal, reviewable commits.
- Do not commit generated experiments, temporary workflows, debug screenshots, or unused assets.
- Do not commit or push unless the user explicitly requests implementation or deployment.
- Before pushing, fetch the latest remote state and ensure the change is based on current `main`.
- Never force-push unless the user explicitly requests it and the consequences have been explained.
- Review `git diff --check` and the full diff before committing.
- After pushing, verify the deployed paths rather than assuming GitHub Pages succeeded.

## Scope control

- Modify only files needed for the task.
- Do not alter `game-of-worms/` unless the task explicitly concerns the game.
- The Game intentionally uses one fixed light palette, independent of the homepage theme preference. Do not add `data-site-preferences="theme"`, the shared preference script, or partial theme overrides to the Game shell.
- Do not refactor unrelated homepage sections while changing Beyond Research.
- Do not introduce a framework, package manager, build system, CSS library, icon library, or external JavaScript dependency without explicit approval.
- Preserve existing accessibility, dark-mode, navigation, and responsive behaviour.

## Ownership and parallel work

Follow [`docs/agent-workflow.md`](docs/agent-workflow.md) for branch, worktree and file ownership.

- The integrator alone owns `index.html`, `home-core.js`, `home-i18n.js`, `shared/**`, root metadata, documentation, merges and deployment.
- The Cabinet owner alone edits `cabinet-of-curiosities/**`.
- The Game owner alone edits `game-of-worms/**`.
- The QA agent is read-only and reports findings without applying fixes.
- Feature owners do not edit the Beyond Research cards. They send requested card changes to the integrator.
- Never allow two agents to edit the same binary asset or physical worktree concurrently.
- Shared-interface changes land before page-specific changes consume them.

## Visual system

Use the existing site rather than inventing a new design system. The canonical palette, usage rules and review checklist are in [`docs/visual-style.md`](docs/visual-style.md). Read that document before creating, editing or integrating visual assets.

Whenever legally, practically and scientifically appropriate, new graphical objects should match the website palette and style. Scientific accuracy, licensing and source identity take priority. When colour does not encode meaningful categories, use one consistent colour for all equivalent elements.

Core direction:

- restrained Art Nouveau and Pre-Raphaelite influence;
- emerald principal accent;
- antique gold and muted violet or berry as secondary accents;
- Cormorant Garamond display typography;
- existing sans-serif body stack;
- flowing botanical curves and soft asymmetric geometry;
- generous whitespace;
- restrained shadows;
- coherent light and dark themes.

Avoid:

- generic dashboard or SaaS styling;
- excessive gradients, glow, glassmorphism, or animation;
- emoji as primary visual elements;
- oversized decorative icons;
- sharp, aggressive ornaments;
- cluttered frames;
- generic stock or generated imagery;
- decorative text that competes with content;
- using several accent colours for equivalent elements when the colours carry no meaning.

## Copy rules

- Keep copy compact, concrete, and natural.
- Avoid marketing filler and repeated explanations.
- Preserve proper names, diacritics, percentages, taxonomic formatting, and supplied wording.
- Do not invent URLs, product identities, awards, pattern names, designers, scientific facts, or biographical details.
- Use `<em>` for scientific names where appropriate.
- Avoid changing approved text unless the task asks for copy revision.
- For every public-facing copy change, update the corresponding English, Swedish, and Polish strings in the same proposed change. If a string intentionally exists in only one language, state that exception.
- Before committing or deploying a copy change, show Martyna the exact wording for every affected language version and wait for her explicit verification. Approval of source-language text alone is not approval of unreviewed translations.

## Images and assets

- For Cabinet changes to the background, lighting, board or surround, keep the approved object layers and their transparency byte-identical. Use a separate background derivative. Verify the SHA-256 hashes against [the Cabinet source record](cabinet-of-curiosities/UPPSALA-MAP-RESEARCH.md) before showing a preview. Change an object layer only on explicit request.
- Treat approved images as immutable source assets unless the user explicitly asks to edit them.
- Never regenerate, redraw, relabel, recolour, crop, or “improve” an approved image during a coding task.
- Preserve original files and use separate optimized derivatives when needed.
- Never present a concept preview as the version awaiting final approval. Before asking Martyna to approve a visual asset, create the exact production PNG, WebP, SVG, or other file that the website will load and show that file at its real implemented dimensions in the actual page context, including every affected theme and responsive state. Label earlier explorations explicitly as concept previews.
- Treat the production-file view and its in-browser contextual render as the final asset proof. After approval, integrate that exact byte-identical production file without regenerating it or applying unapproved cropping, recolouring, opacity, filters, compression, layout changes, or other visual processing. If any later processing or presentation change is necessary, produce and show a new final asset proof and obtain approval again before implementation or deployment.
- Every responsive browser proof must capture the complete rendered page at the exact tested viewport width. Use an uncropped full-page screenshot from the page's top through its footer; never substitute a viewport-height capture, clipped browser window, manually cropped image, or enlarged partial section for full-display validation. Verify and report the screenshot's pixel width and full-page height. Additional detail crops may accompany the full-page proof but cannot replace it.
- Use responsive dimensions and prevent layout shift.
- Write accurate alt text based on visible content.
- Do not infer fine wrapper text from a stylized image; use the original photograph and user-confirmed metadata as the source of truth.
- Check licensing before adapting an external graphic and include the required attribution.
- Preserve scientifically meaningful colours even when they differ from the site palette.

## Visual-quality gate

Technical correctness is not sufficient for visual approval. An illustration must also be recognizable, physically coherent and polished at its final displayed size.

Before drawing or generating an object:

- identify reliable visual references for its real construction, anatomy, proportions and material;
- if the object is unfamiliar or its anatomy is uncertain, research it or ask for clarification rather than guessing;
- references may guide structure and anatomy, but do not copy protected artwork.

Every finished illustration must pass these checks:

- it is recognizable without relying on its label;
- its silhouette, proportions and defining structures match the intended object;
- materials are communicated through construction, edges and details, not colour alone;
- attachment, orientation, perspective, overlap and occlusion are physically plausible in the scene;
- internal details remain contained within the object's boundaries;
- foreground and far-side elements use deliberate layering rather than arbitrary symmetry;
- colour choices preserve meaningful distinctions and do not mechanically reduce everything to the same brown, beige or muted palette;
- small details remain legible at the exact production size without becoming cluttered.

The first technically complete drawing is a draft, not automatically a final asset. Perform at least one critical visual review and refinement pass before presenting it for approval. Specifically inspect silhouette, anatomy, construction, material, placement, layering and readability.

Show the exact production render in its real page context and at all relevant responsive sizes. Do not implement, commit or deploy an illustration that still depends on explanation to look correct, has ambiguous construction, or is merely "good enough" technically.

## Game of Worms accessory quality gate

Every new or revised Game accessory, costume or paired prop must follow [`docs/game-of-worms-accessory-quality-standard.md`](docs/game-of-worms-accessory-quality-standard.md).

- A unique label, unique ID and passing geometry audit do not establish visual quality.
- The object must be recognizable without its label at the default in-page size and communicate its material through construction, not colour alone.
- Primary and companion versions must be separately designed objects rather than scaled, mirrored or recoloured clones.
- Fit and orient worn objects to each worm's body; place free-standing props deliberately and keep faces and other accessories readable.
- Treat the first working SVG as a draft. Complete and inspect a genuine refinement pass before presenting the exact production render for approval.
- Reject generic containers with swapped icons, ambiguous blobs, arbitrary internal markings, repeated low-effort field gear and objects that become legible only when enlarged.
- Do not commit or deploy a visual revision that differs materially from the approved contextual proof.

## Beyond Research: approved landing design

The homepage section keeps the heading:

```text
Beyond Research
```

It contains two equal Art Nouveau doorway cards.

### Card 1

- Title: `The Game of Worms`
- Description: `A browser game inspired by nematode biology, with creative input from my children.`
- Action: `Play →`
- Destination: `game-of-worms/index.html`
- Keep the Game link and the Bristol N2 preview button as separate controls.
- Do not place a subtitle between the title and description.
- Keep the two Bristol worms on the agar plate. Preserve keyboard access, the live status message and reduced-motion behaviour.

### Card 2

- Title: `The Cabinet of Curiosities`
- Description: `Craft chocolate became another subject I got really into!`
- Action: `Explore →`
- Destination: `cabinet-of-curiosities/index.html`
- The Cabinet navigation link and flavour-wheel button are sibling controls. Never nest the button inside the link.
- The Cacao of Excellence programme’s official 2021 `Cocoa of Excellence Flavour Wheel` appears on the right side of the Cabinet card.
- The wheel image itself is the control. Keep its accessible name, but do not add a visible instruction such as `Spin the wheel` below it.
- Keep the compact `CC BY-NC 4.0` link to the original wheel PDF on the homepage. Give the link an accessible name that identifies the source and licence in each language.

Constraints:

- no introductory sentence above the cards;
- keep the existing N2 plate and the official flavour wheel as the only previews on the cards;
- equal visual weight and dimensions;
- two columns on desktop, one column on mobile;
- thin emerald outer line;
- fine muted-gold inner line;
- softly asymmetric rounded corners;
- restrained ornament occupying no more than roughly 5 to 8 percent of the card;
- subtle worm-like flowing line on the Game card;
- subtle botanical or seed-pod motif on the Cabinet card;
- 2 to 3 px lift and small arrow movement on hover or focus;
- honour `prefers-reduced-motion`;
- keep every interactive target semantic, keyboard accessible and visually distinct.

Retain the official labels and colours of the flavour wheel.

## Cabinet of Curiosities: current direction

Approved stylised website image:

```text
cabinet-of-curiosities/assets/cabinet-of-curiosities.png
```

Untouched real reference photograph:

```text
cabinet-of-curiosities/assets/cabinet-original-photo.jpg
```

Do not change or overwrite either image unless explicitly requested. Use the real photograph as the source of truth for wrapper identities, wrapper text and original object placement.

The interactive page uses the real photograph as the central object board, surrounded by the stylised cabinet scene. The photograph and object positions must remain intact; expand the fantasy setting around the board rather than altering the bars or their placement.

Interactive objects:

- every chocolate package;
- the green crocheted eye;
- the yellow crocheted eye;
- the S-Foodies sticker.

Decorative and non-interactive:

- the long crocheted worm;
- the blue crocheted octopus;
- surrounding cabinet decoration.

Use a responsive SVG overlay or another coordinate system tied to the image’s intrinsic dimensions. Do not use fixed-position hotspots that drift when the image scales.

On coarse-pointer phones in landscape orientation, the complete scene and its hotspot overlay must move and scale as one unit. Preserve one-finger panning, two-finger pinch zoom, the visible zoom/reset controls and keyboard pan/zoom support; never apply a camera transform to the photograph without applying the identical transform to its hotspots.

Chocolate metadata must be data-driven and separate from the markup. Unknown values and URLs remain empty; never fabricate them.

The Cabinet uses its own dark theme and English text. Its drawer opens the chocolate maps. Test the flavour wheel on the homepage.

## Accessibility

For every interface change:

- use semantic HTML;
- ensure keyboard operation;
- preserve visible focus states;
- maintain sufficient contrast in both themes;
- do not rely on hover or colour alone;
- respect reduced-motion preferences;
- avoid nested interactive elements;
- ensure adequate touch targets;
- avoid horizontal overflow.

For dialogs or object-detail panels:

- use correct dialog semantics;
- move focus into the opened panel;
- close with Escape;
- restore focus to the triggering object.

## Validation

At minimum, check:

- desktop and mobile layouts;
- approximately 360 px, 768 px, 1024 px, and a wide viewport;
- uncropped full-page screenshots at each tested viewport width, covering the page from its top through its footer in every affected theme;
- light and dark modes;
- keyboard navigation and focus;
- link and asset paths under GitHub Pages;
- browser console for errors;
- no horizontal overflow;
- no unexpected changes under `game-of-worms/`;
- `git diff --check`.

When browser automation is unavailable, state exactly which checks were performed and which remain manual.

## Quarterly website maintenance review

Every three months, review the published website at https://martynazwoinska.github.io/ and its current source. A recurring Codex task triggers this review; this file alone does not schedule it.

The review is read-only. Do not edit website files, repair links, commit, push or deploy without a separate request. Preserve any pending local work and distinguish deployed behaviour from unpublished changes.

Check:

- Internal and external links, navigation anchors, images, fonts and downloads. Retry apparent failures and distinguish confirmed broken links from authentication, rate limiting, bot blocking and temporary server failures. Verify that redirected links still reach the intended content.
- The homepage, Cabinet of Curiosities and Game of Worms, including dialogs, language controls, photo controls, both homepage previews, Cabinet hotspots and maps and representative Game interactions, feeding and dragging. Check normal completion, deliberate tower movement and interruptions such as tab changes and scene resizing.
- Phone, tablet and desktop layouts at approximately 360, 768, 1024 and 1440 px, keyboard navigation, visible focus, reduced motion and horizontal overflow. Scroll through lazy-loaded sections, return to the top and wait for visible assets to finish loading. Capture the full page as described above and report its measured pixel dimensions.
- English, Swedish and Polish where supported, both homepage themes and each subpage's intended theme behaviour. Do not treat the Game's fixed light palette or the Cabinet's intended dark palette as defects.
- Browser console errors, missing resources, sitemap and robots.txt availability, canonical URLs and obvious metadata inconsistencies.
- Check preprint titles and author order against the latest versions. Match scientific photographs to the original figure, panel, authors and licence. Check the actual product behind each shop link.
- Compare the published files with the deployed commit and inspect all local worktrees, including untracked and ignored material. Report unused files and merged branches separately from work that needs preservation.
- Contact details, affiliations, project descriptions and dated content. Flag possible outdated information with supporting evidence for Martyna to review; do not infer personal or professional changes.

Return a concise dated report with checks completed, confirmed problems ranked by impact, affected URLs, reproduction steps and suggested repairs. List uncertain findings and checks that could not be completed separately. If no problems are found, say so without claiming coverage beyond the checks performed. Keep screenshots and temporary reports outside the repository.

## Completion report

After implementation, report:

- files created;
- files changed;
- files deleted;
- tests and manual checks performed;
- any unresolved issue;
- commit SHA and branch, if committed;
- whether anything under `game-of-worms/` changed.
