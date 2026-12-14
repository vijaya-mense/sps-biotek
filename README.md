# SPS Biotek website handover

The website includes 29 products, their existing product pages and packaging photos. Pages CMS gives editors a form to add products, edit their information and upload or replace packaging photos. New products appear after the original catalogue in alphabetical order.

## Set up the live website and editor

1. Extract the ZIP. Publish the **contents** of `sps-biotek-demo` to the `main` branch of a client-owned private GitHub repository. Check that `.pages.yml`, `build.mjs`, `content/`, and `dist/` sit at the repository root. If using GitHub Desktop, add the extracted project as a local repository, commit the files and choose **Publish repository** with **Keep this code private** selected. [GitHub Desktop publishing guide](https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-an-existing-project-to-github-using-github-desktop)
2. In the client's Cloudflare dashboard, open **Workers & Pages → Create application → Pages**, then choose **Import an existing Git repository**. Select the GitHub repository and use these settings. [Cloudflare Pages Git setup](https://developers.cloudflare.com/pages/get-started/git-integration/)

   | Setting | Value |
   | --- | --- |
   | Production branch | `main` |
   | Framework preset | `None` |
   | Build command | `node build.mjs` |
   | Build output directory | `dist` |
   | Root directory | Leave blank |

3. After deployment, open the `pages.dev` address and check the product catalogue, a product detail page, and the enquiry form. If an earlier demo used Direct Upload, create a Git-connected Pages project for the live site. [Cloudflare Direct Upload guide](https://developers.cloudflare.com/pages/get-started/direct-upload/)
4. Have the repository owner sign in to [Pages CMS](https://app.pagescms.org/) with GitHub, install the Pages CMS GitHub App for the SPS Biotek repository, and open the project on `main`. The supplied `.pages.yml` sets up **Products** and **Product photos**. [Pages CMS quick start](https://pagescms.org/docs/quick-start/)
5. Open **Collaborators** in Pages CMS and invite the client's product editors by email. They can sign in with the invited address. Product editing, photo uploads and basic collaborators are available on the free plan. [Editor invitations](https://pagescms.org/docs/guides/collaborators/) · [Pages CMS pricing](https://pagescms.org/pricing/)

## Add or edit a product

1. Sign in to Pages CMS and open the SPS Biotek project on `main`.
2. Go to **Products → Add a product**. To edit one, open its entry in the list.
3. Fill in the name, category, product type, short summary and description. Use the approved label or catalogue for benefits, composition, crop guidance and dosage. Select crop filters if applicable. **Show in Crop Solutions** includes the entry there when it has at least one crop filter.
4. Open **Product photo** and upload a JPG, PNG or WebP up to 2 MB, or select one from the library. Use a photo of the actual packaging. A tightly cropped image with a transparent background works best. To replace a photo, select the new one on the product and save. Keep library photos that are in use. [Pages CMS media guide](https://pagescms.org/docs/guides/media/)
5. Select **Create entry** or **Save**. When the Cloudflare deployment finishes, the new entry will have its own product page and appear in the catalogue and enquiry list. For a review before publishing, edit a Git preview branch and merge it into `main` after approval. [How Pages CMS publishing works](https://pagescms.org/docs/how-it-works/)

## Preview locally

Run these commands from the extracted project folder using Node.js 22 and Python 3. The `dist/assets` folder holds the website's design assets and CMS photos, so keep it with the source files.

```sh
node build.mjs
python -m http.server 4173 --directory dist
```

Open [the local preview](http://localhost:4173/) in your browser.

## Set the public address and get indexed on Google

1. After the first deployment, copy the public HTTPS address you will share. Open the Pages project and go to **Settings → Variables and Secrets**. Add a text variable named `SITE_URL` in **Production** with that address, such as `https://your-project.pages.dev`. If the client uses a custom domain, enter that domain’s HTTPS address instead. Deploy again and open `/sitemap.xml` on the public address. The build updates the sitemap and canonical URLs every time the catalogue changes. [Cloudflare build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)
2. In [Google Search Console](https://search.google.com/search-console), add the exact HTTPS address as a **URL prefix** property. Choose **HTML tag**, copy just the `content` value into a production text variable named `GOOGLE_SITE_VERIFICATION`, deploy again and select **Verify**. If you control the custom domain’s DNS, you can also verify a **Domain** property using Google’s DNS TXT record. Keep the verification value in place. [Search Console verification](https://support.google.com/webmasters/answer/9008080)
3. In Search Console, open **Sitemaps**, submit `sitemap.xml`, and use **URL Inspection → Test live URL → Request indexing** on the homepage. You can use the same check on a product page. Google decides when to index and rank pages. [Google sitemap guide](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [Request indexing](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)

## Review Cloudflare protection

- Cloudflare provides HTTPS on the hosted site and automatically mitigates DDoS attacks. Pages serves static assets through Cloudflare’s cache. The site adds a one-hour browser cache for product photos. Leave Cloudflare Pages’ default caching in place for HTML so catalogue edits can appear after a deployment. [DDoS protection](https://developers.cloudflare.com/ddos-protection/) · [Pages caching](https://developers.cloudflare.com/pages/configuration/serving-pages/)
- To use the domain’s WAF controls, add the client’s domain under **Workers & Pages → your project → Custom domains**, then confirm the website’s DNS record is **Proxied** in Cloudflare. The Free Managed Ruleset is deployed by default on Free plans. Review traffic in the domain’s **Security** dashboard. A proxied site advertises Cloudflare’s IP addresses, and this static Pages project has no separate server IP you need to publish. [Custom domains and WAF](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [Free Managed Ruleset](https://developers.cloudflare.com/waf/get-started/) · [Proxied DNS](https://developers.cloudflare.com/dns/proxy-status/)
- For your custom domain, check that the HTTPS certificate is active and redirect HTTP to HTTPS. **SSL/TLS → Edge Certificates → Always Use HTTPS** applies to the whole domain. If other subdomains still need plain HTTP, use a redirect scoped to the website hostname. After the custom domain works, use a **Bulk Redirect** from the production `pages.dev` hostname to the custom domain, preserving paths and query strings. Update `SITE_URL` and submit the sitemap on the new address. [Free certificates](https://developers.cloudflare.com/ssl/edge-certificates/universal-ssl/) · [Always Use HTTPS](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/) · [Redirect your Pages hostname](https://developers.cloudflare.com/pages/how-to/redirect-to-custom-domain/)
- Keep the production site public and check it in Google’s **URL Inspection** tool after enabling any firewall rules or browser challenges. Restrict deployment previews separately if they need to be private. [Pages previews](https://developers.cloudflare.com/pages/configuration/preview-deployments/) · [Google URL Inspection](https://support.google.com/webmasters/answer/9012289)
