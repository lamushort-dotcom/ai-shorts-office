import { ChiefOrchestrator } from "./workflows/orchestrator";

export { ChiefOrchestrator };

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);

		if (url.pathname === "/health") {
			return Response.json({ status: "ok" });
		}

		if (
			url.pathname === "/api/workflows/start" &&
			request.method === "POST"
		) {
			const instance = await env.ORCHESTRATOR_WORKFLOW.create({
				params: {
					trigger: "http",
					requestedAt: Date.now(),
				},
			});

			return Response.json(
				{
					instanceId: instance.id,
					status: "started",
				},
				{ status: 202 },
			);
		}

		if (
			url.pathname.startsWith("/api/workflows/status/") &&
			request.method === "GET"
		) {
			const instanceId = url.pathname.split("/").pop();
			if (!instanceId) {
				return Response.json({ error: "instanceId is required" }, { status: 400 });
			}

			const instance = await env.ORCHESTRATOR_WORKFLOW.get(instanceId);
			return Response.json(await instance.status());
		}

		return Response.json({ error: "Not Found" }, { status: 404 });
	},

	async scheduled(_event: ScheduledController, env: Env, _ctx: ExecutionContext) {
		await env.ORCHESTRATOR_WORKFLOW.create({
			params: {
				trigger: "cron",
				requestedAt: Date.now(),
			},
		});
	},
} satisfies ExportedHandler<Env>;
