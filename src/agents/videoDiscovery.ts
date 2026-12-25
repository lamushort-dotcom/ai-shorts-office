export async function runVideoDiscovery(env: Env, research: unknown) {
	void env.RAW_VIDEOS;
	void research;
	return [] as Array<{
		id: string;
		r2Key: string;
		title: string;
		platform: string;
		descriptionSnippet: string;
	}>;
}
