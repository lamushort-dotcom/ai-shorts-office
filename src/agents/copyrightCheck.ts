export async function runCopyrightCheck(env: Env, clips: unknown) {
	void env.DB;
	void clips;
	return [] as Array<{ clipId: string; permitted: boolean }>;
}
