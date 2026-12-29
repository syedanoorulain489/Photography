# PixelFrame project instructions

## Project
PixelFrame is a static, six-page photography studio website built with semantic HTML, CSS, and vanilla JavaScript. Keep the site deployable to GitHub Pages with `index.html` at the repository root and no build step or backend.

## Brand and design
- Brand: PIXELFRAME; tagline: “Capturing Moments, Creating Memories.”
- Palette: Midnight Black `#151515`, Soft White `#F8F7F4`, Champagne Gold `#C6A66B`, Warm Gray `#777777`, Pure White `#FFFFFF`.
- Maintain the restrained editorial style, generous spacing, photography-led layouts, and serif/sans-serif typography pairing.
- Avoid adding frameworks, unnecessary dependencies, or unrelated design systems.

## Structure
- `index.html`, `portfolio.html`, `services.html`, `about.html`, `booking.html`, `contact.html`
- `style.css` — shared responsive styles
- `script.js` — progressive enhancements and interactions
- `images/` — location for any locally managed image assets
- `.github/copilot-instructions.md` — project-specific Copilot guidance

## Coding standards
- Use semantic HTML5, accessible names, keyboard-operable controls, and meaningful image alt text.
- Keep shared styling and behavior in the root CSS and JavaScript files.
- Use relative paths for project assets and links. Keep external links secure with `rel="noreferrer"` when opened in a new tab.
- Preserve the frontend-demo messaging: forms must not imply that data has been transmitted or stored.
- Respect reduced-motion preferences and keep mobile navigation, filters, and lightbox keyboard accessible.

## Images
- Prefer relevant, high-quality photographs and crop with `object-fit: cover`.
- External Unsplash image URLs are currently used; when replacing them, verify they load and match their adjacent alt text.
- For offline/self-hosted deployment, place optimized licensed image files in `images/` and use relative references.

## Responsive design and verification
- Check narrow mobile, tablet, and desktop layouts after layout changes.
- Confirm all six pages load, internal links resolve, portfolio filters and lightbox work, and both forms validate with an explicit demo-only success state.
- Check browser console/network for JavaScript errors and failed image requests.
- No compilation or installation step should be required; open `index.html` directly or use a local static HTTP server.
