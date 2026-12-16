# DS&S client TV pricing

Client-facing TV prices and photos for Denver Sight and Sound, loaded by the password-protected page on denversightandsound.com. No dealer costs are stored here.

- `data.json`: current client prices (updated weekly). This is the file the scraper should edit.
- `data.good.json`: a spare copy of the catalog, used only if `data.json` fails the check and the `last-good` branch can't be reached. The scraper should leave this file alone.
- `img/`: product photos

A push to `main` is still accepted either way. GitHub Actions checks `data.json`. A good file is published by GitHub Pages as it is today, and the check also points the `last-good` branch at that commit. A file that fails the check does not move `last-good`. The page then keeps the last accepted catalog and says what was wrong, instead of replacing the board with a "loading slowly" message.
