# Skald site editor

The private URL is kept in the ignored file `editor-link.local`. Share the whole URL privately. Anyone with a copy can edit. The browser removes the fragment and query on entry and keeps the key in session storage for that tab. **Exit preview** clears it.

Use **Edit site** to search or choose a section. Menu controls update navigation in both the header and footer. **Open full editor** opens a new tab with the current draft. Move it to a second display. Selecting a page and focusing its fields moves the paired preview to that section. Changes are shared between the two tabs while typing. **Save changes** writes to the production Cloudflare Durable Object. Refresh other independent sessions to see the changes. Close the editor tab to keep the site open, or use **Exit preview** to leave both tabs. Clear any text field and save to hide it. Whitespace alone also counts as blank. **Default** restores a field's bundled value on the next save. If someone saved first, copy your edits and reload before retrying.

## Maintenance

- Run `pnpm build` and `pnpm dlx wrangler dev` to test with local storage. Substitute the local origin in the private URL. Vite alone has no CMS backend.
- Keep field IDs in `src/cms/defaults.json` stable. Stored overrides are keyed by these IDs.
- To revoke all copies, generate a fresh key with `openssl rand -hex 32` and replace the fragment in the ignored file. Compute the new digest with `node -e "console.log(require('crypto').createHash('sha256').update(require('fs').readFileSync('editor-link.local','utf8').trim().split('#')[1]).digest('hex'))"`. Update only the digest in `wrangler.jsonc` and redeploy.
- At launch, set the build variable `VITE_COMING_SOON=false` and the Worker variable `PUBLIC_SITE="true"` together to publish saved content. Writes always require the key.

## Contact

The contact form posts to the same Worker at `/api/contact`. Before launch only private preview sessions can submit. The sender is `website@skaldgaming.com` and the fixed recipient in `src/data/contact.ts` is `team@skaldgaming.com`. The visitor's address is set as Reply-To. Keep Cloudflare Email Sending active for skaldgaming.com and verify the recipient when the account requires it. Local Wrangler simulates sending. The form shows confirmation only after the email service accepts the request.
