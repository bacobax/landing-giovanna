# Graph Report - landing-giovanna  (2026-12-06)

## Corpus Check
- 47 files · ~10,551 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .ico 1, .css 1)

## Summary
- 274 nodes · 617 edges · 12 communities (9 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1b5a2a91`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- media-manager.tsx
- package.json
- Media API Routes & Auth
- image-storage.ts
- TypeScript Config
- shadcn/ui Config
- layout.tsx
- next
- eslint.config.mjs
- PostCSS Config
- CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `cn()` - 20 edges
2. `next` - 19 edges
3. `compilerOptions` - 17 edges
4. `kindOf()` - 16 edges
5. `Button()` - 15 edges
6. `MediaManager()` - 14 edges
7. `react` - 14 edges
8. `next-auth` - 14 edges
9. `mediaUrl()` - 12 edges
10. `MediaEditor()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `Home()` --calls--> `Landing()`  [EXTRACTED]
  app/page.tsx → components/site/landing.tsx
- `PUT()` --calls--> `replaceImage()`  [EXTRACTED]
  app/api/image/[fileid]/route.ts → lib/image-storage.ts
- `POST()` --calls--> `uploadNewVideo()`  [EXTRACTED]
  app/api/video/route.ts → lib/video-storage.ts
- `AdminPage()` --calls--> `AdminBar()`  [EXTRACTED]
  app/admin/page.tsx → components/admin/admin-bar.tsx
- `AdminPage()` --calls--> `MediaManager()`  [EXTRACTED]
  app/admin/page.tsx → components/admin/media-manager.tsx

## Import Cycles
- None detected.

## Communities (12 total, 3 thin omitted)

### Community 0 - "media-manager.tsx"
Cohesion: 0.10
Nodes (46): AdminPage(), metadata, socialLinks, SocialPage(), AdminBar(), draftFrom(), emptyDraft, MediaDraft (+38 more)

### Community 1 - "package.json"
Cohesion: 0.05
Nodes (50): dependencies, class-variance-authority@^0.7.1, cloudinary@^2.11.0, clsx@^2.1.1, dotenv@^17.2.1, lucide-react@^0.525.0, next@15.2.4, next-auth@^4.24.11 (+42 more)

### Community 2 - "Media API Routes & Auth"
Cohesion: 0.10
Nodes (31): handler, DELETE(), GET(), PATCH(), PUT(), GET(), POST(), PUT() (+23 more)

### Community 3 - "image-storage.ts"
Cohesion: 0.11
Nodes (38): DELETE(), GET(), PATCH(), PUT(), RouteContext, CloudinaryAsset, deleteAsset(), deleteImageAsset() (+30 more)

### Community 4 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, baseUrl, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 5 - "shadcn/ui Config"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 6 - "layout.tsx"
Cohesion: 0.32
Nodes (5): fraunces, inter, metadata, RootLayout(), Providers()

### Community 7 - "next"
Cohesion: 0.17
Nodes (13): Home(), About(), values, Contact(), CONTACT_EMAIL_HREF, ThemesStrip(), Landing(), SiteFooter() (+5 more)

### Community 8 - "eslint.config.mjs"
Cohesion: 0.29
Nodes (4): compat, __dirname, eslintConfig, __filename

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `media-manager.tsx`, `package.json`, `Media API Routes & Auth`, `image-storage.ts`, `layout.tsx`?**
  _High betweenness centrality (0.212) - this node is a cross-community bridge._
- **Should `media-manager.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10240655401945725 - nodes in this community are weakly interconnected._
- **Why does `next-auth` connect `Media API Routes & Auth` to `media-manager.tsx`, `package.json`, `image-storage.ts`, `layout.tsx`, `next`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05333333333333334 - nodes in this community are weakly interconnected._
- **Why does `react` connect `media-manager.tsx` to `package.json`, `layout.tsx`, `next`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `Media API Routes & Auth` be split into smaller, more focused modules?**
  _Cohesion score 0.10384615384615385 - nodes in this community are weakly interconnected._
- **Should `image-storage.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11033681765389082 - nodes in this community are weakly interconnected._