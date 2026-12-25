import { WorkflowEntrypoint, WorkflowStep } from "cloudflare:workers";
import type { WorkflowEvent } from "cloudflare:workers";

import { runCopyrightCheck } from "../agents/copyrightCheck";
import { runClipEditor } from "../agents/clipEditor";
import { runOptimization } from "../agents/optimization";
import { runPerformanceAnalytics } from "../agents/performanceAnalytics";
import { runPublishing } from "../agents/publishing";
import { runQualityControl } from "../agents/qualityControl";
import { runSeoMetadata } from "../agents/seoMetadata";
import { runTrendResearch } from "../agents/trendResearch";
import { runVideoAnalysis } from "../agents/videoAnalysis";
import { runVideoDiscovery } from "../agents/videoDiscovery";

export interface OrchestratorParams {
	niche: string;
	triggerSource: "cron" | "manual";
}

export class ChiefOrchestrator extends WorkflowEntrypoint<
	Env,
	OrchestratorParams
> {
	async run(event: WorkflowEvent<OrchestratorParams>, step: WorkflowStep) {
		const { niche } = event.payload;

		const trends = await step.do("agent-2-trend-research", () =>
			runTrendResearch(this.env, niche),
		);

		const rawVideos = await step.do("agent-3-video-discovery", () =>
			runVideoDiscovery(this.env, trends),
		);
		const rawVideo = rawVideos[0];

		if (!rawVideo) {
			return { status: "NO_VIDEO_FOUND", niche };
		}

		const compliance = await step.do("agent-9-copyright-check", () =>
			runCopyrightCheck(this.env, [rawVideo]),
		);
		const isCopyrightSafe = compliance.some(
			(result) => result.clipId === rawVideo.id && result.permitted,
		);

		if (!isCopyrightSafe) {
			return { status: "ABORTED", reason: "Copyright approval not granted" };
		}

		const timestamps = await step.do("agent-4-video-analysis", () =>
			runVideoAnalysis(this.env, [rawVideo]),
		);

		let finalClipKey: string | null = null;
		let approvedClip: { clipId: string; r2Key: string } | null = null;
		let qcPassed = false;

		for (let attempt = 1; attempt <= 3 && !qcPassed; attempt++) {
			const draftClips = await step.do(
				`agent-5-clip-editor-try-${attempt}`,
				() => runClipEditor(this.env, timestamps),
			);
			const draftClip = draftClips[0];

			if (!draftClip) {
				continue;
			}

			const qcResults = await step.do(
				`agent-6-quality-control-try-${attempt}`,
				() => runQualityControl(this.env, [draftClip]),
			);

			qcPassed = qcResults.some(
				(result) =>
					result.clipId === draftClip.clipId && result.approved,
			);

			if (qcPassed) {
				approvedClip = draftClip;
				finalClipKey = draftClip.r2Key;
			}
		}

		if (!qcPassed || !approvedClip || !finalClipKey) {
			return { status: "FAILED_QC", videoId: rawVideo.id };
		}

		const seo = await step.do("agent-7-seo-metadata", () =>
			runSeoMetadata(this.env, [approvedClip]),
		);
		const publishResult = await step.do("agent-8-publishing", () =>
			runPublishing(this.env, seo),
		);
		const analytics = await step.do("agent-11-performance-analytics", () =>
			runPerformanceAnalytics(this.env, publishResult),
		);
		await step.do("agent-10-optimization", () => runOptimization(this.env));

		return {
			status: "COMPLETED",
			videoId: rawVideo.id,
			clip: finalClipKey,
			publications: publishResult,
			analytics,
		};
	}
}
