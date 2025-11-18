import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { LLMConfig, Message } from './types';

export class UnifiedLLM {
  private config: LLMConfig;
  private client: any;

  constructor(config: LLMConfig) {
    this.config = config;
    this.initializeClient();
  }

  private initializeClient() {
    switch (this.config.provider) {
      case 'openai':
      case 'groq':
        this.client = new OpenAI({
          apiKey: this.config.apiKey,
          baseURL: this.config.provider === 'groq' 
            ? 'https://api.groq.com/openai/v1'
            : undefined
        });
        break;
      case 'anthropic':
        this.client = new Anthropic({ apiKey: this.config.apiKey });
        break;
      case 'gemini':
        this.client = new GoogleGenerativeAI(this.config.apiKey);
        break;
      default:
        throw new Error(`Unsupported provider: ${this.config.provider}`);
    }
  }

  async chat(messages: Message[], tools?: any[]): Promise<any> {
    switch (this.config.provider) {
      case 'openai':
      case 'groq':
        return this.chatOpenAI(messages, tools);
      case 'anthropic':
        return this.chatAnthropic(messages, tools);
      case 'gemini':
        return this.chatGemini(messages, tools);
      default:
        throw new Error(`Unsupported provider: ${this.config.provider}`);
    }
  }

  private async chatOpenAI(messages: Message[], tools?: any[]) {
    const params: any = {
      model: this.config.model,
      messages,
      temperature: this.config.temperature ?? 0.7,
      max_tokens: this.config.maxTokens,
    };

    if (tools && tools.length > 0) {
      params.tools = tools.map(t => ({
        type: 'function',
        function: {
          name: t.name,
          description: t.description,
          parameters: t.parameters
        }
      }));
    }

    const response = await this.client.chat.completions.create(params);
    return response.choices[0];
  }

  private async chatAnthropic(messages: Message[], tools?: any[]) {
    const systemMessage = messages.find(m => m.role === 'system');
    const userMessages = messages.filter(m => m.role !== 'system');

    const params: any = {
      model: this.config.model,
      max_tokens: this.config.maxTokens ?? 1024,
      messages: userMessages,
      temperature: this.config.temperature ?? 0.7,
    };

    if (systemMessage) {
      params.system = systemMessage.content;
    }

    if (tools && tools.length > 0) {
      params.tools = tools.map(t => ({
        name: t.name,
        description: t.description,
        input_schema: t.parameters
      }));
    }

    const response = await this.client.messages.create(params);
    return response;
  }

  private async chatGemini(messages: Message[], tools?: any[]) {
    const model = this.client.getGenerativeModel({ model: this.config.model });
    
    const chat = model.startChat({
      history: messages.slice(0, -1).map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }))
    });

    const lastMessage = messages[messages.length - 1];
    const result = await chat.sendMessage(lastMessage.content);
    return result.response;
  }

  async stream(messages: Message[], onChunk: (chunk: string) => void) {
    switch (this.config.provider) {
      case 'openai':
      case 'groq':
        return this.streamOpenAI(messages, onChunk);
      case 'anthropic':
        return this.streamAnthropic(messages, onChunk);
      default:
        throw new Error(`Streaming not supported for ${this.config.provider}`);
    }
  }

  private async streamOpenAI(messages: Message[], onChunk: (chunk: string) => void) {
    const stream = await this.client.chat.completions.create({
      model: this.config.model,
      messages,
      temperature: this.config.temperature ?? 0.7,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) onChunk(content);
    }
  }

  private async streamAnthropic(messages: Message[], onChunk: (chunk: string) => void) {
    const systemMessage = messages.find(m => m.role === 'system');
    const userMessages = messages.filter(m => m.role !== 'system');

    const stream = await this.client.messages.create({
      model: this.config.model,
      max_tokens: this.config.maxTokens ?? 1024,
      messages: userMessages,
      system: systemMessage?.content,
      stream: true,
    });

    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
        onChunk(chunk.delta.text);
      }
    }
  }
}
