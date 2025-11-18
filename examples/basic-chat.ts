import { UnifiedLLM } from 'unified-llm';

// Example 1: Basic Chat with OpenAI
export async function basicChatOpenAI() {
  const llm = new UnifiedLLM({
    provider: 'openai',
    apiKey: process.env.OPENAI_API_KEY!,
    model: 'gpt-4',
    temperature: 0.7
  });

  const response = await llm.chat([
    { role: 'user', content: 'What is the capital of France?' }
  ]);

  console.log(response.message.content);
}

// Example 2: Basic Chat with Anthropic
export async function basicChatAnthropic() {
  const llm = new UnifiedLLM({
    provider: 'anthropic',
    apiKey: process.env.ANTHROPIC_API_KEY!,
    model: 'claude-3-5-sonnet-20241022',
    temperature: 0.7
  });

  const response = await llm.chat([
    { role: 'user', content: 'Explain quantum computing' }
  ]);

  console.log(response);
}

// Example 3: Basic Chat with Gemini
export async function basicChatGemini() {
  const llm = new UnifiedLLM({
    provider: 'gemini',
    apiKey: process.env.GEMINI_API_KEY!,
    model: 'gemini-pro',
  });

  const response = await llm.chat([
    { role: 'user', content: 'Write a haiku about coding' }
  ]);

  console.log(response.text());
}

// Example 4: Streaming
export async function streamingExample() {
  const llm = new UnifiedLLM({
    provider: 'openai',
    apiKey: process.env.OPENAI_API_KEY!,
    model: 'gpt-4',
  });

  await llm.stream(
    [{ role: 'user', content: 'Tell me a story' }],
    (chunk) => process.stdout.write(chunk)
  );
}