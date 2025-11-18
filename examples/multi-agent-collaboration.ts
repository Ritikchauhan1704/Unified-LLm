import { Agent } from 'unified-llm';

export async function multiAgentCollaboration() {
  // Research Agent
  const researcher = new Agent({
    llm: {
      provider: 'openai',
      apiKey: process.env.OPENAI_API_KEY!,
      model: 'gpt-4',
    },
    systemPrompt: 'You are a research specialist. Gather and analyze information.'
  });

  // Writer Agent
  const writer = new Agent({
    llm: {
      provider: 'anthropic',
      apiKey: process.env.ANTHROPIC_API_KEY!,
      model: 'claude-3-5-sonnet-20241022',
    },
    systemPrompt: 'You are a writer. Create engaging content based on research.'
  });

  // Editor Agent
  const editor = new Agent({
    llm: {
      provider: 'gemini',
      apiKey: process.env.GEMINI_API_KEY!,
      model: 'gemini-pro',
    },
    systemPrompt: 'You are an editor. Review and improve written content.'
  });

  // Workflow
  const topic = 'The impact of AI on healthcare';
  
  const research = await researcher.run(`Research: ${topic}`);
  console.log('Research done:', research.substring(0, 100) + '...');
  
  const draft = await writer.run(`Write an article based on: ${research}`);
  console.log('Draft written:', draft.substring(0, 100) + '...');
  
  const final = await editor.run(`Edit and improve: ${draft}`);
  console.log('Final article:', final);
}