# PixelFrame Studio — Copilot instructions

## Project overview
PIXELFRAME is a premium, responsive photography-studio website. It is a static GitHub Pages project made with HTML5, CSS3, and vanilla JavaScript only. Keep `index.html` at the root; do not add a framework or build requirement.

## Brand identity
- Name: PIXELFRAME
- Tagline: “Capturing Moments, Creating Memories.”
- Palette: Midnight Black `#151515`, Soft White `#F8F7F4`, Champagne Gold `#C6A66B`, Warm Gray `#777777`, Pure White `#FFFFFF`.
- Visual direction: elegant editorial minimalism, cinematic photography, refined typography, spacious layouts, subtle transitions.

## File structure
- `index.html` — home
- `portfolio.html` — category-filterable portfolio and image lightbox
- `services.html` — service descriptions
- `about.html` — studio story and team
- `booking.html` — client-side demo inquiry form
- `contact.html` — contact details and client-side demo contact form
- `style.css` — shared layout, components, and responsive styles
- `script.js` — navigation, reveal, filter, lightbox, and form interactions
- `images/` — local image asset destination

## Coding standards
- Use semantic, accessible HTML and descriptive, accurate `alt` text.
- Use plain JavaScript with no external frontend libraries.
- Keep navigation and footer consistent on every page; use relative internal links.
- Forms are demonstration-only: never claim that a form submitted to a real business, nor silently transmit or persist visitor details.
- Make interactive controls keyboard-operable and provide visible focus/error/status feedback.
- Honor `prefers-reduced-motion`; avoid unnecessary comments and unrelated edits.

## Image usage
- Select images that match the described photographic subject.
- Prefer optimized local assets under `images/` for self-hosted or offline use; currently configured remote Unsplash URLs must be checked for availability before changing.
- Keep `object-fit: cover` and intentional focal positioning for image crops.
- Only use image assets that are licensed/authorized for the project.

## Responsive design
- Use CSS Grid/Flexbox and the existing CSS custom properties.
- Preserve a usable mobile navigation, readable typography, comfortable tap targets, and adaptive gallery/form layouts.
- Validate mobile, tablet, and desktop breakpoints when changing layout.

## Testing
- No dependencies or build step are needed. Open the root `index.html` or serve the folder statically.
- Smoke-test all six pages and internal links.
- Verify filter counts/results, image preview controls and Escape/arrow-key behavior, booking date/required-field validation, and contact form feedback.
- Check browser console and network for errors and failed images; verify the forms clearly state that demo data is neither sent nor stored.
