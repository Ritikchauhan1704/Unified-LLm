# Unified LLM

A unified TypeScript/JavaScript package for working with multiple LLM providers, inspired by Pydantic AI, LangChain, and Vercel AI SDK.

## Features

✨ **Unified Interface** - Single API for OpenAI, Anthropic, Gemini, Groq, and more  
🤖 **Agent Framework** - Built-in agent system with tool support  
🔄 **LangGraph Support** - Create complex workflows with state graphs  
🛠️ **Type-Safe Tools** - Zod-based tool definitions with full TypeScript support  
📡 **Streaming** - Built-in streaming support for real-time responses  
🔌 **Easy Switching** - Switch between providers without changing code

## Installation

```bash
npm install unified-llm
# or
yarn add unified-llm
# or
pnpm add unified-llm
```

## Quick Start

### Basic Chat

```typescript
import { UnifiedLLM } from 'unified-llm';

const llm = new UnifiedLLM({
  provider: 'openai',
  apiKey: process.env.OPENAI_API_KEY,
  model: 'gpt-4',
  temperature: 0.7
});

const response = await llm.chat([
  { role: 'user', content: 'Hello!' }
]);

console.log(response.message.content);
```

### Switch Providers Easily

```typescript
// Use OpenAI
const openai = new UnifiedLLM({
  provider: 'openai',
  apiKey: process.env.OPENAI_API_KEY,
  model: 'gpt-4'
});

// Use Anthropic - same interface!
const claude = new UnifiedLLM({
  provider: 'anthropic',
  apiKey: process.env.ANTHROPIC_API_KEY,
  model: 'claude-3-5-sonnet-20241022'
});

// Use Gemini - same interface!
const gemini = new UnifiedLLM({
  provider: 'gemini',
  apiKey: process.env.GEMINI_API_KEY,
  model: 'gemini-pro'
});
```

### Agents with Tools

```typescript
import { Agent, createTool } from 'unified-llm';
import { z } from 'zod';

// Define a tool
const weatherTool = createTool(
  'get_weather',
  'Get current weather for a location',
  z.object({
    location: z.string(),
    unit: z.enum(['celsius', 'fahrenheit']).optional()
  }),
  async (args) => {
    // Your API call here
    return {
      temperature: 22,
      condition: 'Sunny',
      location: args.location
    };
  }
);

// Create an agent
const agent = new Agent({
  llm: {
    provider: 'openai',
    apiKey: process.env.OPENAI_API_KEY,
    model: 'gpt-4'
  },
  tools: [weatherTool],
  systemPrompt: 'You are a helpful weather assistant.',
  maxIterations: 5
});

// Run the agent
const result = await agent.run('What is the weather in Paris?');
console.log(result);
```

### LangGraph Workflows

```typescript
import { StateGraph, Agent } from 'unified-llm';

const graph = new StateGraph();

// Add nodes
graph.addNode({
  id: 'research',
  action: async (state) => {
    const agent = new Agent({ /* config */ });
    const result = await agent.run(`Research: ${state.topic}`);
    return { ...state, research: result };
  }
});

graph.addNode({
  id: 'summarize',
  action: async (state) => {
    const agent = new Agent({ /* config */ });
    const summary = await agent.run(`Summarize: ${state.research}`);
    return { ...state, summary };
  }
});

// Add edges
graph.addEdge({ from: 'research', to: 'summarize' });

// Run the graph
const result = await graph.run({ topic: 'AI trends' });
console.log(result.summary);
```

### Conditional Graphs

```typescript
const graph = new StateGraph();

graph.addNode({
  id: 'evaluate',
  action: async (state) => {
    const score = calculateScore(state.input);
    return { ...state, score };
  }
});

graph.addNode({
  id: 'high_priority',
  action: async (state) => {
    return { ...state, result: 'Handled with priority' };
  }
});

graph.addNode({
  id: 'normal_flow',
  action: async (state) => {
    return { ...state, result: 'Handled normally' };
  }
});

// Conditional routing
graph.addEdge({
  from: 'evaluate',
  to: 'high_priority',
  condition: (state) => state.score > 0.8
});

graph.addEdge({
  from: 'evaluate',
  to: 'normal_flow',
  condition: (state) => state.score <= 0.8
});

const result = await graph.run({ input: 'Some data' });
```

### Streaming

```typescript
const llm = new UnifiedLLM({
  provider: 'openai',
  apiKey: process.env.OPENAI_API_KEY,
  model: 'gpt-4'
});

await llm.stream(
  [{ role: 'user', content: 'Tell me a story' }],
  (chunk) => {
    process.stdout.write(chunk);
  }
);
```

### Multi-Agent Collaboration

```typescript
const researcher = new Agent({
  llm: { provider: 'openai', /* ... */ },
  systemPrompt: 'You are a research specialist.'
});

const writer = new Agent({
  llm: { provider: 'anthropic', /* ... */ },
  systemPrompt: 'You are a content writer.'
});

const editor = new Agent({
  llm: { provider: 'gemini', /* ... */ },
  systemPrompt: 'You are an editor.'
});

// Collaborative workflow
const research = await researcher.run('Research AI trends');
const draft = await writer.run(`Write about: ${research}`);
const final = await editor.run(`Edit: ${draft}`);

console.log(final);
```

## Supported Providers

| Provider | Status | Streaming | Tools |
|----------|--------|-----------|-------|
| OpenAI | ✅ | ✅ | ✅ |
| Anthropic | ✅ | ✅ | ✅ |
| Google Gemini | ✅ | ❌ | ⚠️ |
| Groq | ✅ | ✅ | ✅ |
| Cohere | 🚧 | 🚧 | 🚧 |

## API Reference

### UnifiedLLM

```typescript
class UnifiedLLM {
  constructor(config: LLMConfig)
  chat(messages: Message[], tools?: any[]): Promise<any>
  stream(messages: Message[], onChunk: (chunk: string) => void): Promise<void>
}
```

### Agent

```typescript
class Agent {
  constructor(config: AgentConfig)
  addTool(tool: ToolDefinition): void
  run(input: string): Promise<string>
  runStream(input: string, onChunk: (chunk: string) => void): Promise<void>
  getHistory(): Message[]
  clearHistory(): void
}
```

### StateGraph

```typescript
class StateGraph {
  addNode(node: GraphNode): void
  addEdge(edge: GraphEdge): void
  setStartNode(nodeId: string): void
  run(initialState?: any): Promise<any>
  compile(): { invoke: Function, stream: AsyncGenerator }
}
```

### createTool

```typescript
function createTool(
  name: string,
  description: string,
  parameters: z.ZodType<any>,
  execute: (args: any) => Promise<any>
): ToolDefinition
```

## Configuration

### LLMConfig

```typescript
interface LLMConfig {
  provider: 'openai' | 'anthropic' | 'gemini' | 'cohere' | 'groq';
  apiKey: string;
  model: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
}
```

### AgentConfig

```typescript
interface AgentConfig {
  llm: LLMConfig;
  tools?: ToolDefinition[];
  systemPrompt?: string;
  maxIterations?: number;
}
```

## Examples

Check out the `examples/` directory for more detailed examples:

- `basic-chat.ts` - Simple chat examples
- `agent-with-tools.ts` - Agent with custom tools
- `langgraph-workflow.ts` - Complex workflow graphs
- `multi-agent-collaboration.ts` - Multi-agent systems
- `switch-providers.ts` - Provider comparison

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Watch mode
npm run dev

# Run examples
npx tsx examples/basic-chat.ts
```
