# Tasks

* [x] Task 1: 项目初始化 — 搭建 Next.js 项目骨架，配置 Tailwind CSS 和必要依赖

  * [x] 1.1: 使用 Next.js 初始化项目（App Router）

  * [x] 1.2: 配置 Tailwind CSS（暗色主题）

  * [x] 1.3: 安装依赖：node-cron, axios

  * [x] 1.4: 创建 `.env.example` 文件，包含 TWITTER\_BEARER\_TOKEN 和 PRODUCTHUNT\_ACCESS\_TOKEN

* [x] Task 2: 数据抓取模块 — 实现从 X/Twitter 和 Product Hunt 获取 AI 动态的逻辑

  * [x] 2.1: 编写 Twitter API v2 抓取模块 (`lib/fetchers/twitter.ts`)，搜索 AI 相关推文

  * [x] 2.2: 编写 Product Hunt GraphQL 抓取模块 (`lib/fetchers/producthunt.ts`)，获取 AI 相关产品

  * [x] 2.3: 编写数据缓存模块 (`lib/cache.ts`)，将抓取结果存储为 JSON 文件到 `data/` 目录

  * [x] 2.4: 统一数据格式接口 (`lib/types.ts`)，定义 FeedItem 类型

* [x] Task 3: API 路由 — 实现后端接口供前端调用

  * [x] 3.1: 创建 `GET /api/feed` 接口，返回缓存中的动态数据

  * [x] 3.2: 创建 `POST /api/refresh` 接口，手动触发一次数据抓取

* [x] Task 4: 定时任务 — 实现每小时自动抓取

  * [x] 4.1: 在自定义 server 或 instrumentation 中注册 node-cron 定时任务，每小时执行抓取

* [x] Task 5: 前端页面 — 构建 AI 动态展示界面

  * [x] 5.1: 实现首页布局，包含 Header（标题 + 更新时间 + 刷新按钮）

  * [x] 5.2: 实现 Tab 切换（全部 / X·Twitter / Product Hunt）

  * [x] 5.3: 实现 FeedCard 组件，展示单条动态（内容、来源图标、时间、外链）

  * [x] 5.4: 实现数据加载和刷新逻辑，调用 `/api/feed` 和 `/api/refresh`

# Task Dependencies

* Task 2 和 Task 1 并行（Task 2 仅依赖项目结构，可同步进行）

* Task 3 依赖 Task 2（需要抓取和缓存模块）

* Task 4 依赖 Task 2（需要抓取模块）

* Task 5 依赖 Task 3（需要 API 接口）

