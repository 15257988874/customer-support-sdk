import type {
  AdapterSet,
  Agent,
  Assignment,
  Attachment,
  Conversation,
  EndUser,
  KnowledgeBaseAdapter,
  KnowledgeDocument,
  Message,
  Result,
  SupportEvent,
  Ticket,
} from '@customer-support/contracts'

const ok = <T>(data: T): Result<T> => ({ ok: true, data })
const now = () => new Date().toISOString()

export type MockDatabase = {
  user: EndUser
  conversations: Conversation[]
  messages: Record<string, Message[]>
  tickets: Ticket[]
  documents: KnowledgeDocument[]
  agents: Agent[]
  assignments: Assignment[]
  attachments: Attachment[]
  cursor: number
}

export const createMockDatabase = (): MockDatabase => ({
  user: { id: 'visitor-demo', kind: 'anonymous', name: '访客', attributes: { source: 'demo' } },
  conversations: [{ id: 'conversation-demo', userId: 'visitor-demo', status: 'open', unreadCount: 0, lastEventCursor: 0, createdAt: now(), updatedAt: now() }],
  messages: {
    'conversation-demo': [{ id: 'welcome', clientId: 'welcome', conversationId: 'conversation-demo', sender: 'ai', content: '你好，我是智能客服。你可以问我产品使用、套餐或售后问题。', contentType: 'text', status: 'sent', createdAt: now(), idempotencyKey: 'welcome' }],
  },
  tickets: [],
  documents: [
    { id: 'doc-install', title: '如何开始使用客服组件', summary: '通过 npm 或 CDN 安装 SDK，并初始化租户配置。', locale: 'zh-CN', tags: ['安装', 'SDK'], content: '安装依赖后创建 CustomerSupportClient，即可挂载 Widget 或 Portal。' },
    { id: 'doc-plan', title: '套餐与服务时间说明', summary: '了解不同套餐的服务时间和人工客服响应。', locale: 'zh-CN', tags: ['套餐', '人工客服'], content: '工作日 9:00-18:00 提供人工服务，非服务时间可创建留言。' },
  ],
  agents: [{ id: 'agent-lina', name: 'Lina', status: 'online', skills: ['售前', '产品'] }],
  assignments: [],
  attachments: [],
  cursor: 0,
})

export type MockEventInput =
  | { type: 'conversation.updated'; conversation: Conversation }
  | { type: 'message.created'; message: Message }
  | { type: 'assignment.changed'; assignment: Assignment }
  | { type: 'agent.presence.changed'; agent: Agent }
  | { type: 'ticket.updated'; ticket: Ticket }
  | { type: 'attachment.updated'; attachment: Attachment }
  | { type: 'identity.updated'; user: EndUser }

export class MockRealtime {
  private readonly listeners = new Set<(event: SupportEvent) => void>()
  constructor(private readonly db: MockDatabase) {}
  connect(_cursor: number, listener: (event: SupportEvent) => void): Promise<Result<() => void>> {
    this.listeners.add(listener)
    return Promise.resolve(ok(() => this.listeners.delete(listener)))
  }
  emit(event: MockEventInput): void {
    this.db.cursor += 1
    const next = { ...event, cursor: this.db.cursor } as SupportEvent
    this.listeners.forEach((listener) => listener(next))
  }
}

export const createMockAdapter = (db = createMockDatabase()): AdapterSet => {
  const realtime = new MockRealtime(db)
  const auth = {
    getCurrentUser: async () => ok<EndUser | null>(db.user),
    createAnonymousUser: async () => ok(db.user),
    mergeAnonymousUser: async (_anonymousId: string, user: EndUser) => { db.user = user; return ok(user) },
  }
  const conversations = {
    list: async (_userId: string) => ok(db.conversations),
    start: async (userId: string) => { const conversation = { id: `conversation-${db.conversations.length + 1}`, userId, status: 'open' as const, unreadCount: 0, lastEventCursor: db.cursor, createdAt: now(), updatedAt: now() }; db.conversations.push(conversation); return ok(conversation) },
    requestHandoff: async (conversationId: string) => { const conversation = db.conversations.find((item) => item.id === conversationId) ?? db.conversations[0]; const updated = { ...conversation, status: 'waiting_for_agent' as const, updatedAt: now() }; db.conversations = db.conversations.map((item) => item.id === updated.id ? updated : item); realtime.emit({ type: 'conversation.updated', conversation: updated }); return ok(updated) },
  }
  const messages = {
    list: async (conversationId: string) => ok(db.messages[conversationId] ?? []),
    send: async (input: Omit<Message, 'id' | 'status' | 'createdAt'>) => { const message = { ...input, id: input.clientId, status: 'sent' as const, createdAt: now() }; db.messages[input.conversationId] = [...(db.messages[input.conversationId] ?? []), message]; realtime.emit({ type: 'message.created', message }); if (input.sender === 'user') { const ai = { id: `ai-${message.id}`, clientId: `ai-${message.id}`, conversationId: input.conversationId, sender: 'ai' as const, content: '我已经收到你的问题。你也可以查看帮助中心，或者点击“转人工”联系在线客服。', contentType: 'text' as const, status: 'sent' as const, createdAt: now(), idempotencyKey: `ai-${message.id}`, citations: db.documents.slice(0, 1) }; db.messages[input.conversationId].push(ai); realtime.emit({ type: 'message.created', message: ai }); } return ok(message) },
  }
  const knowledgeBase: KnowledgeBaseAdapter = {
    search: async (query: string, locale: string) => ok(db.documents.filter((doc) => doc.locale === locale && `${doc.title} ${doc.summary} ${doc.content}`.toLowerCase().includes(query.toLowerCase()))),
    get: async (id: string) => { const doc = db.documents.find((item) => item.id === id); return doc ? ok(doc) : { ok: false, error: { category: 'knowledge', code: 'not_found', message: '文章不存在', retryable: false } } },
  }
  return {
    auth,
    conversations,
    messages,
    knowledgeBase,
    tickets: { create: async (input) => { const ticket = { ...input, id: `ticket-${db.tickets.length + 1}`, status: 'open' as const, createdAt: now() }; db.tickets.push(ticket); realtime.emit({ type: 'ticket.updated', ticket }); return ok(ticket) } },
    uploads: { upload: async (_file, metadata) => { const attachment = { ...metadata, id: `attachment-${db.attachments.length + 1}`, status: 'available' as const, url: '#' }; db.attachments.push(attachment); return ok(attachment) } },
    realtime,
    ai: { respond: async (conversationId, content) => messages.send({ clientId: `ai-${Date.now()}`, conversationId, sender: 'ai', content, contentType: 'text', idempotencyKey: `ai-${Date.now()}` }) },
    storage: { get: async () => null, set: async () => undefined },
    notifications: { notify: async () => undefined },
    telemetry: { track: () => undefined },
  }
}
