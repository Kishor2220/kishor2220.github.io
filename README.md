# Kishor Y · Data Engineering & Analytics

[Live portfolio](https://kishor2220.github.io/) · [Public Python and SQL examples](https://github.com/Kishor2220/Kishor2220/tree/main/examples)

This is a static GitHub Pages site. Open index.html in a browser or serve the directory with `python -m http.server 8000`. No installation or build step is needed.

## Customize

- Edit index.html for content, links, navigation, social sharing metadata and sample counters. Keep the existing section IDs for shared links.
- Set the colors in the :root and light theme blocks in style.css. Canvas colors are in resize() in script.js. The roles array controls the cycling introduction.
- Keep the image files and Kishor-Y-Resume.pdf beside index.html. The portrait has a custom SVG clip path for this photo. For a different photo, update the path or remove the clip-path attribute on the SVG image.
- To add a certificate, put only the recipient’s own page in certificates/ as a WebP. Copy one .credential article in index.html and update both image paths, the description, label, title and date. The grid and viewer adapt automatically. Keep the internship and award first, then list participation by most recent date.
- Push changes to main. The Pages source is the repository root. Check the Pages deployment under Actions. For changes to CSS or JS, update their version query strings in index.html to refresh cached assets.

## ReturnIQ-360 gallery

The [featured project](https://kishor2220.github.io/#returniq) shows six Power BI screenshots with historical Olist sales and simulated returns. The site does not connect to PostgreSQL. The captured report includes legacy repeated simulated cases; new simulator batches exclude previously processed items. See [the project limitations](https://github.com/Kishor2220/ReturnIQ-360-Analytics/blob/main/KNOWN_LIMITATIONS.md). The browser calculator uses the captured net loss of R$217,169, independently of the Power BI controls.

When publishing a new snapshot, replace the matching report pages under returniq/ at 1327 × 746. Check the six sidebar hit areas in style.css, the page titles and overview in index.html, and the notes and calculator baseline in enableReport() in script.js. Publish only the report area.

## Demonstrations

The four demos use local examples. StackPulse simulates HTTP failures and recovery. SmartVerify pairs sample fields with a fictional product label. Those project repositories require access. ReturnIQ-360 uses synthetic items and Drive Sentinel matches synthetic camera events. The driver image is an AI-generated illustration. The GlobeNER highlights are a prepared example. No demo connects to private services.

Desktop scroll enhancements use optional Lenis and GSAP ScrollTrigger via jsDelivr. The core site, local fonts and demos work without those libraries. The theme preference is stored locally. Font attribution and terms are in FONT-LICENSES.txt.
