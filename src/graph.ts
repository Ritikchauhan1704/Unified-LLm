import { GraphNode, GraphEdge } from './types';

export class StateGraph {
  private nodes: Map<string, GraphNode>;
  private edges: GraphEdge[];
  private startNode: string | null;

  constructor() {
    this.nodes = new Map();
    this.edges = [];
    this.startNode = null;
  }

  addNode(node: GraphNode) {
    this.nodes.set(node.id, node);
    if (!this.startNode) {
      this.startNode = node.id;
    }
  }

  addEdge(edge: GraphEdge) {
    this.edges.push(edge);
  }

  setStartNode(nodeId: string) {
    if (!this.nodes.has(nodeId)) {
      throw new Error(`Node ${nodeId} not found`);
    }
    this.startNode = nodeId;
  }

  async run(initialState: any = {}): Promise<any> {
    if (!this.startNode) {
      throw new Error('No start node set');
    }

    let currentNodeId = this.startNode;
    let state = { ...initialState };

    while (currentNodeId) {
      const node = this.nodes.get(currentNodeId);
      if (!node) break;

      // Execute node action
      state = await node.action(state);

      // Find next node
      const nextEdge = this.edges.find(edge => {
        if (edge.from !== currentNodeId) return false;
        if (edge.condition) return edge.condition(state);
        return true;
      });

      currentNodeId = nextEdge?.to || '';
    }

    return state;
  }

  compile() {
    return {
      invoke: (input: any) => this.run(input),
      stream: async function* (input: any) {
        // Stream implementation
        yield input;
      }
    };
  }
}