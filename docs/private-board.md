# Private TV pricing board

Nothing in this file turns the board private by itself. The site stays on the public GitHub Pages address until Troy finishes the checklist below. Do the steps in order. The old address keeps working until step 8, so clients are not left without a page.

The new address is `https://clientstore.denversightandsound.com`. The Cloudflare project name is `dss-tv-pricing`, which also creates `https://dss-tv-pricing.pages.dev`. Both have to sit behind Cloudflare Access. A `pages.dev` address that is not behind Access shows the prices to anyone.

Skat keeps committing `data.json` straight to `main`. After this change is on `main`, a good commit is eligible for Cloudflare. A bad `data.json` fails the Pricing data check and Cloudflare keeps the previous deployment.

## Before you start

Sign in to the same Cloudflare account that already serves `ops.denversightandsound.com` and `consults.denversightandsound.com`. You also need admin on the GitHub repo `denversightandsound/tvpricing`.

Create the Pages project with **Direct Upload**. Do not use the "Connect to Git" button. A Git connection publishes every push, including a bad price file, and it cannot be switched to Direct Upload later.

## 1. Create the Pages project

1. In the Cloudflare dashboard, open **Workers & Pages**.
2. Create a project, choose **Pages**, then **Direct Upload** (upload a folder). The project name must be `dss-tv-pricing`.
3. You can upload any small placeholder for the first time, or wait for the GitHub Action to publish the real site after step 4. The placeholder must not be a copy of the price list if Access is not on yet.
4. Leave preview deployments off if the project offers that choice. This repo's Action deploys `main` only. It does not publish a public preview for pull requests.

## 2. Add the custom domain, then wait for the certificate

1. Open the `dss-tv-pricing` project, then **Custom domains**, then **Set up a custom domain**.
2. Enter `clientstore.denversightandsound.com`.
3. Because `denversightandsound.com` is already on this Cloudflare account, accept the DNS record Cloudflare offers. It should be a CNAME for `clientstore` pointing at `dss-tv-pricing.pages.dev`. Do not add a second, conflicting record.
4. Wait until the domain shows as **Active** and the certificate is issued.

Add this domain before you put Access on it. Cloudflare cannot attach a Pages custom domain to a hostname that already has an Access policy. If the certificate seems stuck, Access may be blocking `http://clientstore.denversightandsound.com/.well-known/acme-challenge/`. Finish the certificate first.

## 3. Turn on Cloudflare Access

Access is in the **Zero Trust** dashboard (`https://one.dash.cloudflare.com`). The free plan covers up to 50 people. A first-time setup asks you to name a team. Use the existing team if this account already has one.

### Turn on email PIN login

1. Open **Zero Trust** > **Settings** > **Authentication** (sometimes labeled **Login methods** or **Identity providers**).
2. Add **One-time PIN** if it is not already listed.
3. Leave it available. The allow list in the next section decides who is allowed to ask for a PIN. Do not choose a rule that says any email address may request a PIN. That would let the public in.

### Make one group for client emails

1. Open **Access** > **Access groups** > **Add a group**.
2. Name it `TV pricing clients`.
3. Under **Include**, choose **Emails** and add your own address first. Add client addresses now if you already have them.
4. Save the group.

Adding or removing a person later is one edit to this group. You do not have to touch each application again.

- **Add a client:** open the group, add the email address, save.
- **Remove a client:** delete that email, save. A phone that already signed in stays in until the session ends. To cut it off immediately, open **Access** > **Users** (or the login logs), find that email, and revoke the session.

### Lock the pages.dev addresses

The Pages "enable access" button protects preview links only. The production `dss-tv-pricing.pages.dev` address needs its own lock. Cloudflare's current sequence is:

1. Open **Workers & Pages** > `dss-tv-pricing` > **Settings** > **General**.
2. Select **Enable access policy**. That creates a policy for preview hostnames (`*.dss-tv-pricing.pages.dev`).
3. Select **Manage** on that policy. In **Access** > **Applications**, open the new application and **Configure**.
4. Under **Public hostname**, delete the `*` in the subdomain field so the application covers `dss-tv-pricing.pages.dev` itself, then save. Rename the application if Cloudflare asks you to, so the name does not collide.
5. Go back to the Pages project settings and select **Enable access policy** again. That recreates protection for the preview hostnames.
6. Confirm **Access** > **Applications** now lists two applications: one for `dss-tv-pricing.pages.dev` and one for `*.dss-tv-pricing.pages.dev`.

On both applications, set the policy:

- Action: **Allow**
- Include: **Access group** > `TV pricing clients`
- Session duration: **7 days** (long enough for the shop iPhone; shorten it if you want people to sign in more often)

Remove any default rule that allows everyone in the organization, or anyone with a PIN, unless that rule is limited to the same email group.

### Lock the custom domain

1. **Access** > **Applications** > **Create new application** > **Self-hosted**.
2. Name it `DS&S TV pricing`.
3. Public hostname: `clientstore.denversightandsound.com`. Pick the domain from the dropdown. Leave the path empty so the whole site is covered, including `data.json` and the photos.
4. Use the same Allow policy: group `TV pricing clients`, session duration 7 days.
5. Create the application.

A custom domain whose `pages.dev` host is protected, but which has no application of its own, can show a login page that never lets anyone in. The separate application is required.

### Email PIN, or one shared login

**Email PIN (use this for clients).** Each person types their own email. If that address is in `TV pricing clients`, Cloudflare sends a code. The code expires in about 10 minutes and works once. Removing the email removes that person.

**Shared login.** Put one shop mailbox, such as `pricing@denversightandsound.com`, in the group and share that inbox with staff. Everyone uses the same address and the same code. You cannot remove one person without changing the mailbox. Use this only for staff, not for a long client list.

## 4. Give GitHub the deploy token

Do this only after Access is on for both hostnames. The first real deploy contains the price list.

1. In the Cloudflare dashboard, open **My Profile** > **API Tokens** > **Create Token** > **Custom token**.
2. Name it `tvpricing pages deploy`.
3. Permission: **Account** > **Cloudflare Pages** > **Edit**. The Read permission is not enough.
4. Account resources: the account that owns `denversightandsound.com`.
5. Create the token and copy it. Cloudflare shows it once.
6. On the domain overview page, copy the **Account ID**.
7. On GitHub, open `denversightandsound/tvpricing` > **Settings** > **Secrets and variables** > **Actions**.
8. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

Until those two secrets exist, the deploy step skips and the board stays on GitHub Pages. A skipped deploy is not a failed price check.

## 5. Publish this change, then prove the lock

1. Merge the pull request that added this guide. The next push to `main` runs **Pricing data**. The validate job must pass. The deploy job then uploads the site.
2. Open a private browser window to `https://clientstore.denversightandsound.com`. You should get an email PIN page before any TV or price. Sign in with your allow-listed email and confirm the board loads.
3. In the same private window, open `https://dss-tv-pricing.pages.dev` and a made-up preview name such as `https://preview.dss-tv-pricing.pages.dev`. Each one should ask for a PIN before showing prices.
4. From a terminal, this must not print a TV price. A login redirect or a Cloudflare Access block is the right result:

   ```
   curl -sI https://clientstore.denversightandsound.com/data.json
   curl -sI https://dss-tv-pricing.pages.dev/data.json
   ```

   If either command returns JSON, Access is not covering that hostname. Stop the cutover and fix Access before the next step.

## 6. Point the old client page at the new address

`https://denversightandsound.com/tv-pricing-clients/` is the page clients already have. After step 5 succeeds, edit that WordPress page so it sends people to `https://clientstore.denversightandsound.com`. A redirect is enough. Remove the pasted pricing widget so the WordPress page is not a second copy of the prices.

The old GitHub Pages address still works during this edit, so the change is not a blackout. Tell clients the new bookmark after you have signed in yourself and seen the board.

## 7. Turn off GitHub Pages

In the GitHub repo, open **Settings** > **Pages** and set the source to **None**. `https://denversightandsound.github.io/tvpricing/` should stop serving the catalog. The Cloudflare address is now the only live board.

## 8. Make the GitHub repo private

In the GitHub repo, open **Settings** > **General** > **Danger zone** > **Change visibility** > **Private**.

Do this after Pages is off. A public repo still shows `data.json` even when the website is locked.

Confirm Skat's cloud agent can still push one test edit of `data.json` to `main`. The owner's GitHub connection should keep working on a private repo that the owner can push to. If the push is rejected, the agent's GitHub access needs to be granted on the private repo before the next price update.

Secrets from step 4 stay in place when the repo becomes private.

## What Skat changes after the repo is private

Two habits, and nothing else. Commits of `data.json` straight to `main` stay the same.

1. Stop downloading `https://denversightandsound.github.io/tvpricing/data.json`. That address is public and, after step 7, it is gone. Read `data.json` from GitHub with the authenticated GitHub file tool before editing.
2. After the commit, look at the **Pricing data** GitHub Action instead of downloading the site. A green validate job and a green deploy job mean Cloudflare published the file. A red validate job means the file was rejected and the live board was left on the previous deployment.

Do not commit `data.good.json`. The deploy copies the accepted `data.json` into that spare file on the site. The page uses the spare file, then the copy saved on the phone, if the new file will not load. It does not call GitHub.

## If a price update looks wrong

The check rejects a file that is not JSON, that has fewer than 50 or more than 400 TVs, that has a missing or duplicate model, that has a price that is not a real number, that has our price above the comparison price, or that still says "to confirm". A smaller TV that costs less than a larger one is allowed.

Fix `data.json` and push again. Cloudflare updates only when that push passes. The previous live deployment stays up until then.
