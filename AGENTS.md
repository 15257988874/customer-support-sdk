# [AGENTS.md](http://AGENTS.md)

This repository contains a TypeScript customer-support SDK workspace. Read `docs/superpowers/specs/2026-11-27-customer-support-sdk-design.md` before changing public package boundaries or SDK behavior.

## Commands

Run from the repository root after workspace migration:

```bash
npm install
npm run dev
npm run lint
npm test
npm run build
npm run verify
```

The initial Vite application is under `react-app/`. Until the workspace migration is complete, its commands run from that directory with `npm run dev`, `npm run lint`, `npm run build`, and `npm run preview`.

## Architecture

The target npm workspace contains framework-neutral `packages/contracts` and `packages/core`, a `packages/mock-adapter`, React/Vue/Web Components wrappers, and an `apps/demo` double-column customer and agent experience. Dependencies flow from contracts to core and adapters, then wrappers and demo.

Widget and Portal share one client state. The agent workspace uses the same conversation and message protocol. The first delivery uses Mock Adapter and browser persistence. Production backends replace adapters without changing UI business logic.

## Implementation boundaries

- Keep contracts serializable and UI-framework independent.
- Inject auth, transport, realtime, knowledge, storage, notification, telemetry, upload, and AI integrations through adapters.
- Keep browser-only APIs behind runtime guards for SSR.
- Prefer WebSocket with SSE fallback and cursor-based event compensation.
- Use idempotency keys for message sends and version/cursor checks for synchronization.
- Support Unicode Emoji content and the WeChat-like composer behavior described in the design.
- Update API documentation when public types, events, or adapter boundaries change.

OpenSpec is configured in `react-app/openspec/config.yaml`. Use the project OpenSpec skills for OpenSpec change workflows.
