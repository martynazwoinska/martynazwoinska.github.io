# Visual style and colour system

The base palette and fonts live in `shared/site-tokens.css`. The homepage and The Feed load `shared/profile.css` after it. This keeps the profile palette and navigation separate from the Cabinet and the Game.

## Design direction

The website combines a restrained Art Nouveau and Pre-Raphaelite influence with a clear academic presentation. Its paired Ivory Ink light theme and Petrol Ink dark theme share one visual hierarchy. Their character comes from:

- emerald as the principal accent;
- fine gold accents and a small coral flower on the profile monogram, with muted berry and violet retained in existing illustrations
- Cormorant Garamond for display typography and the existing sans-serif stack for body copy;
- flowing botanical curves and soft asymmetric geometry;
- generous whitespace, fine borders and restrained shadows;
- coherent light and dark themes.

Avoid generic dashboard styling, heavy gradients, glow, glass effects, excessive animation, cluttered frames and decoration that competes with the content.

## Semantic colour tokens

Use the prefixed properties in shared styles. A page may alias them locally. The following table lists the base tokens. For the homepage and The Feed, the first two rules in `shared/profile.css` give the current values in both themes.

| Token | Light theme | Dark theme | Intended use |
| --- | --- | --- | --- |
| `--site-bg` | `#faf8f2` | `#104a52` | Warm ivory or balanced petrol-teal page background |
| `--site-surface` | `#fffdfa` | `#185b61` | Primary cards, panels and dialogs |
| `--site-surface-muted` | `#eeece4` | `#246a6d` | Secondary surfaces, quiet controls and inset areas |
| `--site-text` | `#20313d` | `#f5f3ea` | Primary text and headings |
| `--site-text-soft` | `#53636c` | `#cad8d6` | Supporting body text and secondary labels |
| `--site-text-faint` | `#647178` | `#b6caca` | Tertiary metadata and small supporting text with WCAG AA contrast |
| `--site-brand-emerald` | `#1f735f` | `#79dec2` | Emerald primary accent, links, active states and structural emphasis |
| `--site-brand-emerald-soft` | `#dcebe5` | `#164b4d` | Quiet emerald backgrounds and selected-state fills |
| `--site-ornament-emerald` | `#1f6c5c` | `#72cdb5` | Green for legacy botanical artwork |
| `--site-brand-berry` | `#8b3d5c` | `#e0a5ca` | Oxblood or plum-berry secondary accent |
| `--site-ornament-berry` | `#a44057` | `#be50b4` | Flower detail in legacy artwork |
| `--site-brand-gold` | `#a88445` | `#d7b96f` | Antique-gold fine borders, markers and restrained highlights |
| `--site-brand-violet` | `#6f5878` | `#c4b2dd` | Muted violet for limited botanical or categorical detail |
| `--site-nav-bg` | `#faf8f2` | `#104a52` | Navigation merged into the page field rather than shown as a separate colour slab |
| `--site-nav-border` | `#c8ad78` | `#987d49` | Navigation hairline |
| `--site-nav-accent` | `#1b6d59` | `#8be4c8` | Accessible emerald cue within the navigation |
| `--site-border` | `#ddd9cf` | `#3a7477` | Neutral borders and dividers |
| `--site-focus` | `#8b3d5c` | `#efa5c3` | Focus outline for controls on the paired site themes |
| `--site-selection-bg` | `#e6c7d2` | `#75406d` | Deliberate berry/plum text-selection field instead of browser blue |
| `--site-selection-text` | `#20313d` | `#f5f3ea` | Readable selected text in each theme |
| `--site-shadow` | `0 1px 2px rgba(27,43,50,.06), 0 10px 28px rgba(27,43,50,.07)` | `0 1px 2px rgba(2,22,28,.34), 0 12px 32px rgba(2,19,25,.28)` | Standard restrained elevation |

The homepage and The Feed pair warm ivory (`#fffbf3`) with deep teal (`#004047`). Emerald remains the principal accent, with coral for focus and hover and fine gold lines for the portrait, header and dividers. Dark is the first-visit default. Both pages respect a saved theme and language.

The Game of Worms is an intentional scoped exception: it uses one fixed light, playful scientific palette and does not consume the website theme preference. Navigating from either homepage theme must not alter the Game.

## Colour hierarchy

1. Use neutral backgrounds and text colours for most of the page.
2. Use emerald for the main action, active language or navigation state, scientific emphasis and important structure.
3. Use antique gold for fine ornament, secondary focus and small markers. It should not compete with emerald.
4. Reserve warm accents for interaction states and small details. The profile uses the berry token for the coral hover colour. Keep meaningful categories distinct.
5. Prefer `color-mix()` with the semantic variables when a quieter tint is needed.

The navigation background matches the page. A fine border separates it from the image. Keep the coral MZ artwork in a 58 × 44 px area, reduced to 54 × 40 px at widths up to 620 px. The monogram remains visible from 320 px. The compact menu has three 2 px strokes on the navigation background. Below 420 px it uses a 44 px icon-only control with an accessible, translated label. Keep the language controls together and use the same theme switch on both pages.

Centre the copyright on the solid page background. Run a fine gold line below it, following the upper edge of the full-colour pattern. Match the spacing in the header. Let the line and pattern run straight when enlarged text needs more room.

### Categories and scientific figures

Colour must earn its place. When colour does not encode meaningful categories, use one consistent colour for all equivalent elements. Do not assign different palette accents merely to create visual variety.

For example, equivalent condition boxes in a nematode cognition figure should all use the same emerald treatment unless the experiment genuinely requires distinct categories. Distinctions that matter scientifically must remain readable through labels, shape, pattern or position as well as colour.

When colour does encode categories:

- keep the mapping stable across the figure and related website content;
- explain it with direct labels or a legend;
- use the smallest number of categories needed;
- check that the interpretation remains clear without colour;
- do not recolour source photographs or scientific observations in a misleading way.

## New graphics and external assets

Whenever legally, practically and scientifically appropriate, new graphical objects should match this website palette and visual language.

This rule is subordinate to accuracy, licensing and source identity:

- preserve scientifically meaningful source colours;
- preserve brand, institutional or reference graphics when changing their colours would misrepresent the source;
- follow the asset licence and provide the required attribution;
- retain the original source file and create a separate derivative for any permitted crop, optimisation or recolouring;
- describe material modifications in the attribution or project notes;
- never invent labels, measurements, categories or object details to make a visual fit the design.

The Cacao of Excellence programme’s official 2021 `Cocoa of Excellence Flavour Wheel` is a reference graphic, so its labels and colours remain unchanged. Use `Cacao of Excellence` for the current programme and website, but preserve `Cocoa of Excellence Flavour Wheel` when naming the 2021 asset itself. On the homepage, show the compact visible licence name `CC BY-NC 4.0` as the source/licence link instead of a generic information icon or full written attribution; the Cabinet view carries the full credit. A rasterised or tightly cropped derivative may be used only with clear attribution and the applicable licence notice.

## Typography, form and ornament

- Use `--display` for major headings and decorative plaques.
- Use `--sans` for body copy, navigation, controls and metadata.
- Display headings use Cormorant Garamond 700 with a subtle optical stroke of .24 px in the light theme and .14 px in the dark theme. The name uses .36 px and .22 px respectively on wider screens, and .5 px and .32 px below 760 px. Keep body copy, navigation, expertise and metadata in the sans-serif stack.
- Keep asymmetric rounded corners soft rather than exaggerated.
- Use botanical curves, seed-pod forms and worm-like lines as small accents.
- Keep two long gold dividers with a loop. The first sits above Research background. From 975 px, the second loop sits in the curved line beneath the copyright. On narrower screens, keep it above Beyond Research and leave the footer curve plain. Keep shallow gold waves without loops between the other sections at every width. Keep previous floral dividers and frames out of the layout.
- Keep ornament subordinate to information and interaction.
- Avoid emoji as primary visual elements and avoid oversized decorative icons.

The homepage and The Feed use `assets/hero/inheritance-pattern.svg` at every width. Keep the original PNG for the link preview of The Feed. Use a 1 px line under the navigation, mixing 58% of the theme gold with the navigation background. The edge of the pattern and the gold line share one path, positioned by `home-core.js`. From 760 px, the curve follows the portrait (`photo.jpg`) on the left. On narrower screens, hide the portrait and use a shallow wave above the centred name. Centre a small gold loop without a rule below the expertise line in this layout only. In Beyond Research, give The Feed a full-width panel above the two equal Game and Cabinet cards. Let the pattern fade gradually in a broad curve towards the text, keeping the colours strongest along the right and lower edges. At 620 px and below, leave space below the action and keep the upper right corner patterned. The whole panel links to the Feed page, where the same pattern accompanies the title.

Below the publications, use a small chevron for the expandable list. Underline the Google Scholar and ORCID links and mark them with outward arrows. On phones, stack all three controls along the left margin.

Contact uses the full width of the text column. Give the profile, email and social links individual buttons with the same surface colour as the Beyond Research panels. Keep 8 px between rows and 10 px between columns. The institutional profile spans the first two columns on larger screens. Align the top edges of the overlapping photographs. On wide screens, centre them below the Cabinet card. On phones, centre them above the address. Uppsala Cathedral stays in front of Aula Medica. Keep only the windows of Aula Medica in the frame.

## Accessibility

- Target at least WCAG AA contrast: `4.5:1` for normal text and `3:1` for large text and essential interface graphics.
- Use `--text` or `--text-soft` for body copy. Reserve `--text-faint` for non-essential metadata that remains legible in both themes.
- Never rely on colour alone for state, category or instruction.
- Preserve a clearly visible keyboard focus state in light and dark themes.
- Test hover, focus, active and disabled states in both explicit themes and with the system theme.
- Honour `prefers-reduced-motion` and avoid motion that is necessary to understand content.
- Check new graphics for readability at mobile size, zoomed text and common forms of colour-vision deficiency.

## Review checklist

Before adding or approving a new graphical object, confirm:

- the object uses semantic variables or a documented derivative of them;
- every additional colour has a clear function;
- equivalent elements share one colour when no category distinction is intended;
- the graphic remains scientifically accurate;
- licensing and attribution are complete;
- the original source is preserved where applicable;
- contrast, focus, reduced motion and both themes have been checked;
- labels and meaning remain understandable without colour.
