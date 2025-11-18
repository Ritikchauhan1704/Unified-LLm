import { StateGraph } from 'unified-llm';

export async function conditionalGraph() {
  const graph = new StateGraph();

  graph.addNode({
    id: 'start',
    action: async (state) => {
      const score = Math.random();
      return { ...state, score };
    }
  });

  graph.addNode({
    id: 'high_score',
    action: async (state) => {
      return { ...state, result: 'High score path' };
    }
  });

  graph.addNode({
    id: 'low_score',
    action: async (state) => {
      return { ...state, result: 'Low score path' };
    }
  });

  // Conditional edges
  graph.addEdge({
    from: 'start',
    to: 'high_score',
    condition: (state) => state.score > 0.5
  });

  graph.addEdge({
    from: 'start',
    to: 'low_score',
    condition: (state) => state.score <= 0.5
  });

  const result = await graph.run({});
  console.log(result);
}