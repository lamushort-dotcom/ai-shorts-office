export async function runSeoMetadata(env: Env, clips: unknown) {
	void env.AI;
	void env.DB;
	void clips;
	return [] as Array<{ clipId: string; title: string; description: string; tags: string[] }>;
}
