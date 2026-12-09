# Leonis frontend references

Keep important frontend research and asset references here. Record the research
date, issue, original source URL, decision, affected files and limitations. Shared
livestock, record-quality and financial research belongs in the
[backend research register](../leonis-backend/REFERENCES.md); link to it rather
than duplicating its findings. If the backend checkout is unavailable, retain
new source notes here until they can be linked from the owning repository.

## Landing-page photography

**Registered:** 19 November 2026 from the existing implementation; original research date not recorded here. The external page was not fetched again for this update.

- **Source/credit:** [Azat Kılınç on Unsplash — sleeping cat by a window](https://unsplash.com/photos/sleeping-orange-and-white-cat-by-window-YMEC22V5uLE).
- **Use:** landing-page cat photograph, stored at [public/leonis-cat.jpg](public/leonis-cat.jpg), with the credit link rendered by [Landing.jsx](src/pages/Landing.jsx).
- **Original asset endpoint used:** [Unsplash image](https://images.unsplash.com/photo-1560948799-e17458123a9a?auto=format&fit=crop&w=1800&q=85).
- **Limit:** this records the existing asset source and credit; it is not a fresh license review.

## Typography

**Registered:** 19 November 2026 from [index.html](index.html).

- **Resource:** [Google Fonts stylesheet for DM Sans and Noto Naskh Arabic](https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;650;700&family=Noto+Naskh+Arabic:wght@400;500;600;700&display=swap).
- **Use:** the current Latin/Urdu font pairing. [Shared tokens](src/index.css) contain the corresponding font-family declarations.
- **Limit:** an implementation resource, not evidence that every device has been visually tested.

## Design decisions supplied by the owner

The mobile-first layout, English/Urdu RTL support, liquid-glass-inspired buttons
and Tailwind-first preference are project requirements from the owner. They are
not claims of compliance with an Apple design specification or an externally
validated design system. See [AGENTS.md](AGENTS.md) for the current styling rules.

## Barn screens and report export

**Registered:** 19 November 2026, implementation evidence rather than new external research.

- [Barn screens](src/pages/barns/) and [translations/formatting](src/lib/barn.js) implement the owner's mobile-first, Tailwind-first, English/Urdu requirements using the existing UI system.
- Financial/production definitions come from the [backend specification and source mapping](../leonis-backend/docs/barn-dashboard-research.md), with [implemented report rules](../leonis-backend/docs/barn-dashboard.md). They are provisional product decisions informed by the primary sources in the backend register.
- Browser checks used the real isolated API/PostgreSQL database. Mobile widths, dark mode, RTL, payments, transfers and rendered English/Urdu PDFs were checked. This does not substitute for owner validation or external accounting review.

## New entry template

- **Date researched:** YYYY-MM-DD, or explicitly unknown.
- **Issue / question:** What problem was being investigated?
- **Source:** Original publisher, title, direct URL and relevant section/page.
- **Used for:** The decision, pattern or asset it supported.
- **Affected work:** Components, styles, tests or documentation links.
- **Limits / follow-up:** Age, access restrictions, assumptions and open questions.

## Workspace navigation and signup

**Registered:** 20 November 2026. **Source:** the owner's approved one-login Pets/Livestock split; no external research used.
**Use:** signup choice, saved account preferences, workspace dropdown/settings, separate pet/cattle lists/forms, and conditional barn navigation with shared commerce.
**Affected work:** [workspace strings](src/lib/workspace.js), [provider](src/components/WorkspaceProvider.jsx), [settings](src/pages/Workspaces.jsx), and [backend contract/backfill notes](../leonis-backend/docs/workspaces.md).
**Limits:** navigation preferences are not permissions; disabling a workspace retains records and existing owner-scoped record links.

## Existing-hosting release preparation

**Researched:** 20 November 2026.
**Issue:** configure v2 builds without changing the owner's Vercel/Render hosting.

- [Vercel: supported Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) supports the bounded `engines.node: 24.x` declaration in [package.json](package.json). Platform settings still need checking on the existing project.
- [Vercel: Vite, environment variables and SPA deep links](https://vercel.com/docs/frameworks/frontend/vite) informs the build-variable and route-reload checks in the [release guide](../leonis-backend/docs/deploy-v2.md). The existing SPA rewrite is retained; production routes have not been re-tested in the cloud for this update.
- The production API hostname comes from this repository's README, not authenticated hosting-dashboard inspection. `VITE_API_URL` is public and includes `/api`. Preview frontends require an explicit backend CORS allowlist entry.

**Related work:** runtime metadata in package/lock files, README commands and the shared release guide. These sources describe platform behavior; they do not confirm live project settings or deployment success.

## Authenticated Vercel release inspection

**Checked:** 20 November 2026, after the owner authorized team access.

- **Target:** team `umair-iqbal-projects` (`team_ccX4WP2OdLmzaYOWueANezns`), project `pawpal` (`prj_y5f5XOMdECDq48FmhFLTTElmGtdm`), connected to `umair-iqbal-61/leonis-frontend`.
- **Direct evidence:** Vercel project/deployment APIs, [build settings](https://vercel.com/umair-iqbal-projects/pawpal/settings/build-and-deployment), and [production environment](https://vercel.com/umair-iqbal-projects/pawpal/settings/environments/production). Production tracks `main`, custom domains auto-assign, Node is `24.x`, framework is Vite and root directory is unset. Build/output/install overrides are disabled; detected defaults are in use.
- **Current production:** deployment `dpl_2oUtCasqWLjmGRj19ND6fE1WxxJn`, commit `fab97adeafb6a2220430e626d1e0f67e44ac7db9`, with `pawpal.umairiqbal.tech` assigned. The deployment is READY.
- **Public configuration:** the single `VITE_API_URL` entry targets Production and Preview and matches `https://pawpal-backend-ekyt.onrender.com/api`. Only this public value was retrieved; no secret was requested or copied to an environment file.
- **Preview protection:** Vercel Authentication is enabled for deployments outside custom domains. A `version-two` push creates a protected preview while `main` continues serving production. Preview browser requests to the production API are outside its existing CORS allowlist, so this preview is for interface/build review; full API workflows were checked locally and require the controlled backend/frontend release.
- **Limits:** inspection did not alter project settings or deploy production. Source/provider settings, not assumptions from an old README, determine the release targets. See the backend [release guide](../leonis-backend/docs/deploy-v2.md).

## Verified protected v2 preview

**Checked:** 20 November 2026, after publishing frontend `version-two`.

- **Source:** commit `bdc031dbbd817150a4f83737199afd162c7376e9`, Vercel deployment `dpl_5czEmqdRv8BbqxGwZNBu2aM9ztAc`, [protected preview](https://pawpal-36yl9p5ci-umair-iqbal-projects.vercel.app). Provider status is READY; the existing custom production domain still points to the prior v1 deployment.
- **Direct browser evidence:** landing/signup, direct `/signup` reloads, 320/390 px widths, light/dark themes and English/Urdu RTL passed. No horizontal overflow was observed. Urdu direction is scoped to the app's `lang="ur" dir="rtl"` wrapper. No accounts/orders were submitted.
- [Vercel: staging and promoting](https://vercel.com/docs/deployments/promoting-a-deployment#staging-and-promoting-a-production-deployment) supports staging a true production build with domain auto-assignment disabled and promoting that same build. This is the proposed publication step, not an action already performed.
- **Limits:** production API CORS excludes preview origins. Full hosted API workflows remain pending the controlled release; preview layout success does not prove them. Exact candidates and proposed actions are in the [production release review](../leonis-backend/docs/v2-production-release-review.md).

## Published v2 frontend

**Checked:** 20 November 2026, after the owner resumed the held production release.

- **Direct evidence:** production build `dpl_6tdh3MqhPWFiULQn7iKdXYWa1pnX`, source `bdc031dbbd817150a4f83737199afd162c7376e9`, is READY. It was staged and inspected before promotion. Vercel's alias API confirms `pawpal.umairiqbal.tech` points to this deployment.
- **Hosted checks:** live store/marketplace API requests complete; marketplace route reload works. Urdu/dark store at 390 px and Urdu/light marketplace at 320 px fit without horizontal overflow and use RTL headings. Production API/CORS and authorization-header preflight pass. Theme/language were restored and viewport reset.
- **Release controls:** production tracks `version-two`; the Dashboard confirms custom-domain auto-assignment is disabled after promotion. No `main` or secret changes were made.
- **Signed-in follow-up:** Pets, Manage workspaces, My orders, Store admin Products and Shipping settings fit at 390 px in Urdu RTL and dark mode. The active Pets workspace persisted after reload. The signed-in account showed no pets or order requests. See [release results](../leonis-backend/docs/v2-release-results.md) for the remaining hosted checks and data-preservation evidence.

## Leonis V2 · Phase 1 typefaces

- **Registered:** 6 December 2026. Newsreader by Production Type and Inter by the Inter Project Authors, both under the SIL Open Font License 1.1. [Newsreader source](https://github.com/productiontype/NewsReader) · [Inter source](https://github.com/rsms/inter) · [Google Fonts delivery CSS](https://fonts.googleapis.com/css2?family=Inter:wght@400..700&family=Newsreader:opsz,wght@6..72,400..600&display=swap)
- **Use and limits:** Self-hosted Latin variable WOFF2 builds for display text and UI in the Phase 1 shell and pet screens. The corresponding license notices are included in `public/fonts/`. Urdu retains the existing Noto Naskh Arabic stack. The Latin files rely on fallback for characters outside their subset.

## Release dependency audit

- **Checked:** 9 December 2026. Scoped updates to [package.json](package.json) and [package-lock.json](package-lock.json) resolve the React Router v7 advisories reported by npm. The browser route-matching advisory applies to the declarative router in `src/App.jsx`. Framework and SSR advisories do not describe the Vite SPA's deployment mode. [Route-matching advisory](https://github.com/advisories/GHSA-x8j4-g9rr-8j87) · [React Router 7.18.7](https://github.com/remix-run/react-router/releases/tag/react-router%407.18.7)
- The same lockfile update patches the Windows `cross-spawn` advisories and the `minimatch` cache advisory. Both packages are ESLint development dependencies. `npm audit` reported zero known advisories after the update. [cross-spawn advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) · [minimatch advisory](https://github.com/advisories/GHSA-3924-r96c-gp9w)
