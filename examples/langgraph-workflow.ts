import { StateGraph, Agent } from 'unified-llm';

export async function langgraphWorkflow() {
  // Create a graph for a research workflow
  const graph = new StateGraph();

  // Node 1: Generate search queries
  graph.addNode({
    id: 'generate_queries',
    action: async (state) => {
      const agent = new Agent({
        llm: {
          provider: 'openai',
          apiKey: process.env.OPENAI_API_KEY!,
          model: 'gpt-4',
        },
        systemPrompt: 'Generate 3 search queries for the given topic.',
      });

      const queries = await agent.run(`Topic: ${state.topic}`);
      return { ...state, queries };
    }
  });

  // Node 2: Search and gather info
  graph.addNode({
    id: 'search',
    action: async (state) => {
      // Mock search
      const results = `Search results for: ${state.queries}`;
      return { ...state, searchResults: results };
    }
  });

  // Node 3: Synthesize results
  graph.addNode({
    id: 'synthesize',
    action: async (state) => {
      const agent = new Agent({
        llm: {
          provider: 'anthropic',
          apiKey: process.env.ANTHROPIC_API_KEY!,
          model: 'claude-3-5-sonnet-20241022',
        },
        systemPrompt: 'Synthesize the search results into a comprehensive report.',
      });

      const report = await agent.run(
        `Search results: ${state.searchResults}`
      );
      return { ...state, finalReport: report };
    }
  });

  // Define edges
  graph.addEdge({ from: 'generate_queries', to: 'search' });
  graph.addEdge({ from: 'search', to: 'synthesize' });

  // Run the graph
  const result = await graph.run({
    topic: 'Latest developments in AI'
  });

  console.log('Final Report:', result.finalReport);
}
