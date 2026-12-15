# Agent desk, phase 1b: the artist first

Approved by Justin on 2026-12-15 ("all of it please").

## Why
The first desk read like a price list. Justin is an artist, not a salesperson: people and their AI
assistants should meet the work and the ideas behind it first, and find what is for sale as one part
of that story.

## What changes
- **Page.** Opens with Justin's statement, then the six projects in the order of his homepage grid
  (Twin Flames, Smoke and Mirrors, Atlas, Every Day is a Gift, Cognition, Moments of the Unknown).
  Each project: one image floating with no frame, the title, the years, the mediums, the idea in his
  own words (taken from his project pages), a link to the project on justinaversano.com, and, where
  works are for sale, a line leading to Collect. Collect comes after the projects; the AI connection
  details come last.
- **Look.** His site's colour (#85ced1), his handwriting font, images with no boxes, a camera cursor
  over the images (his site's signature), a gentle lift on hover, nothing that moves for people who
  ask for reduced motion.
- **Ideas for AI tools.** A projects model (`src/projects.js`) with slug, title, dates, mediums,
  statement, themes, image and link. Served at `/api/projects` and `/api/projects/{slug}`, through
  two new MCP tools (`list_projects`, `get_project`), in `llms.txt`, and as schema.org
  `CreativeWorkSeries` with the works as `VisualArtwork` parts. Every work names its project;
  `list_works` and the catalog filter by project.

## Rules
- Every word about a project comes from Justin's own texts (project pages, /llms). Themes are short
  labels for ideas those texts state; nothing invented.
- No NFT marketplace links on the page beyond what the catalog already carries.
- Preview first; production only after Justin's OK.
