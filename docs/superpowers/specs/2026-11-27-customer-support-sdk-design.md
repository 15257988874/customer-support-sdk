# 客服 SDK 平台设计

日期：2026-11-27
状态：设计已完成，待用户审阅

## 1. 目标与范围

构建一套可嵌入网页端和小窗口的客服 SDK，同时提供独立客服网页、帮助中心、官方客服工作台、标准后端契约和可替换 Adapter。

首轮范围包括匿名访客、业务登录用户、JWT/OAuth2/OIDC 或自定义签名 Token、匿名会话合并、AI 回复、人工客服、AI 转人工、留言与工单、图片/文件/截图上传、快捷问题、会话历史、跨设备同步、客服评价、帮助中心、多语言、知识库引用、React/Vue/Web Components 封装、npm/CDN、SSR/CSR、浏览器最近两个大版本、多租户、权限、审计、私有化、用量统计、配额和计费。

首轮使用 Mock Adapter 完成可运行的端到端演示，同时定义可替换的生产接口契约。

## 2. 项目上下文与首轮交付

当前工作区是 Vite + React + TypeScript 脚手架，尚未有客服 SDK、后端或测试链。首轮交付建立 npm workspaces Monorepo，默认入口为双栏联动演示。

左侧展示用户端，包含独立客服网页和可展开的小窗口模式。右侧展示客服工作台。两侧共享同一个 Mock Adapter 和 core 状态，因此可以直接验证 AI 回复、转人工、分配、客服回复、已读和输入中状态。

默认视觉采用无品牌 Token 主题与现代 SaaS 客服风格。界面使用低饱和背景、轻量圆角、清晰状态色和可替换 CSS 变量，同时保留参考图中的右下角浮窗入口和客服对话氛围。用户侧交互参考微信的会话习惯，包括底部输入栏、表情按钮、最近使用表情、消息气泡、未读提示、长列表定位、输入中状态和发送状态。

## 3. Monorepo 结构

```text
customer/
├─ packages/
│  ├─ contracts/       # 领域模型、DTO、事件、错误码、Adapter 接口
│  ├─ core/             # 框架无关的会话状态、身份、消息、工单、帮助中心逻辑
│  ├─ react/            # React Provider、Hooks、组件和主题绑定
│  ├─ vue/              # Vue Composables、组件和插件
│  ├─ web-components/   # Custom Elements 和 DOM 事件
│  └─ mock-adapter/     # 本地模拟后端、实时事件、附件和知识库数据
├─ apps/
│  └─ demo/             # 双栏联动演示，用户端与客服工作台
├─ docs/
│  ├─ architecture/
│  ├─ api/
│  └─ superpowers/specs/
└─ package.json
```

依赖方向如下：

```text
contracts
   ↑
core ← mock-adapter
   ↑
react / vue / web-components
   ↑
apps/demo
```

`contracts` 不依赖 UI 框架。`core` 通过依赖注入使用认证、会话、消息、知识库、文件、通知和计量 Adapter。UI 封装只负责框架生命周期、渲染和事件适配。生产后端的 OpenAPI 或事件协议放在 `docs/api/`。

## 4. 用户入口与公开 API

同一套 SDK 提供两种用户入口。

- `Widget` 模式提供右下角浮窗、展开面板、未读数和快速咨询。
- `Portal` 模式提供完整客服网页、帮助中心、会话历史、工单和账户上下文。

两种模式共享 `CustomerSupportClient`、身份、会话和消息状态。主题、语言、租户配置和权限通过配置对象与运行时上下文注入。

```ts
const client = createCustomerSupportClient({
  tenantId,
  applicationId,
  environment: 'development',
  auth: authAdapter,
  transport: transportAdapter,
  knowledgeBase: knowledgeBaseAdapter,
  storage: storageAdapter,
  notifications: notificationAdapter,
  telemetry: telemetryAdapter,
})

client.conversations.list()
client.messages.send({ conversationId, content })
client.helpCenter.search({ query, locale })
client.tickets.create({ conversationId, subject, description })
```

React 提供 `CustomerSupportProvider`、Hooks、`SupportWidget` 和 `SupportPortal`。Vue 提供插件、Composables 和组件。Web Components 提供：

```html
<customer-support-widget></customer-support-widget>
<customer-support-portal></customer-support-portal>
```

## 5. 领域模型

核心聚合包括：

- `Tenant`：租户、环境、品牌、功能开关、数据区域
- `Application`：业务应用、域名、SDK 配置、客服团队、知识库
- `EndUser`：匿名访客或业务用户、身份凭证和业务属性
- `Conversation`：会话状态、参与者、来源页面、渠道、转人工状态
- `Message`：AI、用户、客服和系统消息，引用、附件、表情和投递状态
- `Agent`：客服账号、角色、技能组、在线状态和服务时间
- `Assignment`：分配、转派、接管、路由规则和 SLA
- `Ticket`：留言、工单、优先级、状态、负责人和关联会话
- `KnowledgeDocument`：文章、分类、标签、语言、版本和来源
- `KnowledgeFeedback`：点赞、点踩、反馈和文章关联
- `Attachment`：文件元数据、扫描状态、权限和保留期限
- `IdentityLink`：匿名身份与正式用户的合并关系
- `Notification`：浏览器、邮件、短信和企业 IM 通知
- `UsageRecord`：消息、AI 调用、存储、席位和配额用量
- `AuditRecord`：登录、权限、数据访问、导出和删除操作

关键事件包括：

`VisitorCreated`、`UserAuthenticated`、`AnonymousIdentityMerged`、`ConversationStarted`、`MessageSent`、`AIResponseGenerated`、`KnowledgeSourceReferenced`、`HumanHandoffRequested`、`ConversationAssigned`、`ConversationTransferred`、`AgentReplied`、`TicketCreated`、`AttachmentUploaded`、`AttachmentScanCompleted`、`ConversationRated`、`DataExportRequested`、`DataDeletionRequested`、`AIProcessingRevoked` 和 `UsageQuotaExceeded`。

## 6. 数据流

### 6.1 初始化与身份

1. 读取租户、应用、环境和主题配置。
2. 通过 `AuthAdapter` 获取登录用户，或创建匿名访客身份。
3. 从本地存储恢复访客会话、未读数和最后同步游标。
4. 拉取最近会话。
5. 建立 WebSocket，失败后降级为 SSE。
6. 初始化帮助中心、通知和用量统计。

登录后，SDK 将匿名身份与正式用户身份提交给后端，由后端合并会话、附件和工单归属。合并结果通过事件更新 UI。

### 6.2 消息与实时同步

```text
用户输入
  ↓
本地生成 pending 消息
  ↓
消息校验与附件预处理
  ↓
MessageAdapter.send
  ↓
服务端确认消息 ID 与版本
  ↓
RealtimeAdapter 推送 AI 或客服事件
  ↓
core 更新状态
  ↓
React / Vue / Web Components 重新渲染
```

消息包含客户端临时 ID、服务端 ID、会话 ID、发送者、消息类型、版本号、时间戳、投递状态和可选 Emoji 内容。发送支持幂等键，避免重试造成重复消息。核心层维护事件游标，断线后先补偿增量事件再恢复实时订阅。多标签页使用 `BroadcastChannel`，不支持时使用 `storage` 事件。

### 6.3 微信式会话交互

输入区由文本输入、表情按钮、附件按钮、快捷操作和发送按钮组成。表情面板支持分类浏览、搜索、最近使用和键盘关闭。选择表情后插入输入框光标位置，发送后作为消息内容的一部分保存，消息列表以标准 Unicode Emoji 渲染。

消息列表支持气泡分组、时间分隔、发送中、发送成功、发送失败、重试、未读分隔线、滚动到底部、客服输入中和在线状态。小窗口默认保持轻量操作，Portal 提供完整历史和工单上下文。表情面板、消息气泡和输入行为共享 core 命令，因此 React、Vue 和 Web Components 具有一致行为。

### 6.4 AI 与知识库

AI 请求通过 `AIAdapter` 发起。响应包含正文、处理状态、转人工建议、置信度或风险标记、知识文章引用和推荐快捷问题。知识库搜索通过 `KnowledgeBaseAdapter` 负责。前端只展示后端返回的可信来源。

AI 失败时根据配置自动请求人工、创建留言或展示可重试状态。

### 6.5 转人工与客服工作台

用户请求转人工后，会话进入 `waiting_for_agent`。路由服务根据应用、技能组、服务时间、优先级和在线状态选择队列。客服工作台接收新会话事件，支持分配、转派、接管和回复。用户端收到客服状态和预计等待信息。会话结束后进入评价和历史记录。

客服工作台可读取用户上下文，包括业务用户信息、历史会话、关联工单、帮助中心文章和来源页面。上下文访问经过权限校验并写入审计记录。

### 6.6 帮助中心、工单与附件

文章支持搜索、分类、多语言、详情、关键词高亮、相关问题、热门文章、点赞、点踩、反馈、关联会话、关联工单和产品页面。附件流程为：

```text
selected → uploading → scanning → available
                         ↓
                      rejected
```

消息只引用已通过扫描的附件。上传、扫描和访问失败转为可展示的领域错误，不影响整个会话。

## 7. 错误处理与一致性

统一定义可序列化的 `SupportError`，错误类别包括 `auth`、`network`、`permission`、`validation`、`rate_limit`、`ai`、`knowledge`、`upload`、`assignment` 和 `storage`。

每个错误包含稳定错误码、用户可读消息、是否可重试、请求 ID 和恢复动作。消息发送使用幂等键。会话更新使用版本号或服务端游标检测冲突。重试采用有限次数和指数退避。认证失效时暂停发送队列，重新认证后恢复。无法恢复的消息支持复制内容、重试或转为留言。

## 8. 安全、隐私与可观测性

传输和存储加密、租户级角色权限、审计日志、敏感信息脱敏、附件限制、病毒扫描、数据保留、用户导出与删除、撤回同意、停止 AI 处理、知识来源展示、AI 失败转人工和模型供应商配置均属于领域能力。具体加密、扫描、存储和模型实现通过 Adapter 注入。

日志默认不记录消息正文、附件内容和 Token。TelemetryAdapter 记录初始化、认证合并、消息延迟、实时连接、AI、帮助中心、附件、客服分配和租户用量指标。遥测数据经过脱敏，并由接入方决定是否上报。

## 9. 测试与验收

测试分为 contracts 单元测试、core 单元测试、mock-adapter 集成测试、React 组件测试、Vue 和 Web Components 冒烟测试、Demo 端到端测试以及构建发布检查。

首轮验收标准：

1. Demo 默认显示用户端和客服工作台双栏界面。
2. 匿名用户可发起会话并获得模拟 AI 回复。
3. 用户可搜索帮助中心、打开文章并查看 AI 引用。
4. 用户可请求转人工，客服可接待和回复。
5. 用户与客服端显示一致的消息、已读、输入中和在线状态。
6. 用户可发送 Unicode Emoji，表情面板支持分类、搜索和最近使用。
7. 用户可上传附件、创建留言或工单并完成评价。
8. 刷新页面后会话和未读状态可恢复。
9. React、Vue 和 Web Components 共享同一套 `core` 与 `contracts`。
10. 使用符合契约的生产 Adapter 替换 Mock Adapter 时，无需修改 UI 业务逻辑。
11. lint、类型检查、单元测试、构建和 Demo 冒烟测试可执行。

## 10. 首轮实现边界

首轮实现使用内存 Mock Adapter 和浏览器本地持久化，模拟 AI、客服、实时事件、附件扫描、知识库、通知、权限和用量统计。生产后端协议以类型化接口和 API 文档表达，不在首轮引入真实数据库、真实模型供应商、真实文件存储或外部通知服务。

官方客服工作台和管理能力通过 Demo 中的最小可运行界面展示，后续可以在同一协议上拆成独立应用。企业私有化、区域化部署和真实计费属于契约与配置层能力，生产部署实现按 Adapter 扩展。
