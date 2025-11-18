export async function switchProviders() {
  const providers = [
    {
      provider: 'openai' as const,
      apiKey: process.env.OPENAI_API_KEY!,
      model: 'gpt-4'
    },
    {
      provider: 'anthropic' as const,
      apiKey: process.env.ANTHROPIC_API_KEY!,
      model: 'claude-3-5-sonnet-20241022'
    },
    {
      provider: 'gemini' as const,
      apiKey: process.env.GEMINI_API_KEY!,
      model: 'gemini-pro'
    }
  ];

  const question = 'What is machine learning?';

  for (const config of providers) {
    console.log(`\n--- Testing ${config.provider} ---`);
    const llm = new UnifiedLLM(config);
    const response = await llm.chat([
      { role: 'user', content: question }
    ]);
    console.log(response);
  }
}