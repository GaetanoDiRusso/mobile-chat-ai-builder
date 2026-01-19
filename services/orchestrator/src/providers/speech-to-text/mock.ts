import type { SpeechToTextProvider } from './index.js';
import { logger } from '../../utils/logger.js';

/**
 * Mock Speech-to-Text Provider
 * 
 * Returns placeholder text for testing purposes.
 * Replace with a real implementation (Whisper, OpenAI, etc.) for production.
 */
export class MockSpeechToTextProvider implements SpeechToTextProvider {
  name = 'mock';

  async transcribe(audioUrl: string): Promise<string> {
    logger.info(`[MockSTT] Transcribing audio from: ${audioUrl}`);
    
    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Return mock transcription
    const mockTranscriptions = [
      'Add a button to the homepage that shows a greeting',
      'Create a new page that displays system information',
      'Add dark mode support to the application',
      'Implement a simple counter component',
    ];

    const randomIndex = Math.floor(Math.random() * mockTranscriptions.length);
    const transcription = mockTranscriptions[randomIndex];

    logger.info(`[MockSTT] Transcription result: "${transcription}"`);
    
    return transcription;
  }
}

