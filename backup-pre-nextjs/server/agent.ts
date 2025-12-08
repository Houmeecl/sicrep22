import Anthropic from '@anthropic-ai/sdk';
import type { Express, Request, Response } from 'express';
import { logger } from './logger';

const agentLogger = logger.service('agent');

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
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

      agentLogger.info(`Chat request with ${conversationHistory.length} messages`);

      // Prepare messages for Anthropic API
      const anthropicMessages = conversationHistory.map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

      // Stream the agent response
      let fullResponse = '';

      try {
        const stream = await anthropic.messages.create({
          model: 'claude-sonnet-4-5-20250929',
          max_tokens: 4096,
          messages: anthropicMessages,
          stream: true,
        });

        for await (const event of stream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            const text = event.delta.text;
            fullResponse += text;

            // Send chunk to client
            res.write(`data: ${JSON.stringify({
              type: 'chunk',
              content: text
            })}\n\n`);
          } else if (event.type === 'message_stop') {
            // Send completion signal
            res.write(`data: ${JSON.stringify({
              type: 'done',
              fullContent: fullResponse
            })}\n\n`);
          }
        }
      } catch (streamError: any) {
        agentLogger.error('Stream error', streamError);
        res.write(`data: ${JSON.stringify({
          type: 'error',
          error: streamError.message
        })}\n\n`);
      }

      res.end();
    } catch (error: any) {
      agentLogger.error('Agent chat error', error);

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

  agentLogger.info('Agent routes registered');
}
