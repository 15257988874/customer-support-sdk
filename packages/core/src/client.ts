import type {
  AdapterSet,
  Conversation,
  CustomerSupportConfig,
  EndUser,
  Message,
  ResourceState,
  SupportEvent,
  SupportError,
  Ticket,
} from '@customer-support/contracts'

export type SupportState = {
  user: ResourceState<EndUser | null>
  conversations: ResourceState<Conversation[]>
  messages: Record<string, ResourceState<Message[]>>
  tickets: Ticket[]
  lastCursor: number
}

type Listener = (state: SupportState) => void

const initialState: SupportState = {
  user: { data: null, status: 'idle' },
  conversations: { data: [], status: 'idle' },
  messages: {},
  tickets: [],
  lastCursor: 0,
}

const makeError = (message: string, code = 'unknown'): SupportError => ({
  category: 'network',
  code,
  message,
  retryable: true,
})

export class CustomerSupportClient {
  private state: SupportState = structuredClone(initialState)
  private readonly listeners = new Set<Listener>()
  private unsubscribeRealtime: (() => void) | undefined

  constructor(private readonly config: CustomerSupportConfig, private readonly adapters: AdapterSet) {}

  getState(): SupportState {
    return this.state
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private publish(): void {
    this.listeners.forEach((listener) => listener(this.state))
  }

  private applyEvent(event: SupportEvent): void {
    if (event.cursor <= this.state.lastCursor) return
    this.state = { ...this.state, lastCursor: event.cursor }
    if (event.type === 'conversation.updated') {
      const conversations = this.state.conversations.data.filter((item) => item.id !== event.conversation.id)
      this.state = { ...this.state, conversations: { ...this.state.conversations, data: [...conversations, event.conversation] } }
    }
    if (event.type === 'message.created') {
      const current = this.state.messages[event.message.conversationId]?.data ?? []
      this.state = {
        ...this.state,
        messages: {
          ...this.state.messages,
          [event.message.conversationId]: { data: [...current, event.message], status: 'ready' },
        },
      }
    }
    if (event.type === 'ticket.updated') this.state = { ...this.state, tickets: [...this.state.tickets, event.ticket] }
    this.publish()
  }

  async initialize(): Promise<void> {
    const userResult = await this.adapters.auth.getCurrentUser()
    let resolvedUser: EndUser
    if (userResult.ok && userResult.data) {
      resolvedUser = userResult.data
    } else {
      const anonymousResult = await this.adapters.auth.createAnonymousUser()
      if (!anonymousResult.ok) throw new Error(anonymousResult.error.message)
      resolvedUser = anonymousResult.data
    }
    const conversations = await this.adapters.conversations.list(resolvedUser.id)
    if (!conversations.ok) throw new Error(conversations.error.message)
    this.state = {
      ...this.state,
      user: { data: resolvedUser, status: 'ready' },
      conversations: { data: conversations.data, status: 'ready' },
    }
    const realtime = await this.adapters.realtime.connect(this.state.lastCursor, (event) => this.applyEvent(event))
    if (realtime.ok) this.unsubscribeRealtime = realtime.data
    this.publish()
  }

  async openConversation(conversationId: string): Promise<void> {
    const messages = await this.adapters.messages.list(conversationId)
    if (!messages.ok) throw new Error(messages.error.message)
    this.state = { ...this.state, messages: { ...this.state.messages, [conversationId]: { data: messages.data, status: 'ready' } } }
    this.publish()
  }

  async sendMessage(conversationId: string, content: string): Promise<Message> {
    const clientId = crypto.randomUUID()
    const pending: Message = {
      id: clientId,
      clientId,
      conversationId,
      sender: 'user',
      content,
      contentType: /\p{Extended_Pictographic}/u.test(content) && content.trim().length <= 8 ? 'emoji' : 'text',
      status: 'pending',
      createdAt: new Date().toISOString(),
      idempotencyKey: clientId,
    }
    const current = this.state.messages[conversationId]?.data ?? []
    this.state = { ...this.state, messages: { ...this.state.messages, [conversationId]: { data: [...current, pending], status: 'ready' } } }
    this.publish()
    const result = await this.adapters.messages.send(pending)
    if (!result.ok) {
      this.state = { ...this.state, messages: { ...this.state.messages, [conversationId]: { data: [...current, { ...pending, status: 'failed' }], status: 'error', error: result.error } } }
      this.publish()
      throw new Error(result.error.message)
    }
    return result.data
  }

  async requestHumanHandoff(conversationId: string): Promise<Conversation> {
    const result = await this.adapters.conversations.requestHandoff(conversationId)
    if (!result.ok) throw new Error(result.error.message)
    this.applyEvent({ type: 'conversation.updated', conversation: result.data, cursor: this.state.lastCursor + 1 })
    return result.data
  }

  async createTicket(conversationId: string, subject: string, description: string): Promise<Ticket> {
    const result = await this.adapters.tickets.create({ conversationId, subject, description })
    if (!result.ok) throw new Error(result.error.message)
    this.state = { ...this.state, tickets: [...this.state.tickets, result.data] }
    this.publish()
    return result.data
  }

  async destroy(): Promise<void> {
    this.unsubscribeRealtime?.()
    this.unsubscribeRealtime = undefined
  }
}

export const createCustomerSupportClient = (config: CustomerSupportConfig): CustomerSupportClient =>
  new CustomerSupportClient(config, config)

export const isRetryableError = (error: unknown): boolean => error instanceof Error && error.message.length > 0

export const fallbackError = (error: unknown): SupportError => makeError(error instanceof Error ? error.message : 'Unknown error')
