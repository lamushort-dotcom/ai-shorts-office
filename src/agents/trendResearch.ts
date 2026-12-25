import { generateJSON } from "../lib/ai";
import { ShortsDB } from "../lib/db";
import { AGENT_PROMPTS } from "../lib/prompts";

interface TrendAIResponse {
	trends: Array<{
		keyword: string;
		trend_score: number;
		angle: string;
	}>;
}

export async function runTrendResearchAgent(
	env: Env,
	niche: string,
): Promise<{
	topKeyword: string;
	trendId: string;
	allTrends: TrendAIResponse["trends"];
}> {
	const db = new ShortsDB(env.DB);
	const pastInsights = await db.getActiveInsights(niche);
	const prompt = AGENT_PROMPTS.trendResearch(niche, pastInsights);
	const aiResult = await generateJSON<TrendAIResponse>(
		env.AI,
		prompt,
		`Temukan 5 topik dan keyword viral terbaru untuk niche: ${niche}`,
	);

	if (aiResult.trends.length === 0) {
		throw new Error(`Trend Research Agent returned no trends for niche "${niche}"`);
	}

	let bestTrend: TrendAIResponse["trends"][number] | undefined;
	let bestTrendId = "";

	for (const item of aiResult.trends) {
		const id = `trd_${crypto.randomUUID().slice(0, 8)}`;
		await db.saveTrend({
			id,
			niche,
			keyword: item.keyword,
			trend_score: item.trend_score,
			source: "workers_ai_llama3",
		});

		if (!bestTrend || item.trend_score > bestTrend.trend_score) {
			bestTrend = item;
			bestTrendId = id;
		}
	}

	if (!bestTrend) {
		throw new Error(`Trend Research Agent did not select a trend for niche "${niche}"`);
	}

	return {
		topKeyword: bestTrend.keyword,
		trendId: bestTrendId,
		allTrends: aiResult.trends,
	};
}
