# Graph Report - landing-giovanna  (2026-12-06)

## Corpus Check
- 50 files · ~11,524 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .ico 1, .css 1)

## Summary
- 282 nodes · 632 edges · 12 communities (9 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f192faeb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- media-manager.tsx
- package.json
- auth.ts
- store-utils.ts
- TypeScript Config
- shadcn/ui Config
- next
- next
- eslint.config.mjs
- PostCSS Config
- CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `cn()` - 20 edges
2. `next` - 20 edges
3. `compilerOptions` - 17 edges
4. `kindOf()` - 16 edges
5. `MediaManager()` - 15 edges
6. `Button()` - 15 edges
7. `next-auth` - 15 edges
8. `react` - 14 edges
9. `mediaUrl()` - 12 edges
10. `MediaEditor()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `AdminPage()` --calls--> `MediaManager()`  [EXTRACTED]
  app/admin/page.tsx → components/admin/media-manager.tsx
- `GET()` --calls--> `getImageById()`  [EXTRACTED]
  app/api/image/[fileid]/route.ts → lib/store-utils.ts
- `Home()` --calls--> `Landing()`  [EXTRACTED]
  app/page.tsx → components/site/landing.tsx
- `SocialPage()` --calls--> `Logo()`  [EXTRACTED]
  app/social/page.tsx → components/site/site-header.tsx
- `SiteHeader()` --calls--> `cn()`  [EXTRACTED]
  components/site/site-header.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (12 total, 3 thin omitted)

### Community 0 - "media-manager.tsx"
Cohesion: 0.11
Nodes (43): metadata, socialLinks, SocialPage(), draftFrom(), emptyDraft, MediaDraft, MediaEditor(), chipStyle (+35 more)

### Community 1 - "package.json"
Cohesion: 0.05
Nodes (52): dependencies, class-variance-authority@^0.7.1, cloudinary@^2.11.0, clsx@^2.1.1, dotenv@^17.2.1, lucide-react@^0.525.0, mongodb@^6.18.0, next@^15.5.29 (+44 more)

### Community 2 - "auth.ts"
Cohesion: 0.17
Nodes (14): handler, PUT(), authOptions, TOO_MANY_ATTEMPTS, Attempt, attempts(), clearFailures(), clientIp() (+6 more)

### Community 3 - "store-utils.ts"
Cohesion: 0.08
Nodes (48): DELETE(), GET(), PATCH(), PUT(), RouteContext, GET(), POST(), GET() (+40 more)

### Community 4 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, baseUrl, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 5 - "shadcn/ui Config"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 6 - "next"
Cohesion: 0.15
Nodes (16): AdminPage(), fraunces, inter, metadata, RootLayout(), AdminBar(), LoginDialog(), Providers() (+8 more)

### Community 7 - "next"
Cohesion: 0.23
Nodes (11): Home(), About(), values, Contact(), CONTACT_EMAIL_HREF, ThemesStrip(), Landing(), SiteFooter() (+3 more)

### Community 8 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `media-manager.tsx`, `package.json`, `auth.ts`, `store-utils.ts`, `next`?**
  _High betweenness centrality (0.208) - this node is a cross-community bridge._
- **Should `media-manager.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10976430976430976 - nodes in this community are weakly interconnected._
- **Why does `next-auth` connect `next` to `package.json`, `auth.ts`, `store-utils.ts`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05152394775036284 - nodes in this community are weakly interconnected._
- **Why does `react` connect `next` to `media-manager.tsx`, `package.json`, `next`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `store-utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08106473079249849 - nodes in this community are weakly interconnected._
- **Should `TypeScript Config` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._