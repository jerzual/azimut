# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, etc.) working in this repository.

## Project Overview

Azimut is a turn-based party survival game built with Angular 22 and a custom TypeScript game engine. Players control a party of 1-4 heroes in a shared world with 12-hour turn cycles, exploring procedurally generated city-like areas with various biomes. Rendering uses Three.js via angular-three v5 for isometric/3D sprite-based graphics. Game design notes live in [`doc/design-document.md`](./doc/design-document.md).

## Development Commands

**Package manager is `pnpm`**. Requires Node >= 26 (`engines` in package.json).

### Local Development

- `pnpm start` - Start Angular dev server (`ng serve`, <http://localhost:4200>)
- `pnpm build` - Production build with SSR
- `pnpm serve` - Start the production SSR server (`node dist/server/server.mjs`)

### Testing

- `pnpm test` - Run all unit tests (`ng test`, Angular's `@angular/build:unit-test` builder running Vitest, setup in `src/test-setup.ts`)
- `pnpm test:watch` - Run tests in watch mode
- `pnpm test --include src/path/to/file.spec.ts` - Run a single test file (there is no standalone vitest config, so plain `npx vitest` won't pick up the Angular setup)

### Code Quality

- `pnpm lint` - Run ESLint on TypeScript and HTML files (`ng lint`)
- `pnpm lint:fix` - Auto-fix lint issues
- `pnpm format` - Format all files with oxfmt (config in `.oxfmtrc.json`)
- `pnpm format:check` - Check formatting without modifying

### Schema Generation

- `pnpm gen` - Generate TypeScript types from all JSON schemas
- `pnpm gen:config` - Generate `config.schema.ts` from `config-schema.json`
- `pnpm gen:sprites` - Generate `sprites.schema.ts` from `sprites-schema.json`

### Docker / Full Stack

- `make start` - Start docker-compose stack (CouchDB + server + Playwright)
- `make stop` - Stop docker containers
- `make build` - Build the app (installs deps if needed)
- `make init` - Initialize CouchDB collections
- `make test` - Run Playwright e2e tests against docker stack (test runner runs locally and connects to the browser container via `PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:3000/`; requires `make start`)

## Code Style Guidelines

- **TypeScript**: Use strict typing, avoid `any`, prefer inference when obvious
- **Components**: Standalone with OnPush change detection, inline templates/styles
- **State**: Use signals (`signal()`, `computed()`) over observables when possible
- **Templates**: Use native control flow (`@if`, `@for`, `@switch`) not directives
- **Imports**: Group by source (Angular, third-party, app modules)
- **Naming**: kebab-case for files/selectors, PascalCase for classes, camelCase for methods
- **Error Handling**: Use typed error objects, handle errors at appropriate levels

### Angular Patterns

- Use `input()`/`output()` functions instead of decorators
- Use `inject()` instead of constructor injection
- Prefer reactive forms over template-driven forms
- Use class bindings instead of `ngClass`/`ngStyle`
- Components should have single responsibility

### File Naming Conventions

All files use **kebab-case** with a type suffix:

- **Engine classes**: `actor.class.ts`, `entity.class.ts`, `tile.class.ts`
- **Interfaces**: `level.interface.ts`, `grid.interface.ts`, `player.interface.ts`, `message.interface.ts`
- **Behaviors**: `fightable.behavior.ts`, `has-inventory.behavior.ts`, `movable.behavior.ts`
- **Systems**: `audio.system.ts`, `movement.system.ts`, `dialogue.system.ts`
- **Constants** (`src/constants/`): `colors.const.ts`, `directions.const.ts`, `keys.const.ts`
- **Angular files**: follow standard Angular conventions (`*.component.ts`, `*.service.ts`, `*.store.ts`)
- Barrel exports via `index.ts` files
- Sprite sheets and game data in `src/assets/` with JSON schema-driven type generation

## Architecture Overview

### Game Engine (`src/engine/`)

Custom TypeScript engine using an Entity-Behavior pattern:

- **Entity** (`entity.class.ts`) - Base class with `uuid` (nanoid) and a `behaviors[]` array. All game objects extend this.
- **Actor** (`actor.class.ts`) - Extends Entity. Has `actionPoints`, `life`, `items`, `actionsQueue`, and `status` (PATROLLING, FIGHTING, IDLING, DEAD). Created via `actorFactory()`.
- **Behavior** (`behaviors/behavior.class.ts`) - Components attached to entities. Each has a `type` from the `Behaviors` enum, `uuid`, `execute()` method, and an `agent` object holding state. Created via `behaviorFactory()`. Enum types: EnvironmentAware, Fightable, Droppable, Pickupable, Pathfollower, ActionPoints, HasInventory, HasHealth. Some behavior files (`movable`, `drawable`, `follower`, `hero-chaser`, `player-aware`) are not yet in the enum, and some enum entries have no file.
- **Level** (`level.interface.ts`) - Map interface with `tiles[]`, `width`, `height`, and `LevelType` enum (CAVERN, BUILDING_FLOOR, OPEN_FIELD, URBAN_AREA).
- **Party** (`party.class.ts`) - Groups of actors controlled by a player.
- **Turn** (`turn.class.ts`) - Turn-based game state management.
- **Systems** (`src/engine/systems/`) - `audio.system.ts`, `movement.system.ts`, `dialogue.system.ts`.

### World Generation (`src/world/`)

- **City** (`city.class.ts`) contains multiple `Level` instances (min 512px size).
- **Builders** (`src/world/builder/`): `city.builder`, `level.builder`, `hero.builder`, `road-digger.builder`, `square.builder`, `story.builder`, `random.builder` (seeded mulberry32 PRNG — use it instead of `Math.random()` for reproducible generation).
- Biomes (`BiomeType` in `src/engine/biome.enum.ts`): Airport, Country, Desert, Urban, Residential, Downtown, Swamp.

### Angular Application (`src/app/`)

**Routing** (lazy-loaded):

- `''` → HomeComponent
- `'games'` → game routes (`''` → GamesListComponent, `':id'` → GameComponent)
- `'admin'` → admin routes (`''` → AdminRootComponent)

**State Management** - @ngrx/signals with `signalStore`:

- `GameStore` (`src/app/game/services/game.store.ts`) - Entity collection for games, uses `withEntities<Game>()`, `withDevtools()`, computed signals for selection/sorting.
- `UserInterfaceStore` (`src/app/ui/services/user-interface.store.ts`) - UI state (overlay, dialog, dimensions) + widget entities.

**Feature Areas**:

- `core/` - Services: config (with ConfigRepository), keyboard input, gamepad input, window management
- `game/` - Game lifecycle: store, service, list/play components
- `scene/` - Three.js 3D rendering via angular-three v5 (`NgtCanvas` from `angular-three/dom`, `*canvasContent` directive, `extend()`, `CUSTOM_ELEMENTS_SCHEMA` for ngt-\* elements). Requires `provideNgtRenderer()` in app config.
- `ui/` - Widget system: draggable widgets with container management
- `admin/` - Admin dashboard

### Technology Stack

- **3D**: Three.js via angular-three v5 (custom elements with `ngt-` prefix, `angular-three/dom` for canvas)
- **State**: @ngrx/signals (`signalStore`, `withEntities`, `withState`, `withComputed`, `withMethods`) + @angular-architects/ngrx-toolkit
- **Noise**: fast-simplex-noise for terrain
- **Installed but not yet imported**: ROT.js (procedural generation), Tone.js + Tonal (music/sound)
- **Backend**: Fastify SSR server + CouchDB (via docker-compose)
- **Testing**: Vitest v5 (via Angular's unit-test builder) + @testing-library/angular + Playwright for e2e

### Build & Tooling

- **Angular CLI** with `@angular/build:application` builder
- **SSR enabled**: output mode `server`, entry points `main.server.ts` and `server.ts`
- **Schematics defaults**: `inlineStyle: true`, `inlineTemplate: true`, `standalone: true`, `changeDetection: 'OnPush'`
- **TypeScript**: 6.0, ES2022 target, strict mode, strict Angular templates/injection
- **ESLint**: Flat config (`eslint.config.mjs`), angular-eslint + typescript-eslint, component prefix `app`
- **oxfmt**: For formatting (a legacy `.prettierrc` still exists but is not used by the scripts)
