export type SupportErrorCategory =
  | 'auth'
  | 'network'
  | 'permission'
  | 'validation'
  | 'rate_limit'
  | 'ai'
  | 'knowledge'
  | 'upload'
  | 'assignment'
  | 'storage'

export type SupportError = {
  category: SupportErrorCategory
  code: string
  message: string
  retryable: boolean
  requestId?: string
}

export type Result<T> = { ok: true; data: T } | { ok: false; error: SupportError }

export type EndUser = {
  id: string
  kind: 'anonymous' | 'authenticated'
  name?: string
  avatarUrl?: string
  attributes: Record<string, string>
}

export type ConversationStatus = 'open' | 'waiting_for_agent' | 'assigned' | 'closed'

export type Conversation = {
  id: string
  userId: string
  status: ConversationStatus
  unreadCount: number
  lastEventCursor: number
  createdAt: string
  updatedAt: string
}

export type Message = {
  id: string
  clientId: string
  conversationId: string
  sender: 'user' | 'ai' | 'agent' | 'system'
  content: string
  contentType: 'text' | 'emoji' | 'system'
  status: 'pending' | 'sent' | 'failed'
  createdAt: string
  idempotencyKey: string
  citations?: KnowledgeDocument[]
}

export type Agent = {
  id: string
  name: string
  status: 'online' | 'away' | 'offline'
  skills: string[]
}

export type Assignment = {
  conversationId: string
  agentId?: string
  queue: string
  status: 'queued' | 'assigned' | 'taken_over'
  updatedAt: string
}

export type Ticket = {
  id: string
  conversationId: string
  subject: string
  description: string
  status: 'open' | 'in_progress' | 'resolved'
  createdAt: string
}

export type KnowledgeDocument = {
  id: string
  title: string
  summary: string
  locale: string
  tags: string[]
  content: string
}

export type Attachment = {
  id: string
  name: string
  mimeType: string
  size: number
  status: 'selected' | 'uploading' | 'scanning' | 'available' | 'rejected'
  url?: string
}

export type ResourceState<T> = {
  data: T
  status: 'idle' | 'loading' | 'ready' | 'refreshing' | 'error'
  error?: SupportError
  updatedAt?: string
}

export type ClientConfig = {
  tenantId: string
  applicationId: string
  environment: 'development' | 'test' | 'production'
}
