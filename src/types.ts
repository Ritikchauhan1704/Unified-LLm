import { z } from 'zod';

export interface Message {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  name?: string;
  tool_call_id?: string;
}

export interface LLMConfig {
  provider: 'openai' | 'anthropic' | 'gemini' | 'cohere' | 'groq';
  apiKey: string;
  model: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: z.ZodType<any>;
  execute: (args: any) => Promise<any>;
}

export interface AgentConfig {
  llm: LLMConfig;
  tools?: ToolDefinition[];
  systemPrompt?: string;
  maxIterations?: number;
}

export interface GraphNode {
  id: string;
  action: (state: any) => Promise<any>;
  condition?: (state: any) => boolean;
}

export interface GraphEdge {
  from: string;
  to: string;
  condition?: (state: any) => boolean;
}