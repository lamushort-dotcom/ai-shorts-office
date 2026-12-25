import { generateJSON } from "../lib/ai";
import { ShortsDB } from "../lib/db";
import { AGENT_PROMPTS } from "../lib/prompts";

interface AnalysisAIResponse {
	clips: Array<{
		start_time: string;
		end_time: string;
		hook_score: number;
		hook_text: string;
		reason: string;
	}>;
}

export async function runVideoAnalysisAgent(
	env: Env,
	params: {
		sourceVideoId: string;
		niche: string;
		transcript?: string;
		r2AudioKey?: string;
	},
): Promise<
	Array<{
		clipId: string;
		start_time: string;
		end_time: string;
		hook_text: string;
	}>
> {
	const db = new ShortsDB(env.DB);
	let finalTranscript = params.transcript ?? "";

	if (!finalTranscript && params.r2AudioKey) {
		const audioObject = await env.RAW_VIDEOS.get(params.r2AudioKey);
		if (audioObject) {
			const audioBuffer = await audioObject.arrayBuffer();
			const whisperResult = await env.AI.run("@cf/openai/whisper", {
				audio: [...new Uint8Array(audioBuffer)],
			});
			finalTranscript = whisperResult.text ?? "";
		}
	}

	if (!finalTranscript) {
		throw new Error(`Transkrip kosong untuk video ${params.sourceVideoId}`);
	}

	const pastInsights = await db.getActiveInsights(params.niche);
	const prompt = AGENT_PROMPTS.videoAnalysis(finalTranscript, pastInsights);
	const analysis = await generateJSON<AnalysisAIResponse>(
		env.AI,
		prompt,
		"Temukan segmen klip dengan potensi retensi tertinggi.",
	);

	const createdClips: Array<{
		clipId: string;
		start_time: string;
		end_time: string;
		hook_text: string;
	}> = [];

	for (const clip of analysis.clips) {
		const clipId = `clp_${crypto.randomUUID().slice(0, 8)}`;
		await db.createClipDraft({
			id: clipId,
			source_video_id: params.sourceVideoId,
			start_time: clip.start_time,
			end_time: clip.end_time,
			hook_score: clip.hook_score,
		});

		createdClips.push({
			clipId,
			start_time: clip.start_time,
			end_time: clip.end_time,
			hook_text: clip.hook_text,
		});
	}

	return createdClips;
}
