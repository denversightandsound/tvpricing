# DS&S client TV pricing

Client TV prices and photos for Denver Sight and Sound. No dealer costs are stored here.

- `data.json`: the file Skat updates. Commits go straight to `main`.
- `data.good.json`: spare copy kept in git for the current site. The Cloudflare deploy replaces the copy it publishes with the `data.json` that just passed the check. Skat should not edit this file.
- `img/`: product photos
- `docs/private-board.md`: Troy's cutover to Cloudflare Access. Nothing there is live until those steps are done.

A push to `main` is still accepted either way. GitHub Actions checks `data.json` first. A good file may deploy to Cloudflare Pages. A bad file does not deploy, and the last Cloudflare deployment stays up. Until the cutover in `docs/private-board.md`, GitHub Pages still publishes `main` and the prices are still public.
