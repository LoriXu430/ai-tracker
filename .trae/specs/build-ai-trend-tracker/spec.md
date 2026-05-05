# AI 动态追踪网站 Spec

## Why
作为 VC 投资人，需要高效地追踪 AI 领域最新动态。当前需要手动刷 X/Twitter 和 Product Hunt，效率低且容易遗漏。需要一个自动聚合、每小时更新的 AI 动态看板网站。

## What Changes
- 新建一个完整的 Web 应用，聚合展示来自 X/Twitter 和 Product Hunt 的 AI 相关动态
- 实现每小时定时抓取数据的后端服务
- 提供简洁的信息流式前端界面，适合快速浏览

## 技术方案
- **框架**: Next.js（React + API Routes，前后端一体）
- **数据源**:
  - X/Twitter: 通过 Twitter API v2 获取 AI 相关推文（需用户配置 API Key）
  - Product Hunt: 通过 GraphQL API 获取 AI 相关产品
- **数据存储**: 本地 JSON 文件（MVP 阶段无需数据库）
- **定时任务**: node-cron 每小时触发数据抓取
- **样式**: Tailwind CSS，暗色主题，适合长时间浏览

## Impact
- 新建项目，无已有代码受影响
- 需要用户自行申请并配置 Twitter API Key 和 Product Hunt API Token

## ADDED Requirements

### Requirement: 数据抓取服务
系统 SHALL 每小时自动从 X/Twitter 和 Product Hunt 抓取 AI 相关动态，并缓存到本地。

#### Scenario: 正常抓取
- **WHEN** 定时任务触发（每小时）
- **THEN** 从 Twitter API 获取包含 AI 关键词的最新推文
- **AND** 从 Product Hunt API 获取 AI 相关的新产品
- **AND** 将结果缓存到本地 JSON 文件

#### Scenario: API 不可用
- **WHEN** API 调用失败（Key 未配置或请求限流）
- **THEN** 使用上一次缓存的数据继续展示
- **AND** 在页面上显示数据更新时间供用户判断时效性

### Requirement: 前端展示页面
系统 SHALL 提供一个响应式网页，以信息流形式展示 AI 动态。

#### Scenario: 正常浏览
- **WHEN** 用户访问网站首页
- **THEN** 分两栏（或 Tab 切换）展示 X/Twitter 动态和 Product Hunt 产品
- **AND** 每条动态显示标题/内容、来源、时间、链接
- **AND** 页面顶部显示"上次更新时间"

#### Scenario: 手动刷新
- **WHEN** 用户点击"立即刷新"按钮
- **THEN** 触发一次即时数据抓取并更新页面

### Requirement: 配置管理
系统 SHALL 通过 `.env` 文件管理 API 密钥等配置。

#### Scenario: 首次启动
- **WHEN** 用户首次运行项目
- **THEN** 提供 `.env.example` 模板，说明需要配置的变量
