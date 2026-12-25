const JSON_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

export async function generateJSON<T>(
	ai: Ai,
	systemPrompt: string,
	userMessage = "Jalankan tugas sesuai instruksi.",
): Promise<T> {
	const response = await ai.run(JSON_MODEL, {
		messages: [
			{ role: "system", content: systemPrompt },
			{ role: "user", content: userMessage },
		],
		temperature: 0.3,
		max_tokens: 1024,
	});

	const rawText =
		typeof response === "string"
			? response
			: "response" in response && typeof response.response === "string"
				? response.response
				: JSON.stringify(response);

	const cleaned = rawText
		.replace(/```json\s*/gi, "")
		.replace(/```\s*/g, "")
		.trim();

	const jsonStart = cleaned.indexOf("{");
	const jsonEnd = cleaned.lastIndexOf("}");

	if (jsonStart === -1 || jsonEnd === -1) {
		throw new Error(`Model AI tidak mengembalikan JSON valid: ${rawText}`);
	}

	return JSON.parse(cleaned.slice(jsonStart, jsonEnd + 1)) as T;
}
