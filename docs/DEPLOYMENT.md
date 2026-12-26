# Putting the museum online

The build is a folder of plain files. There is no server code, no database, no login and no outside service. Links use `#names`, so no rewrite rules are needed.

## Any static host

1. `npm install && npm test && npm run build`
2. Upload everything inside `dist/`.
3. Serve it over **HTTPS**. Microphone recording and offline use do not work without it.

Suggested caching: `assets/*` for one year (`immutable`); `index.html`, `sw.js` and `manifest.webmanifest` with `no-cache`.

## GitHub Pages

`.github/workflows/pages.yml` is included. Push the project to a repository's `main` branch, then choose **Settings → Pages → Source → GitHub Actions**. The site appears at `https://<user>.github.io/<repository>/`. Relative paths mean the subfolder needs no configuration.

## Your own domain

Point the domain at the host and turn on HTTPS. Use one address from the start: memories are tied to the exact address, so moving to a new domain leaves them behind. If you must move, ask people to save a backup first.

## Mainland China

Nothing in the app loads from Google, a public CDN, an AI service or an analytics service, so nothing inside it should be blocked on its own. Whether the **host** can be reached is a separate question.

| Route | What it needs | Good for |
|---|---|---|
| Overseas host (GitHub Pages, Netlify and others) | Nothing extra | A first test. Speed and access from the mainland can vary by network and by day |
| Hong Kong or Singapore server | A domain. Alibaba Cloud states that no ICP filing is needed for Hong Kong servers | A reasonable middle way |
| Mainland server or CDN | A domain with real-name verification, an ICP filing, then a public security filing | The most reliable access |

What the providers' own pages say (looked up in December 2026):

- A website on a mainland server needs an ICP filing before it opens, and a public security filing within 30 days after that ([Alibaba Cloud](https://help.aliyun.com/en/website/filing-domain-name)).
- The filing numbers go in the site's footer. Add them at the end of `Cabinet` in `src/game/Cabinet.tsx`.
- A mainland CDN also needs the ICP filing, even when the server is elsewhere ([Alibaba Cloud](https://intl.aliyun.com/icp)).
- Alibaba Cloud's FAQ also says sites on servers outside the mainland should complete a public security filing ([FAQ](https://help.aliyun.com/en/icp-filing/basic-icp-service/product-overview/faq-about-icp-filing-applications-in-different-scenarios)). Ask how this applies to you.
- An ICP *filing* covers informational sites. Selling goods or services can require an ICP *licence* ([Cloudflare](https://developers.cloudflare.com/china-network/concepts/icp/)).

Ask a qualified adviser before a mainland launch about three things this project has not settled: whether the site counts as an online game that needs publishing approval, whether personal-information rules apply (the app stores memories only on the device and sends nothing), and whether any historical text or map needs review.

### WeChat

Links open in WeChat's own browser. The game avoids pop-ups, new windows and downloads during play. Recording, file saving and speech may be limited there, so the game offers writing instead when recording fails. **This has not been tested in WeChat.**

### Network test before launch

Use at least one phone on each of China Mobile, China Unicom and China Telecom, in two cities, at a quiet and a busy hour. For each one, check that the first page opens within 5 seconds, an object can be played through, narration speaks, a photograph survives closing the browser, and the page opens again in flight mode.
