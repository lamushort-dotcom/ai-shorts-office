import { generateJSON } from "../lib/ai";
import { ShortsDB } from "../lib/db";
import { AGENT_PROMPTS } from "../lib/prompts";

interface CopyrightAIResponse {
	isSafe: boolean;
	riskLevel: "LOW" | "MEDIUM" | "HIGH";
	notes: string;
}

export async function runCopyrightCheckAgent(
	env: Env,
	video: {
		id: string;
		title: string;
		platform: string;
		descriptionSnippet: string;
	},
): Promise<CopyrightAIResponse> {
	const db = new ShortsDB(env.DB);
	const prompt = AGENT_PROMPTS.copyrightCheck(
		video.title,
		video.platform,
		video.descriptionSnippet,
	);
	const result = await generateJSON<CopyrightAIResponse>(
		env.AI,
		prompt,
		"Evaluasi keamanan hak cipta video ini.",
	);

	const dbStatus = result.isSafe ? "SAFE" : "REJECTED";
	await db.updateCopyrightStatus(
		video.id,
		dbStatus,
		`[${result.riskLevel}] ${result.notes}`,
	);

	return result;
}
