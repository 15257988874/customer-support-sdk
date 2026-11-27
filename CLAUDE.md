# [CLAUDE.md](http://CLAUDE.md)

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository status

The repository is a TypeScript customer-support SDK workspace. The current application under `react-app/` is the initial Vite + React shell and also contains the project-level OpenSpec configuration. The SDK implementation is being introduced as a workspace-based monorepo with framework-neutral contracts and core state, followed by React, Vue, Web Components, mock adapter, and demo packages.

The product design is documented in [docs/superpowers/specs/2026-11-27-customer-support-sdk-design.md](docs/superpowers/specs/2026-11-27-customer-support-sdk-design.md). Read it before changing package boundaries or public SDK behavior.

## Commands

Run commands from `react-app/` until the workspace is moved to the repository root.

```bash
npm install
npm run dev
npm run build
npm run lint
npm run preview
```

The current scaffold does not yet define a test script. When the test toolchain is added, keep a root `test` command and document focused test usage here, for example `npm test -- path/to/test` or the equivalent runner command.

## Architecture

The target architecture is an npm-workspaces monorepo:

- `packages/contracts` owns framework-neutral domain types, DTOs, events, error codes, and Adapter interfaces.
- `packages/core` owns framework-neutral client state and commands for identity, conversations, messages, attachments, knowledge base, tickets, notifications, and telemetry.
- `packages/mock-adapter` implements the same contracts with in-memory data and browser persistence for the runnable demo.
- `packages/react`, `packages/vue`, and `packages/web-components` adapt the same core client to their respective UI runtimes.
- `apps/demo` provides the double-column user and agent demonstration, including widget and portal modes, help center, handoff, ticketing, attachments, and emoji messaging.

Dependencies flow from `contracts` to `core` and adapters, then into framework wrappers and the demo. UI code must call the core client and its typed interfaces rather than reaching into adapter implementations directly. Production integrations replace Mock Adapter implementations through the same contracts.

The two user-facing modes share client state. Widget mode is the compact floating entry point. Portal mode is the full customer-support page. The agent workspace consumes the same conversation and message protocol and exposes assignment, transfer, takeover, presence, read state, and user context.

The initial demo uses a modern neutral SaaS visual system with CSS tokens. Conversation behavior follows familiar WeChat-like patterns, including the bottom composer, emoji picker, recent emojis, pending/sent/failed states, unread markers, typing state, and scroll-to-latest behavior. Emoji messages use Unicode content in the protocol so the same behavior works across wrappers.

## Project instructions

- Keep public types and events in `contracts` stable and serializable.
- Inject authentication, transport, realtime, knowledge, storage, notification, telemetry, upload, and AI behavior through adapters.
- Preserve SSR-safe imports. Browser-only behavior belongs behind runtime checks or browser-specific adapters.
- Treat WebSocket as the preferred realtime transport with SSE fallback and cursor-based event compensation.
- Use idempotency keys for message sends and version/cursor checks for synchronization.
- Keep user-facing UI independent of Mock Adapter details so a production adapter can replace it without UI changes.
- Update the design document or API documentation when a public boundary changes.

## OpenSpec

OpenSpec is configured in `react-app/openspec/config.yaml`. Project changes under `react-app/` should use the available OpenSpec skills when a change proposal, implementation, archive, or spec synchronization is requested.
