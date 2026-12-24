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
	trigger: "http" | "cron";
	requestedAt: number;
}

export class ChiefOrchestrator extends WorkflowEntrypoint<
	Env,
	OrchestratorParams
> {
	async run(
		event: WorkflowEvent<OrchestratorParams>,
		step: WorkflowStep,
	) {
		const params = event.payload;

		const trend = await step.do("trend-research", () =>
			runTrendResearch(this.env),
		);
		const discovered = await step.do("video-discovery", () =>
			runVideoDiscovery(this.env, trend),
		);
		const analyzed = await step.do("video-analysis", () =>
			runVideoAnalysis(this.env, discovered),
		);
		const clips = await step.do("clip-editor", () =>
			runClipEditor(this.env, analyzed),
		);
		const approved = await step.do("quality-control", () =>
			runQualityControl(this.env, clips),
		);
		const copyrighted = await step.do("copyright-check", () =>
			runCopyrightCheck(this.env, approved),
		);
		const metadata = await step.do("seo-metadata", () =>
			runSeoMetadata(this.env, copyrighted),
		);
		const published = await step.do("publishing", () =>
			runPublishing(this.env, metadata),
		);
		await step.do("performance-analytics", () =>
			runPerformanceAnalytics(this.env, published),
		);
		await step.do("optimization", () => runOptimization(this.env));

		return {
			trigger: params.trigger,
			requestedAt: params.requestedAt,
			status: "completed",
		};
	}
}
