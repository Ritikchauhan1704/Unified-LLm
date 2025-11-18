import { Agent, createTool } from 'unified-llm';
import { z } from 'zod';

// Custom tool example
const weatherTool = createTool(
  'get_weather',
  'Get the current weather for a location',
  z.object({
    location: z.string().describe('City name or coordinates'),
    unit: z.enum(['celsius', 'fahrenheit']).optional()
  }),
  async (args) => {
    // Mock weather API call
    return {
      location: args.location,
      temperature: 22,
      condition: 'Sunny',
      unit: args.unit || 'celsius'
    };
  }
);

const mathTool = createTool(
  'calculate',
  'Perform mathematical calculations',
  z.object({
    operation: z.enum(['add', 'subtract', 'multiply', 'divide']),
    a: z.number(),
    b: z.number()
  }),
  async (args) => {
    const ops = {
      add: (a: number, b: number) => a + b,
      subtract: (a: number, b: number) => a - b,
      multiply: (a: number, b: number) => a * b,
      divide: (a: number, b: number) => a / b,
    };
    return { result: ops[args.operation](args.a, args.b) };
  }
);

export async function agentWithTools() {
  const agent = new Agent({
    llm: {
      provider: 'openai',
      apiKey: process.env.OPENAI_API_KEY!,
      model: 'gpt-4',
    },
    tools: [weatherTool, mathTool],
    systemPrompt: 'You are a helpful assistant with access to weather and math tools.',
    maxIterations: 5
  });

  const result = await agent.run(
    'What is the weather in Paris and what is 25 + 17?'
  );

  console.log(result);
  console.log('\nConversation history:', agent.getHistory());
}