# Tasks

* [x] Task 1: 创建 `/api/traffic` 路由，返回流量数据

  * [x] SubTask 1.1: 创建 `src/app/api/traffic/route.ts`，GET 请求调用 `fetchWebTraffic()` 并返回结果

  * [x] SubTask 1.2: 缓存流量数据避免重复爬取（复用项目已有的缓存机制或简单内存缓存）

* [x] Task 2: 创建 `/api/traffic-analysis` 路由，提供 LLM 分析

  * [x] SubTask 2.1: 创建 `src/app/api/traffic-analysis/route.ts`

  * [x] SubTask 2.2: 复用 `src/app/api/analyze/route.ts` 中的 `getOpenAIClient` 逻辑

  * [x] SubTask 2.3: 编写分析 prompt，要求 LLM 从市场动态、历史对比、产品更新三个维度分析流量数据

* [x] Task 3: 创建流量分析面板组件 `TrafficPanel`

  * [x] SubTask 3.1: 创建 `src/components/TrafficPanel.tsx`

  * [x] SubTask 3.2: 展示两个站点的流量数据卡片（月访问量、排名、跳出率、页面/访问、平均时长）

  * [x] SubTask 3.3: 集成 AI 分析模块，显示 LLM 生成的分析报告

  * [x] SubTask 3.4: 处理加载、错误、空数据等状态

* [x] Task 4: 在主页 `page.tsx` 中集成新 Tab

  * [x] SubTask 4.1: 在 Tab 栏新增「流量分析」Tab

  * [x] SubTask 4.2: 当 activeTab 为 "traffic" 时渲染 `TrafficPanel` 组件

  * [x] SubTask 4.3: 更新 FeedItem 接口类型定义同步 `web-traffic` source

# Task Dependencies

* Task 3 depends on Task 1 和 Task 2（组件需要调用这两个 API）

* Task 4 depends on Task 3（主页集成依赖组件完成）

* Task 1 和 Task 2 可并行开发

