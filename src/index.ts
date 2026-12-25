import { ChiefOrchestrator } from "./workflows/orchestrator";

export { ChiefOrchestrator };

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);

		if (url.pathname === "/start" && request.method === "POST") {
			const instance = await env.ORCHESTRATOR_WORKFLOW.create({
				params: {
					niche: "teknologi AI",
					triggerSource: "manual",
				},
			});

			return Response.json(
				{
					message: "Chief Orchestrator dimulai",
					workflowId: instance.id,
				},
				{ status: 202 },
			);
		}

		return new Response(
			"AI Shorts Office Ready. Kirim POST ke /start untuk memulai.",
		);
	},

	async scheduled(
		_event: ScheduledController,
		env: Env,
		_ctx: ExecutionContext,
	) {
		await env.ORCHESTRATOR_WORKFLOW.create({
			params: {
				niche: "teknologi AI",
				triggerSource: "cron",
			},
		});
	},
} satisfies ExportedHandler<Env>;
