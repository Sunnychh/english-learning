interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatResponse {
  choices: {
    message: {
      content: string;
    };
  }[];
}

export async function chatCompletion(
  messages: ChatMessage[]
): Promise<string> {
  const apiKey = process.env.VOLCENGINE_API_KEY;
  const endpoint = process.env.VOLCENGINE_API_ENDPOINT;
  const modelId = process.env.VOLCENGINE_MODEL_ID;

  if (!apiKey || !endpoint || !modelId) {
    throw new Error("Volcengine API not configured");
  }

  const res = await fetch(`${endpoint}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: modelId,
      messages,
      temperature: 0.7,
      max_tokens: 200,
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Volcengine API error: ${res.status} ${error}`);
  }

  const data: ChatResponse = await res.json();
  return data.choices[0]?.message?.content || "";
}
