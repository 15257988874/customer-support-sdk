import type {
  Agent,
  Assignment,
  Attachment,
  Conversation,
  EndUser,
  KnowledgeDocument,
  Message,
  Result,
  Ticket,
} from './models.js'

export type SupportEvent =
  | { type: 'conversation.updated'; conversation: Conversation; cursor: number }
  | { type: 'message.created'; message: Message; cursor: number }
  | { type: 'assignment.changed'; assignment: Assignment; cursor: number }
  | { type: 'agent.presence.changed'; agent: Agent; cursor: number }
  | { type: 'ticket.updated'; ticket: Ticket; cursor: number }
  | { type: 'attachment.updated'; attachment: Attachment; cursor: number }
  | { type: 'identity.updated'; user: EndUser; cursor: number }

export type EventListener = (event: SupportEvent) => void

export type SupportEventName = SupportEvent['type']

export type EventEnvelope = Result<SupportEvent>

export type DomainEvent = SupportEvent

export type { Result }
