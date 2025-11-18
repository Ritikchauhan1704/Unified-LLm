import { z } from 'zod';
import { ToolDefinition } from './types';

export function createTool(
  name: string,
  description: string,
  parameters: z.ZodType<any>,
  execute: (args: any) => Promise<any>
): ToolDefinition {
  return { name, description, parameters, execute };
}

// Built-in tools
export const webSearchTool = createTool(
  'web_search',
  'Search the web for information',
  z.object({
    query: z.string().describe('The search query')
  }),
  async (args) => {
    // Implement web search
    return { results: `Search results for: ${args.query}` };
  }
);

export const calculatorTool = createTool(
  'calculator',
  'Perform mathematical calculations',
  z.object({
    expression: z.string().describe('Mathematical expression to evaluate')
  }),
  async (args) => {
    try {
      // Simple eval for demo - use math.js in production
      const result = eval(args.expression);
      return { result };
    } catch (error) {
      return { error: 'Invalid expression' };
    }
  }
);