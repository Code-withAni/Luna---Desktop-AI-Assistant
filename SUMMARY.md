# Luna - Phase 0 Foundation

## Goal
Build Phase 0 foundation of Luna AI desktop assistant: project scaffold, frontend (React/TypeScript/Vite/Tailwind/shadcn), backend (FastAPI/SQLite/LanceDB), Rust Tauri commands, and dev tooling wiring.

## Constraints & Preferences
- Tech stack strict: Tauri v2 (Rust), React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, Framer Motion, Lucide React, Zustand, TanStack Query, FastAPI, Python, LM Studio (qwen3-4b-instruct-2507), SQLite, LanceDB, sentence-transformers, REST, WebSocket, Pytest, Vitest, Tauri Bundler
- No assistant features, chat, memory, or agents in Phase 0
- Strict TypeScript, no `any`, modular architecture, no placeholder code that cannot run

## Progress

### Done
- Tauri v2 + React 19 + TypeScript + Vite scaffold via `pnpm create tauri-app`
- All frontend deps: shadcn/ui, Tailwind CSS v4 (@tailwindcss/vite), Framer Motion v12, Lucide React, Zustand, TanStack Query, Vitest, clsx, tailwind-merge, class-variance-authority, concurrently, jsdom, lightningcss
- `src/providers/QueryProvider.tsx` (TanStack Query wrapper)
- `src/stores/appStore.ts` (Zustand with backendStatus, osInfo, isReady)
- `src/components/LunaScreen.tsx` (placeholder fetching /health and get_os_info)
- `src/components/ui/button.tsx`, `card.tsx` (shadcn)
- `src/lib/utils.ts` (cn helper)
- `src/__tests__/placeholder.test.ts` (Vitest)
- `vitest.config.ts`
- Backend structure: `routers/`, `services/`, `models/`, `database/`, `tests/`
- `backend/main.py`: FastAPI app with CORS, lifespan
- `backend/routers/health.py`: GET /health
- `backend/routers/chat.py`: WS /ws/chat echo
- `backend/routers/ai.py`: POST /ai/ping (LM Studio proxy)
- `backend/services/llm_service.py`: httpx client to LM Studio (OpenAI-compatible API at localhost:1234/v1)
- `backend/database/sqlite.py`: SQLAlchemy + conversations table
- `backend/database/lancedb.py`: LanceDB with vectors table
- `backend/tests/test_health.py`: Pytest health test
- `backend/pyproject.toml` with pinned deps
- Rust `commands.rs`: `get_os_info()`
- Rust `lib.rs`: registers shell plugin + commands handler
- Tauri config: window 1024x768, CSP for localhost:8020, beforeDevCommand
- `.cargo/config.toml`: GNU target + MinGW linker
- `.gitignore`
- **Rust compiles**: switched to `stable-x86_64-pc-windows-gnu` Rust host toolchain, added MinGW-w64 (D:\mingw64), removed `cdylib` crate type to avoid PE export limit (94792 symbols from `windows` crate exceeds 65535 max)
- `pnpm build` succeeds (tsc + Vite)
- `pnpm test` (Vitest) passes
- `pnpm test:backend` (Pytest) passes
- Backend `/health` returns `{"status":"ok"}`

### In Progress / Next Steps
1. **Restore `cdylib` for `pnpm tauri build`**: The `cdylib` crate type is removed because `ld`/`lld` linkers have a 65535 PE export limit. Need MSVC `link.exe` or a workaround to produce the DLL for Tauri bundling.
2. **`pnpm tauri build --no-bundle`**: Full production build.
3. **Install LM Studio with qwen3-4b-instruct-2507** for AI features.
4. **Tag v0.1.0-alpha**: Phase 0 complete milestone.

## Key Decisions
- **Rust host toolchain**: switched from `stable-x86_64-pc-windows-msvc` to `stable-x86_64-pc-windows-gnu` because MSVC `link.exe` is unavailable (0.26 GB free on C:\ prevented VS Build Tools install). GNU target avoids MSVC linker dependency entirely.
- **MinGW-w64**: installed to `D:\mingw64` (14.2.0, win32-seh-ucrt). Both host and target Rust code compile with `x86_64-w64-mingw32-gcc` as linker.
- **Tailwind v4**: uses `@tailwindcss/vite` + Lightning CSS (not PostCSS) to avoid interference from parent `D:\postcss.config.js`.
- **`cdylib` removed**: `Cargo.toml` uses `crate-type = ["staticlib", "rlib"]` because the `windows` crate produces 94792 exported symbols, exceeding the PE 65535 limit when linked with `ld`/`lld`. The `cdylib` is needed only for Tauri bundling/dev-server hot-reload.
- **Project location**: `D:\luna` (not `D:\Luna AI Assistant\luna`) to avoid Rust linker failure on paths with spaces.

## Relevant Files
- `D:\luna\.cargo/config.toml`: Rust linker config (GNU target + MinGW)
- `D:\luna\src-tauri\Cargo.toml`: crate-type = ["staticlib", "rlib"]
- `D:\luna\src-tauri\src\commands.rs`: Rust get_os_info
- `D:\luna\src-tauri\src\lib.rs`: Tauri app builder
- `D:\luna\src-tauri\src\main.rs`: Binary entry point
- `D:\luna\src-tauri\tauri.conf.json`: Tauri config
- `D:\luna\src\components\LunaScreen.tsx`: Main screen
- `D:\luna\vite.config.ts`: Vite with @tailwindcss/vite
- `D:\luna\backend/main.py`: FastAPI entry
- `D:\luna\backend/routers/`: Health, Chat, AI endpoints
- `D:\luna\backend/services/llm_service.py`: LM Studio client (OpenAI-compatible API)
- `D:\luna\backend/database/`: SQLite + LanceDB init
- `D:\mingw64\mingw64\bin\x86_64-w64-mingw32-gcc.exe`: MinGW linker
