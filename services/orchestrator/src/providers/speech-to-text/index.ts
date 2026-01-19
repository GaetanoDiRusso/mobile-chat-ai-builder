import { config } from '../../config.js';
import { MockSpeechToTextProvider } from './mock.js';

/**
 * Speech-to-Text Provider Interface
 * 
 * Implement this interface to add support for different STT services.
 * 
 * Supported providers:
 * - mock: Returns placeholder text (for testing)
 * - whisper: OpenAI Whisper API (TODO)
 * - openai: OpenAI Audio API (TODO)
 */
export interface SpeechToTextProvider {
  /**
   * Provider name
   */
  name: string;

  /**
   * Transcribe audio from URL to text
   * @param audioUrl - URL to the audio file (e.g., from Telegram)
   * @returns Transcribed text
   */
  transcribe(audioUrl: string): Promise<string>;
}

/**
 * Get the configured speech-to-text provider
 */
export function getSpeechToTextProvider(): SpeechToTextProvider {
  switch (config.STT_PROVIDER) {
    case 'whisper':
      // TODO: Implement Whisper provider
      // return new WhisperProvider(config.OPENAI_API_KEY);
      throw new Error('Whisper provider not yet implemented. Use "mock" for testing.');
    
    case 'openai':
      // TODO: Implement OpenAI provider
      // return new OpenAISpeechToTextProvider(config.OPENAI_API_KEY);
      throw new Error('OpenAI STT provider not yet implemented. Use "mock" for testing.');
    
    case 'mock':
    default:
      return new MockSpeechToTextProvider();
  }
}

// Re-export types
export type { SpeechToTextProvider as STTProvider };

