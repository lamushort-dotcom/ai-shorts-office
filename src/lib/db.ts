export async function execute<T = unknown>(
	db: D1Database,
	query: string,
	params: unknown[] = [],
): Promise<T[]> {
	const result = await db.prepare(query).bind(...params).all<T>();
	return result.results;
}

export async function executeFirst<T = unknown>(
	db: D1Database,
	query: string,
	params: unknown[] = [],
): Promise<T | null> {
	return db.prepare(query).bind(...params).first<T>();
}
