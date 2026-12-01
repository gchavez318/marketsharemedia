# Market Share Media Agency v3.2

Static website for GitHub / Cloudflare Pages. Extract ZIP, upload contents (including public directory) to private repository. In Pages choose Git integration, main branch, framework None, blank build command, output directory public. Test preview before adding www.marketsharemediaagency.com and apex custom domains. Configure permanent apex and pages.dev redirects in Cloudflare, preserving paths and queries. Verify HTTPS.

Local preview: from repository run `python3 -m http.server 8000 --directory public` and open http://localhost:8000.

## Launch gates
- 45 marketing pages, sitemap and JSON-LD use production www domain. Sitemap is a master draft: remove unpublished/unreviewed URLs before launch. Keep preview access restricted (private repository alone does not protect deployed pages). Verify all local references and ZIP codes, especially Laguna Hills and Mission Viejo. Enrich city content to avoid thin/doorway pages. Corrected Coto de Caza spelling used throughout.
- Contact form prepares mailto email; no automatic delivery. Chat is keyword-based, links to assessment form; no live AI or sequential chat capture. Connect secure backend, server-side validation, spam controls, rate limits, email delivery and test before claiming automatic submissions. Never commit secrets.
- Privacy and terms are drafts requiring owner review; noindex. No analytics installed. Confirm business details and legal disclosures.
- Validate structured data, browser layouts, accessibility, redirects, links and lead delivery. Submit final sitemap to Google and Bing after launch.
