# Tamworth Pipe Band website

A simple static HTML website for the Tamworth Pipe Band, deployed with [Cloudflare Pages](https://pages.cloudflare.com/).

## Project structure

- `public/` — website pages and static assets. `index.html` is the home page.
- `functions/` — Cloudflare Pages Functions, including the contact form API endpoint.
- `docs/` — setup notes for the contact form.

## Deploying

Cloudflare Pages serves the files in `public/`. There is no build step; configure the Pages project to use `public` as its build output directory and leave the build command empty. The `functions/` directory provides the server-side contact form endpoint.

The contact form requires Cloudflare Email Sending configuration and Pages environment variables. See [`docs/CONTACT_FORM.md`](docs/CONTACT_FORM.md) for setup and deployment details.
