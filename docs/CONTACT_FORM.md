# Contact form email setup

The Pages Function at `functions/api/submit.js` sends form submissions through Cloudflare Email Sending. The Cloudflare API token stays on the server and is never exposed to the browser.

## One-time Cloudflare email setup

1. Your sending domain must use Cloudflare DNS. In the Cloudflare dashboard, open **Compute → Email Service → Email Sending**, choose **Onboard Domain**, and follow the steps to configure the domain.
2. Create a Cloudflare API token with the **Email Sending: Edit** permission for the account that owns the sending domain.
3. Find your Cloudflare account ID in the dashboard.
4. Choose the inbox that should receive contact submissions.

Use an address on the onboarded domain for `CONTACT_FROM`. `CONTACT_TO` is the inbox where you want submissions delivered. On the Workers Free plan, Cloudflare Email Sending only sends to verified destination addresses in your account; add and verify your inbox as a destination address first. Cloudflare Email Sending is currently in Beta.

## Test locally

From the project root:

1. Use the visible `dev.vars.example` file as a template and create or edit `.dev.vars` with your Cloudflare account ID, API token, receiving address, and sender address. If `.dev.vars` already exists, update its values rather than overwriting the file.
2. Run `npx wrangler pages dev . --port 8788`.
3. Open <http://localhost:8788/contact.html>, submit the form, and check the configured `CONTACT_TO` inbox.

This makes a real Cloudflare Email Sending API request and sends a real email, even while testing locally. Keep `.dev.vars` private; it is ignored by Git. Stop the local server with Ctrl+C.

## Configure the deployed Pages site

In the Cloudflare dashboard, open the Pages project and add these settings under **Settings → Variables and Secrets** for both Production and Preview as appropriate:

- `CLOUDFLARE_API_TOKEN` — add as an encrypted secret. Use a token scoped to **Email Sending: Edit**.
- `CLOUDFLARE_ACCOUNT_ID` — your Cloudflare account ID.
- `CONTACT_TO` — the destination inbox (verified on the Free plan).
- `CONTACT_FROM` — the sender address on your onboarded domain.

Deploy the site after adding the settings. Pages automatically routes `POST /api/submit` to `functions/api/submit.js`.
