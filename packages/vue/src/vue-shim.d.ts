declare module 'vue' {
  export type App = { provide(key: unknown, value: unknown): void }
  export type InjectionKey<T> = symbol & { __type?: T }
  export function createApp(...args: unknown[]): App
  export function h(type: unknown, props?: unknown, children?: unknown): unknown
  export function inject<T>(key: InjectionKey<T>): T | undefined
}
