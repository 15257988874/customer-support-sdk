import type {
  Attachment,
  ClientConfig,
  Conversation,
  EndUser,
  KnowledgeDocument,
  Message,
  Result,
  Ticket,
} from './models.js'
import type { EventListener } from './events.js'

export type AuthAdapter = {
  getCurrentUser(): Promise<Result<EndUser | null>>
  createAnonymousUser(): Promise<Result<EndUser>>
  mergeAnonymousUser(anonymousId: string, authenticatedUser: EndUser): Promise<Result<EndUser>>
}

export type ConversationAdapter = {
  list(userId: string): Promise<Result<Conversation[]>>
  start(userId: string): Promise<Result<Conversation>>
  requestHandoff(conversationId: string): Promise<Result<Conversation>>
}

export type MessageAdapter = {
  list(conversationId: string): Promise<Result<Message[]>>
  send(input: Omit<Message, 'id' | 'status' | 'createdAt'>): Promise<Result<Message>>
}

export type KnowledgeBaseAdapter = {
  search(query: string, locale: string): Promise<Result<KnowledgeDocument[]>>
  get(id: string): Promise<Result<KnowledgeDocument>>
}

export type TicketAdapter = {
  create(input: Omit<Ticket, 'id' | 'status' | 'createdAt'>): Promise<Result<Ticket>>
}

export type UploadAdapter = {
  upload(file: File | Blob, metadata: Pick<Attachment, 'name' | 'mimeType' | 'size'>): Promise<Result<Attachment>>
}

export type RealtimeAdapter = {
  connect(cursor: number, listener: EventListener): Promise<Result<() => void>>
}

export type AIAdapter = {
  respond(conversationId: string, content: string): Promise<Result<Message>>
}

export type StorageAdapter = {
  get<T>(key: string): Promise<T | null>
  set<T>(key: string, value: T): Promise<void>
}

export type NotificationAdapter = {
  notify(title: string, body: string): Promise<void>
}

export type TelemetryAdapter = {
  track(name: string, properties?: Record<string, string | number | boolean>): void
}

export type AdapterSet = {
  auth: AuthAdapter
  conversations: ConversationAdapter
  messages: MessageAdapter
  knowledgeBase: KnowledgeBaseAdapter
  tickets: TicketAdapter
  uploads: UploadAdapter
  realtime: RealtimeAdapter
  ai: AIAdapter
  storage: StorageAdapter
  notifications: NotificationAdapter
  telemetry: TelemetryAdapter
}

export type CustomerSupportConfig = ClientConfig & AdapterSet
