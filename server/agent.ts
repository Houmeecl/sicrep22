import { Agent } from '@anthropic-ai/claude-agent-sdk';
import type { Express, Request, Response } from 'express';
import { log } from './logger';

// Initialize Claude Agent
const agent = new Agent({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
  model: 'claude-sonnet-4-5-20250929',
});

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export function setupAgentRoutes(app: Express) {
  // Chat endpoint with streaming support
  app.post('/api/agent/chat', async (req: Request, res: Response) => {
    try {
      const { messages, message } = req.body as {
        messages?: ChatMessage[],
        message?: string
      };

      if (!message && (!messages || messages.length === 0)) {
        return res.status(400).json({ error: 'Message or messages array is required' });
      }

      // Set headers for SSE (Server-Sent Events)
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      // Build conversation history
      const conversationHistory: ChatMessage[] = messages || [];

      // Add current message if provided
      if (message) {
        conversationHistory.push({ role: 'user', content: message });
      }

      log(`Agent chat request with ${conversationHistory.length} messages`);

      // Get the latest user message
      const lastUserMessage = conversationHistory
        .filter(m => m.role === 'user')
        .pop()?.content || '';

      if (!lastUserMessage) {
        res.write(`data: ${JSON.stringify({ error: 'No user message found' })}\n\n`);
        return res.end();
      }

      // Stream the agent response
      let fullResponse = '';

      try {
        const stream = await agent.chat(lastUserMessage, {
          stream: true,
          conversationHistory: conversationHistory.slice(0, -1).map(msg => ({
            role: msg.role,
            content: msg.content,
          })),
        });

        for await (const chunk of stream) {
          if (chunk.type === 'content_block_delta') {
            const text = chunk.delta?.text || '';
            fullResponse += text;

            // Send chunk to client
            res.write(`data: ${JSON.stringify({
              type: 'chunk',
              content: text
            })}\n\n`);
          } else if (chunk.type === 'message_stop') {
            // Send completion signal
            res.write(`data: ${JSON.stringify({
              type: 'done',
              fullContent: fullResponse
            })}\n\n`);
          }
        }
      } catch (streamError: any) {
        log(`Stream error: ${streamError.message}`);
        res.write(`data: ${JSON.stringify({
          type: 'error',
          error: streamError.message
        })}\n\n`);
      }

      res.end();
    } catch (error: any) {
      log(`Agent chat error: ${error.message}`);

      // If headers not sent, send JSON error
      if (!res.headersSent) {
        res.status(500).json({ error: error.message || 'Failed to process chat' });
      } else {
        // If streaming already started, send error via SSE
        res.write(`data: ${JSON.stringify({
          type: 'error',
          error: error.message || 'Failed to process chat'
        })}\n\n`);
        res.end();
      }
    }
  });

  // Health check endpoint
  app.get('/api/agent/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      hasApiKey: !!process.env.ANTHROPIC_API_KEY,
      model: 'claude-sonnet-4-5-20250929'
    });
  });

  log('Agent routes registered');
}
