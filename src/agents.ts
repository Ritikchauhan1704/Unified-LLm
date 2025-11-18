import { z } from 'zod';
import { UnifiedLLM } from './llm';
import { AgentConfig, Message, ToolDefinition } from './types';

export class Agent {
  private llm: UnifiedLLM;
  private tools: Map<string, ToolDefinition>;
  private systemPrompt: string;
  private maxIterations: number;
  private history: Message[];

  constructor(config: AgentConfig) {
    this.llm = new UnifiedLLM(config.llm);
    this.tools = new Map();
    this.systemPrompt = config.systemPrompt ?? 'You are a helpful AI assistant.';
    this.maxIterations = config.maxIterations ?? 10;
    this.history = [];

    if (config.tools) {
      config.tools.forEach(tool => this.tools.set(tool.name, tool));
    }
  }

  addTool(tool: ToolDefinition) {
    this.tools.set(tool.name, tool);
  }

  async run(input: string): Promise<string> {
    this.history = [
      { role: 'system', content: this.systemPrompt },
      { role: 'user', content: input }
    ];

    for (let i = 0; i < this.maxIterations; i++) {
      const tools = Array.from(this.tools.values()).map(t => ({
        name: t.name,
        description: t.description,
        parameters: this.zodToJsonSchema(t.parameters)
      }));

      const response = await this.llm.chat(this.history, tools);

      // Handle different provider response formats
      if (response.message) {
        // OpenAI/Groq format
        const message = response.message;
        this.history.push(message);

        if (message.tool_calls) {
          for (const toolCall of message.tool_calls) {
            const tool = this.tools.get(toolCall.function.name);
            if (tool) {
              const args = JSON.parse(toolCall.function.arguments);
              const result = await tool.execute(args);
              this.history.push({
                role: 'tool',
                content: JSON.stringify(result),
                tool_call_id: toolCall.id,
                name: toolCall.function.name
              });
            }
          }
        } else {
          return message.content;
        }
      } else if (response.content) {
        // Anthropic format
        const textContent = response.content.find((c: any) => c.type === 'text');
        const toolUse = response.content.find((c: any) => c.type === 'tool_use');

        if (toolUse) {
          const tool = this.tools.get(toolUse.name);
          if (tool) {
            const result = await tool.execute(toolUse.input);
            this.history.push({
              role: 'assistant',
              content: JSON.stringify(response.content)
            });
            this.history.push({
              role: 'user',
              content: JSON.stringify([{
                type: 'tool_result',
                tool_use_id: toolUse.id,
                content: JSON.stringify(result)
              }])
            });
          }
        } else if (textContent) {
          return textContent.text;
        }
      } else if (response.text) {
        // Gemini format
        return response.text();
      }
    }

    throw new Error('Max iterations reached');
  }

  async runStream(input: string, onChunk: (chunk: string) => void): Promise<void> {
    const messages = [
      { role: 'system', content: this.systemPrompt },
      { role: 'user', content: input }
    ];

    await this.llm.stream(messages as Message[], onChunk);
  }

  private zodToJsonSchema(schema: z.ZodType<any>): any {
    // Simplified Zod to JSON Schema conversion
    if (schema instanceof z.ZodObject) {
      const shape = schema.shape;
      const properties: any = {};
      const required: string[] = [];

      for (const [key, value] of Object.entries(shape)) {
        properties[key] = this.zodToJsonSchema(value as z.ZodType<any>);
        if (!(value instanceof z.ZodOptional)) {
          required.push(key);
        }
      }

      return {
        type: 'object',
        properties,
        required
      };
    } else if (schema instanceof z.ZodString) {
      return { type: 'string' };
    } else if (schema instanceof z.ZodNumber) {
      return { type: 'number' };
    } else if (schema instanceof z.ZodBoolean) {
      return { type: 'boolean' };
    } else if (schema instanceof z.ZodArray) {
      return {
        type: 'array',
        items: this.zodToJsonSchema(schema.element)
      };
    }
    return { type: 'string' };
  }

  getHistory(): Message[] {
    return this.history;
  }

  clearHistory() {
    this.history = [];
  }
}