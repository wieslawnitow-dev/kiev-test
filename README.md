# Kiev mosquito screens test

Astro + React island prototype for a Kyiv mono-city mosquito screen calculator.

Key decisions:
- Kyiv is fixed; no city selector in the UI.
- Ukrainian is primary, Russian secondary.
- Each page keeps both language versions in one MDX frontmatter file.
- Desktop is a strict content/calculator split.
- Mobile opens the calculator from the bottom launcher or CTA buttons in content.
- Calculator options use state screens and explain unavailable/conflicting options instead of dead disabled controls.

Run locally:

```bash
npm install
npm run dev
```
