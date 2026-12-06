# Graph Report - landing-giovanna  (2026-12-06)

## Corpus Check
- 51 files · ~12,929 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .ico 1, .css 1)

## Summary
- 291 nodes · 665 edges · 17 communities (11 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `916de9ea`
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
- gallery.tsx
- eslint.config.mjs
- dependencies
- PostCSS Config
- scripts
- cloudinary
- @radix-ui/react-slot
- tailwind-merge
- CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `cn()` - 23 edges
2. `kindOf()` - 20 edges
3. `next` - 20 edges
4. `compilerOptions` - 17 edges
5. `mediaUrl()` - 16 edges
6. `MediaManager()` - 15 edges
7. `Button()` - 15 edges
8. `next-auth` - 15 edges
9. `react` - 15 edges
10. `MediaEditor()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `Tile()` --calls--> `cn()`  [EXTRACTED]
  components/site/gallery.tsx → lib/utils.ts
- `Gallery()` --calls--> `cn()`  [EXTRACTED]
  components/site/gallery.tsx → lib/utils.ts
- `ReelStrip()` --calls--> `cn()`  [EXTRACTED]
  components/site/gallery.tsx → lib/utils.ts
- `ReelSlide()` --calls--> `cn()`  [EXTRACTED]
  components/site/reel-viewer.tsx → lib/utils.ts
- `SocialPage()` --calls--> `Logo()`  [EXTRACTED]
  app/social/page.tsx → components/site/site-header.tsx

## Import Cycles
- None detected.

## Communities (17 total, 6 thin omitted)

### Community 0 - "media-manager.tsx"
Cohesion: 0.11
Nodes (36): metadata, socialLinks, SocialPage(), draftFrom(), emptyDraft, MediaDraft, MediaEditor(), chipStyle (+28 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, eslint@^9, eslint-config-next@^15.5.29, tailwindcss@^4, @tailwindcss/postcss@^4, tw-animate-css@^1.3.5, @types/node@^20, @types/react@^19 (+14 more)

### Community 2 - "auth.ts"
Cohesion: 0.21
Nodes (11): handler, TOO_MANY_ATTEMPTS, Attempt, attempts(), clearFailures(), clientIp(), isLockedOut(), keyFor() (+3 more)

### Community 3 - "store-utils.ts"
Cohesion: 0.08
Nodes (49): DELETE(), GET(), PATCH(), PUT(), RouteContext, GET(), POST(), POST() (+41 more)

### Community 4 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, baseUrl, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 5 - "shadcn/ui Config"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 6 - "next"
Cohesion: 0.12
Nodes (17): AdminPage(), PUT(), GET(), fraunces, inter, metadata, RootLayout(), AdminBar() (+9 more)

### Community 7 - "gallery.tsx"
Cohesion: 0.14
Nodes (27): Home(), About(), values, Contact(), Filter, filterLabels, Gallery(), ReelStrip() (+19 more)

### Community 8 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 9 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, dotenv@^17.2.1, lucide-react@^0.525.0, mongodb@^6.18.0, next@^15.5.29, next-auth@^4.24.15 (+9 more)

### Community 11 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `media-manager.tsx`, `package.json`, `store-utils.ts`, `gallery.tsx`, `dependencies`?**
  _High betweenness centrality (0.207) - this node is a cross-community bridge._
- **Should `media-manager.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11170212765957446 - nodes in this community are weakly interconnected._
- **Why does `next-auth` connect `next` to `media-manager.tsx`, `package.json`, `auth.ts`, `store-utils.ts`, `dependencies`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.1225296442687747 - nodes in this community are weakly interconnected._
- **Why does `react` connect `media-manager.tsx` to `package.json`, `dependencies`, `next`, `gallery.tsx`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `store-utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08287961282516637 - nodes in this community are weakly interconnected._
- **Should `TypeScript Config` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._