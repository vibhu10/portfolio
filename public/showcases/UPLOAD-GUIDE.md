# Add or replace project design previews

Upload the separate image files to this directory. Supported names are `<project-id>-01-description.webp` through `<project-id>-20-description.webp` (PNG and JPEG are also supported). The build discovers the files automatically and sorts them by their two-digit number. The first image becomes the project cover; the case study shows the full gallery.

Example: `jarvis-01-voice.webp`, `jarvis-02-chat.webp`, `jarvis-03-workflow.webp`, `jarvis-04-memory.webp`, `jarvis-05-mobile.webp`.

Project IDs: jarvis, outreach, resume, radar, model-lab, voice, fitness, expense, study. Existing SVG previews remain as fallbacks until actual assets are present. Images should be accurate screenshots or clearly marked design previews. Do not represent illustrative data, features or mockups as real results.

Uploading files to main triggers the normal GitHub Pages deployment. No database or secret configuration change is needed.
