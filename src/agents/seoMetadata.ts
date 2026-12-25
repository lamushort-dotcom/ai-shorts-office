import { generateJSON } from "../lib/ai";
import { ShortsDB } from "../lib/db";
import { AGENT_PROMPTS } from "../lib/prompts";

interface SeoAIResponse {
	title: string;
	description: string;
	tags: string[];
}

export async function runSeoMetadataAgent(
	env: Env,
	params: {
		clipId: string;
		clipSummary: string;
		niche: string;
	},
): Promise<SeoAIResponse> {
	const db = new ShortsDB(env.DB);
	const prompt = AGENT_PROMPTS.seoMetadata(params.clipSummary, params.niche);
	const seoResult = await generateJSON<SeoAIResponse>(
		env.AI,
		prompt,
		"Buatkan metadata SEO terbaik untuk klip ini.",
	);

	await db.updateClipSEO(
		params.clipId,
		seoResult.title,
		seoResult.description,
		seoResult.tags,
	);

	return seoResult;
}
