# Checklist

- [x] `/api/traffic` GET 路由正确返回 claude.ai 和 openai.com 的流量数据 JSON
- [x] `/api/traffic-analysis` POST 路由接收流量数据并返回 LLM 分析结果（含市场动态、历史对比、产品更新三个维度）
- [x] 主页 Tab 栏显示「流量分析」Tab 且可切换
- [x] 点击「流量分析」Tab 后展示流量数据卡片（月访问量、排名、跳出率等指标）
- [x] AI 分析模块在流量数据加载后自动触发分析并展示结果
- [x] 加载中状态有 loading 动画
- [x] LLM 未配置时有友好提示
- [x] 代码无 TypeScript 类型错误
