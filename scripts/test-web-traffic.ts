import { fetchWebTraffic } from "../src/lib/fetchers/web-traffic";

async function main() {
  console.log("=== 测试 Web Traffic 爬虫 ===\n");
  const results = await fetchWebTraffic();

  for (const item of results) {
    console.log(`\n--- ${item.title} ---`);
    console.log(`内容: ${item.content}`);
    console.log(`来源: ${item.url}`);
    console.log(`时间: ${item.timestamp}`);
    if (item.metrics) {
      console.log(`指标:`, JSON.stringify(item.metrics, null, 2));
    }
  }

  if (results.length === 0) {
    console.log("\n⚠️  未获取到数据，可能被 SimilarWeb 反爬拦截");
  }
}

main().catch(console.error);
