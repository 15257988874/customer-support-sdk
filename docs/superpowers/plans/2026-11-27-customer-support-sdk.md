# Customer Support SDK Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a runnable customer-support SDK monorepo with shared contracts and core state, a Mock Adapter, a two-column user/agent demo, and framework wrapper entry points.

**Architecture:** Use npm workspaces with framework-neutral `contracts` and `core` packages. The Mock Adapter implements the same typed boundaries used by production integrations. A React demo consumes the core client for a linked customer portal/widget and agent workspace, while Vue and Web Components expose thin wrapper entry points.

**Tech Stack:** TypeScript, React 19, Vue 3, Web Components, Vite, npm workspaces, Vitest, Testing Library, Oxlint, browser local storage, WebSocket/SSE-compatible realtime interfaces.

## Global Constraints

- Support both Widget and Portal user modes with shared client state.
- Keep public types and events serializable and framework-neutral.
- Inject auth, transport, realtime, knowledge, storage, notification, telemetry, upload, and AI behavior through adapters.
- Preserve SSR-safe imports and guard browser-only behavior.
- Use WebSocket as preferred realtime transport with SSE fallback and cursor-based compensation.
- Use idempotency keys for message sends and version/cursor checks for synchronization.
- Keep UI independent of Mock Adapter details.
- Support Unicode Emoji messages and a WeChat-like composer with recent emojis.
- The first runnable delivery uses Mock Adapter and browser persistence.
- Production backend, model, storage, scanning, and external notification services remain adapter implementations.

---

### Task 1: Repository and workspace foundation

**Files:**

- Create: `package.json`
- Create: `pnpm-workspace.yaml` or npm workspace configuration in `package.json`
- Create: `AGENTS.md`
- Modify: `CLAUDE.md`
- Modify: `react-app/package.json`
- Move or replace: `react-app/src/App.tsx`, `react-app/src/App.css`
- Test: `scripts/verify-workspace.mjs`

**Interfaces:**

- Produces workspace scripts for install, dev, build, lint, test, and package-level checks.
- Produces the repository instruction files used by future agents.

- [ ] **Step 1: Add root workspace metadata and scripts**

Define npm workspaces for `packages/*` and `apps/*`. Add scripts that run the demo and checks without requiring a global tool. Keep the existing Vite app available during migration.

- [ ] **Step 2: Add `AGENTS.md`**

Mirror the repository-specific architecture and commands from `CLAUDE.md` in agent-neutral form. Keep the root file concise and link to the design and plan documents.

- [ ] **Step 3: Add a workspace verification script**

Verify that the expected workspace directories and package manifests exist, returning a non-zero exit code when a required package is missing.

- [ ] **Step 4: Run the foundation checks**

Run `npm install`, `npm run lint`, and `npm run build` from the repository root. Expected result is a successful existing React scaffold check while package directories are introduced.

- [ ] **Step 5: Commit**

```bash
git add package.json AGENTS.md CLAUDE.md react-app/package.json scripts
 git commit -m "chore: establish customer support SDK workspace\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>"
```

### Task 2: Contracts package

**Files:**

- Create: `packages/contracts/package.json`
- Create: `packages/contracts/src/models.ts`
- Create: `packages/contracts/src/events.ts`
- Create: `packages/contracts/src/errors.ts`
- Create: `packages/contracts/src/adapters.ts`
- Create: `packages/contracts/src/index.ts`
- Create: `packages/contracts/src/index.test.ts`

**Interfaces:**

- Produces `CustomerSupportClientConfig`, `EndUser`, `Conversation`, `Message`, `Ticket`, `KnowledgeDocument`, `Attachment`, `Agent`, `Assignment`, and `ResourceState`.
- Produces `AuthAdapter`, `ConversationAdapter`, `MessageAdapter`, `KnowledgeBaseAdapter`, `TicketAdapter`, `UploadAdapter`, `RealtimeAdapter`, `AIAdapter`, `StorageAdapter`, `NotificationAdapter`, and `TelemetryAdapter`.
- Produces serializable `SupportError` and domain event unions.

- [ ] **Step 1: Write contract tests**

Test that a text message can carry Unicode Emoji, a pending message has a client ID and idempotency key, and adapter result errors preserve category, code, retryability, and request ID.

- [ ] **Step 2: Run the focused tests and confirm failure**

Run `npm test -- packages/contracts/src/index.test.ts`. Expected result is failure because the package and exports do not exist yet.

- [ ] **Step 3: Implement the serializable models and adapters**

Use discriminated unions for message kinds and event names. Keep adapter methods promise-based and avoid importing browser or UI types.

- [ ] **Step 4: Run contract tests and type checks**

Run `npm test -- packages/contracts/src/index.test.ts` and `npm run build --workspace @customer-support/contracts`. Expected result is PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/contracts
git commit -m "feat: define customer support contracts\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>"
```

### Task 3: Core client and synchronization state

**Files:**

- Create: `packages/core/package.json`
- Create: `packages/core/src/client.ts`
- Create: `packages/core/src/store.ts`
- Create: `packages/core/src/sync.ts`
- Create: `packages/core/src/emoji.ts`
- Create: `packages/core/src/index.ts`
- Create: `packages/core/src/client.test.ts`
- Create: `packages/core/src/sync.test.ts`

**Interfaces:**

- Consumes contracts from `@customer-support/contracts`.
- Produces `createCustomerSupportClient(config)`, `client.getState()`, `client.subscribe(listener)`, `client.initialize()`, `client.sendMessage(input)`, `client.requestHumanHandoff(conversationId)`, `client.createTicket(input)`, `client.searchHelpCenter(input)`, and `client.destroy()`.

- [ ] **Step 1: Write failing core tests**

Cover anonymous initialization, pending-to-sent message transition, duplicate send prevention by idempotency key, Emoji insertion at cursor position, handoff state transition, and cursor-based event compensation.

- [ ] **Step 2: Run focused tests to verify failure**

Run `npm test -- packages/core/src/client.test.ts packages/core/src/sync.test.ts`. Expected result is failure because the core package is absent.

- [ ] **Step 3: Implement the store and client commands**

Keep state updates immutable and publish a single subscription snapshot. Generate a stable anonymous ID only when no authenticated identity exists. Keep browser persistence behind `StorageAdapter`.

- [ ] **Step 4: Implement retry and synchronization behavior**

Track the last event cursor, apply only newer events, pause pending sends on auth failure, and expose retryable errors without losing the original message content.

- [ ] **Step 5: Run core tests and build**

Run `npm test -- packages/core/src/client.test.ts packages/core/src/sync.test.ts` and `npm run build --workspace @customer-support/core`. Expected result is PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/core
git commit -m "feat: add framework-neutral support client\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>"
```

### Task 4: Mock Adapter and help-center data

**Files:**

- Create: `packages/mock-adapter/package.json`
- Create: `packages/mock-adapter/src/state.ts`
- Create: `packages/mock-adapter/src/mock-adapter.ts`
- Create: `packages/mock-adapter/src/knowledge.ts`
- Create: `packages/mock-adapter/src/index.ts`
- Create: `packages/mock-adapter/src/mock-adapter.test.ts`

**Interfaces:**

- Implements all adapters required by the core client.
- Produces deterministic demo users, conversations, agents, knowledge documents, tickets, attachment scan results, and realtime events.

- [ ] **Step 1: Write adapter integration tests**

Test AI reply generation, help-center search with highlighted terms, handoff queue creation, agent reply events, ticket creation, attachment scan transitions, local persistence, and quota errors.

- [ ] **Step 2: Run focused tests to verify failure**

Run `npm test -- packages/mock-adapter/src/mock-adapter.test.ts`. Expected result is failure until the implementation exists.

- [ ] **Step 3: Implement deterministic in-memory state**

Use one shared store instance for customer and agent clients. Emit typed events through the realtime adapter. Simulate AI and agent latency with controlled promises rather than uncontrolled timers in tests.

- [ ] **Step 4: Implement help-center and Emoji demo content**

Provide multilingual sample documents, related questions, feedback commands, and a small recent-Emoji list for the composer.

- [ ] **Step 5: Run adapter tests and build**

Run the focused test and `npm run build --workspace @customer-support/mock-adapter`. Expected result is PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/mock-adapter
git commit -m "feat: add deterministic mock support backend\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>"
```

### Task 5: React user experience

**Files:**

- Create: `packages/react/package.json`
- Create: `packages/react/src/CustomerSupportProvider.tsx`
- Create: `packages/react/src/SupportWidget.tsx`
- Create: `packages/react/src/SupportPortal.tsx`
- Create: `packages/react/src/ConversationView.tsx`
- Create: `packages/react/src/EmojiPicker.tsx`
- Create: `packages/react/src/HelpCenter.tsx`
- Create: `packages/react/src/index.ts`
- Create: `packages/react/src/components.test.tsx`
- Create: `packages/react/src/theme.css`

**Interfaces:**

- Consumes the core client and contracts.
- Produces provider, widget, portal, conversation, Emoji picker, and help-center components with SSR-safe exports.

- [ ] **Step 1: Write component tests**

Cover rendering a conversation, sending text and Unicode Emoji, opening/closing the Emoji picker, recent Emoji updates, failed-message retry, handoff action, help-center search, and unread indicator behavior.

- [ ] **Step 2: Run focused tests to verify failure**

Run `npm test -- packages/react/src/components.test.tsx`. Expected result is failure before components are implemented.

- [ ] **Step 3: Implement provider and hooks**

Create a context that owns one client instance and subscribes to core state. Avoid creating browser connections during SSR render.

- [ ] **Step 4: Implement the WeChat-like composer and conversation view**

Use a controlled text area, cursor-aware Emoji insertion, attachment trigger, quick actions, send state, retry action, unread divider, and scroll-to-latest affordance.

- [ ] **Step 5: Implement Widget, Portal, Help Center, and theme tokens**

Keep Widget compact and floating. Keep Portal full-page with conversation, help center, history, and ticket entry points. Use CSS custom properties for branding.

- [ ] **Step 6: Run component tests and build**

Run the focused test and `npm run build --workspace @customer-support/react`. Expected result is PASS.

- [ ] **Step 7: Commit**

```bash
git add packages/react
git commit -m "feat: add React support surfaces\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>"
```

### Task 6: Vue and Web Components wrappers

**Files:**

- Create: `packages/vue/package.json`
- Create: `packages/vue/src/plugin.ts`
- Create: `packages/vue/src/composables.ts`
- Create: `packages/vue/src/components.ts`
- Create: `packages/vue/src/index.ts`
- Create: `packages/web-components/package.json`
- Create: `packages/web-components/src/customer-support-widget.ts`
- Create: `packages/web-components/src/customer-support-portal.ts`
- Create: `packages/web-components/src/index.ts`
- Create: `packages/vue/src/smoke.test.ts`
- Create: `packages/web-components/src/smoke.test.ts`

**Interfaces:**

- Consumes the same core client and contracts as React.
- Produces Vue plugin/composables and `<customer-support-widget>` / `<customer-support-portal>` custom elements with DOM CustomEvents.

- [ ] **Step 1: Write wrapper smoke tests**

Verify initialization, event dispatch, theme attributes, and cleanup for both wrappers.

- [ ] **Step 2: Implement Vue integration**

Expose client injection, reactive state, command composables, and minimal widget/portal render components.

- [ ] **Step 3: Implement custom elements**

Guard `customElements` registration, render a framework-neutral shell, map attributes to config, and dispatch serializable events.

- [ ] **Step 4: Run wrapper smoke tests and builds**

Run `npm test -- packages/vue/src/smoke.test.ts packages/web-components/src/smoke.test.ts` and build each package. Expected result is PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/vue packages/web-components
git commit -m "feat: add Vue and Web Components wrappers\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>"
```

### Task 7: Double-column demo and agent workspace

**Files:**

- Create: `apps/demo/package.json`
- Create: `apps/demo/index.html`
- Create: `apps/demo/src/main.tsx`
- Create: `apps/demo/src/App.tsx`
- Create: `apps/demo/src/components/CustomerPanel.tsx`
- Create: `apps/demo/src/components/AgentWorkspace.tsx`
- Create: `apps/demo/src/components/TicketPanel.tsx`
- Create: `apps/demo/src/components/StatusBar.tsx`
- Create: `apps/demo/src/styles.css`
- Create: `apps/demo/src/App.test.tsx`
- Delete or replace: `react-app/src/App.tsx`, `react-app/src/App.css`, `react-app/src/index.css`

**Interfaces:**

- Consumes `@customer-support/core`, `@customer-support/mock-adapter`, and `@customer-support/react`.
- Produces the default double-column demo with customer widget/portal controls and agent routing, assignment, reply, user context, ticket, and audit status.

- [ ] **Step 1: Write the end-to-end-style demo test**

Start with a shared mock client, send a customer message, verify simulated AI reply, request handoff, verify agent queue, send an agent reply, create a ticket, and rate the conversation.

- [ ] **Step 2: Implement the customer panel**

Include mode toggle, message list, WeChat-like composer, Emoji picker, help center search, attachment action, handoff action, ticket action, and conversation rating.

- [ ] **Step 3: Implement the agent workspace**

Include queue, selected conversation, assignment and takeover actions, online/typing/read statuses, customer context, linked knowledge article, ticket panel, and audit summary.

- [ ] **Step 4: Implement responsive modern SaaS styling**

Use CSS tokens, accessible focus states, compact widget mode, full portal mode, and responsive collapse for narrow screens. Keep the neutral theme replaceable.

- [ ] **Step 5: Run demo tests and dev server verification**

Run `npm test -- apps/demo/src/App.test.tsx`, `npm run build --workspace @customer-support/demo`, and `npm run dev --workspace @customer-support/demo`. Verify the customer and agent panels update from one shared mock state.

- [ ] **Step 6: Commit**

```bash
git add apps/demo react-app
 git commit -m "feat: add linked customer and agent demo\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>"
```

### Task 8: API documentation, verification chain, and GitHub delivery

**Files:**

- Create: `docs/api/README.md`
- Create: `docs/api/customer-support-client.md`
- Create: `docs/api/events.md`
- Create: `vitest.config.ts`
- Modify: `package.json`
- Modify: `CLAUDE.md`
- Modify: `AGENTS.md`

**Interfaces:**

- Documents public client creation, adapter replacement, Widget/Portal usage, Emoji message shape, events, and SSR/CDN entry points.
- Produces root `lint`, `test`, `build`, and `verify` commands.

- [ ] **Step 1: Add the test and verification scripts**

Configure Vitest for package and demo tests. Add focused-test usage such as `npm test -- packages/core/src/client.test.ts`, plus typecheck and package build commands.

- [ ] **Step 2: Document the public API and adapter contract**

Include exact TypeScript examples for client creation, React usage, Vue usage, custom elements, Emoji messages, realtime events, and replacing Mock Adapter.

- [ ] **Step 3: Run the full verification chain**

Run `npm run lint`, `npm test`, `npm run build`, and `npm run verify`. Resolve failures before delivery.

- [ ] **Step 4: Initialize Git and inspect the first history**

Run `git init`, configure the repository branch as `main`, add the root docs and implementation, and confirm `git status` contains only intended files.

- [ ] **Step 5: Create or connect a private GitHub repository and push**

If no remote is supplied, create a private repository named `customer-support-sdk` under the authenticated GitHub account, add it as `origin`, and push `main`. Record the final remote URL in the completion report.

- [ ] **Step 6: Commit**

```bash
git add docs package.json vitest.config.ts CLAUDE.md AGENTS.md
git commit -m "docs: document SDK API and verification workflow\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>"
```

