import { useMemo, useState } from 'react'
import './App.css'

type Message = {
  id: string
  sender: 'user' | 'ai' | 'agent'
  text: string
  time: string
  status?: 'sent' | 'pending'
  citation?: string
}

const initialMessages: Message[] = [
  { id: 'welcome', sender: 'ai', text: '你好，我是智能客服。你可以问我产品使用、套餐或售后问题。', time: '10:24' },
  { id: 'question', sender: 'user', text: '我想了解一下怎么接入客服组件', time: '10:25', status: 'sent' },
  { id: 'answer', sender: 'ai', text: '可以通过 npm 或 CDN 接入。我们也准备了帮助中心文章，方便你快速开始。', time: '10:25', citation: '如何开始使用客服组件' },
]

const quickQuestions = ['如何开始接入？', '怎么转人工？', '查看套餐与服务时间']
const emojis = ['😀', '😊', '👍', '🎉', '❤️', '👏', '🤝', '✨', '🙌', '😄', '🚀', '💡']

function Avatar({ tone = 'blue', label }: { tone?: 'blue' | 'purple' | 'green' | 'orange'; label: string }) {
  return <div className={`avatar avatar-${tone}`}>{label}</div>
}

function App() {
  const [messages, setMessages] = useState(initialMessages)
  const [draft, setDraft] = useState('')
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [mode, setMode] = useState<'portal' | 'widget'>('portal')
  const [handoff, setHandoff] = useState(false)
  const [ticketOpen, setTicketOpen] = useState(false)
  const [selectedArticle, setSelectedArticle] = useState('如何开始使用客服组件')

  const lastMessage = useMemo(() => messages[messages.length - 1], [messages])

  function sendMessage(text = draft) {
    const value = text.trim()
    if (!value) return
    const now = new Date()
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
    const userMessage: Message = { id: crypto.randomUUID(), sender: 'user', text: value, time, status: 'sent' }
    setMessages((current) => [...current, userMessage])
    setDraft('')
    window.setTimeout(() => {
      setMessages((current) => [...current, { id: crypto.randomUUID(), sender: handoff ? 'agent' : 'ai', text: handoff ? '收到，我来帮你继续处理。' : '我已收到你的问题，可以继续为你查找相关信息。', time, citation: handoff ? undefined : '帮助中心相关内容' }])
    }, 450)
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark">◇</div>
          <div>
            <strong>SupportFlow</strong>
            <span>Customer support SDK</span>
          </div>
        </div>
        <div className="topbar-actions">
          <span className="environment"><i /> Development</span>
          <button className="icon-button" aria-label="通知">♧</button>
          <div className="profile"><Avatar tone="purple" label="林" /><span>林晓</span><b>⌄</b></div>
        </div>
      </header>

      <section className="workspace-heading">
        <div>
          <p className="eyebrow">LIVE DEMO / CUSTOMER SUPPORT</p>
          <h1>用户与客服工作台</h1>
          <p className="heading-copy">共享会话状态，演示 AI 回复、帮助中心和人工接入的完整链路。</p>
        </div>
        <div className="heading-actions">
          <button className="secondary-button">配置主题 <span>⌄</span></button>
          <button className="primary-button" onClick={() => setHandoff(true)}><span>＋</span> 新建会话</button>
        </div>
      </section>

      <section className="workspace-grid">
        <article className="customer-card surface-card">
          <div className="card-header">
            <div className="card-title"><span className="status-dot online" /><div><strong>用户端预览</strong><span>访客 · {mode === 'portal' ? 'Portal 模式' : 'Widget 模式'}</span></div></div>
            <div className="segmented-control"><button className={mode === 'portal' ? 'active' : ''} onClick={() => setMode('portal')}>Portal</button><button className={mode === 'widget' ? 'active' : ''} onClick={() => setMode('widget')}>Widget</button></div>
          </div>
          <div className={`customer-preview ${mode}`}>
            <div className="preview-nav"><div className="mini-brand"><span>◇</span> SupportFlow</div><span className="preview-help">帮助中心　⌄</span></div>
            <div className="conversation-heading"><div><span className="eyebrow">CONVERSATION #1024</span><h2>你好，有什么可以帮你？</h2></div><span className="secure-pill">● 在线</span></div>
            <div className="message-list">
              <div className="date-divider"><span>今天 10月24日</span></div>
              {messages.map((message) => <div className={`message-row ${message.sender}`} key={message.id}><Avatar tone={message.sender === 'user' ? 'purple' : message.sender === 'agent' ? 'green' : 'blue'} label={message.sender === 'user' ? '林' : message.sender === 'agent' ? 'L' : 'S'} /><div className="message-content"><span className="sender-name">{message.sender === 'user' ? '林晓' : message.sender === 'agent' ? 'Lina · 人工客服' : 'SupportFlow AI'}</span><div className="message-bubble">{message.text}</div>{message.citation && <button className="citation-card" onClick={() => setSelectedArticle(message.citation ?? '')}><span>▤</span><span><b>{message.citation}</b><small>帮助中心文章 · 查看详情</small></span><span className="citation-arrow">→</span></button>}<time>{message.time} {message.sender === 'user' && '✓✓'}</time></div></div>)}
              {handoff && <div className="typing-line"><span className="typing-dots"><i /><i /><i /></span> Lina 正在输入…</div>}
            </div>
            <div className="composer-wrap">
              {!handoff && <div className="quick-row">{quickQuestions.map((question) => <button key={question} onClick={() => sendMessage(question)}>{question}</button>)}</div>}
              {emojiOpen && <div className="emoji-panel">{emojis.map((emoji) => <button key={emoji} onClick={() => { setDraft((value) => `${value}${emoji}`); setEmojiOpen(false) }}>{emoji}</button>)}</div>}
              <div className="composer"><button className="composer-tool" onClick={() => setEmojiOpen((value) => !value)} aria-label="表情">☺</button><textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage() } }} placeholder="输入你的问题，按 Enter 发送" rows={1} /><button className={`send-button ${draft.trim() ? 'ready' : ''}`} onClick={() => sendMessage()} aria-label="发送">➤</button></div>
              <div className="composer-footer"><span>支持 Emoji、图片和文件</span><span>Powered by <b>SupportFlow</b></span></div>
            </div>
          </div>
        </article>

        <aside className="agent-column">
          <article className="agent-card surface-card">
            <div className="card-header"><div className="card-title"><span className="status-dot online" /><div><strong>客服工作台</strong><span>实时接待与会话分配</span></div></div><button className="icon-button subtle">•••</button></div>
            <div className="agent-stats"><div><strong>12</strong><span>待接待</span></div><div><strong className="blue-text">4</strong><span>进行中</span></div><div><strong className="green-text">3</strong><span>在线客服</span></div></div>
            <div className="queue-header"><span>我的会话</span><button>查看全部 →</button></div>
            <div className="queue-item selected"><Avatar tone="purple" label="林" /><div><strong>林晓</strong><span>{lastMessage.text}</span></div><time>刚刚</time><i className="unread-count">1</i></div>
            <div className="queue-item"><Avatar tone="orange" label="陈" /><div><strong>陈默</strong><span>关于企业版套餐的咨询</span></div><time>2m</time></div>
            <div className="queue-item"><Avatar tone="green" label="周" /><div><strong>周宁</strong><span>问题已经解决，谢谢</span></div><time>18m</time></div>
          </article>
          <article className="context-card surface-card">
            <div className="context-header"><div><span className="eyebrow">CUSTOMER CONTEXT</span><h3>林晓</h3></div><span className="user-tag">访客</span></div>
            <div className="context-details"><div><span>来源页面</span><b>产品文档 · SDK 接入</b></div><div><span>访客 ID</span><b>visitor-demo</b></div><div><span>首次访问</span><b>今天 10:24</b></div></div>
            <div className="context-actions"><button onClick={() => setHandoff(true)} className={handoff ? 'active-action' : ''}>{handoff ? '已接入人工' : '接入人工'}</button><button onClick={() => setTicketOpen(true)}>创建工单</button></div>
          </article>
          {ticketOpen && <article className="ticket-toast surface-card"><span className="toast-icon">✓</span><div><strong>工单已创建</strong><span>客服会在服务时间内跟进处理</span></div><button onClick={() => setTicketOpen(false)}>×</button></article>}
        </aside>
      </section>

      <section className="bottom-row">
        <article className="help-card surface-card"><div className="bottom-card-heading"><div><span className="eyebrow">HELP CENTER</span><h3>帮助中心内容</h3></div><button>管理文章 →</button></div><div className="article-preview"><div className="article-icon">▤</div><div><strong>{selectedArticle}</strong><p>通过 npm 或 CDN 接入 SDK，并初始化租户配置。</p><div className="article-meta"><span>安装指南</span><span>已被引用 128 次</span><span>最近更新 2 天前</span></div></div><span className="article-arrow">→</span></div></article>
        <article className="events-card surface-card"><div className="bottom-card-heading"><div><span className="eyebrow">LIVE EVENTS</span><h3>实时事件</h3></div><span className="live-label"><i /> LIVE</span></div><div className="event-line"><span>10:25:34</span><b>message.created</b><small>用户发送了一条消息</small></div><div className="event-line"><span>10:25:35</span><b className="purple-event">ai.response</b><small>AI 回复并关联知识文章</small></div></article>
      </section>
    </main>
  )
}

export default App
