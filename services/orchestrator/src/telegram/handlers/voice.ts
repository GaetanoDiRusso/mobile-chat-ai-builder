import { Context, NarrowedContext } from 'telegraf';
import { Message, Update } from 'telegraf/types';
import { getSpeechToTextProvider } from '../../providers/speech-to-text/index.js';
import { logger } from '../../utils/logger.js';

type VoiceMessageContext = NarrowedContext<Context, Update.MessageUpdate<Message.VoiceMessage>>;

export async function handleVoiceMessage(ctx: VoiceMessageContext): Promise<void> {
  const voice = ctx.message.voice;
  
  logger.info(`Received voice message: ${voice.duration}s, ${voice.file_size} bytes`);

  // Send processing message
  const processingMessage = await ctx.reply('🎤 Processing voice message...');

  try {
    // Get file URL from Telegram
    const fileLink = await ctx.telegram.getFileLink(voice.file_id);
    
    // Get the appropriate STT provider
    const sttProvider = getSpeechToTextProvider();
    
    // Transcribe the voice message
    const transcription = await sttProvider.transcribe(fileLink.href);

    if (!transcription || transcription.trim().length === 0) {
      await ctx.telegram.editMessageText(
        ctx.chat.id,
        processingMessage.message_id,
        undefined,
        '❌ Could not transcribe the voice message. Please try again or type your request.'
      );
      return;
    }

    // Show transcription
    await ctx.telegram.editMessageText(
      ctx.chat.id,
      processingMessage.message_id,
      undefined,
      `🎤 **Transcription:**\n\n"${transcription}"\n\n` +
      'To proceed with this request, reply with:\n' +
      `\`/new ${transcription}\``,
      { parse_mode: 'Markdown' }
    );
  } catch (error) {
    logger.error('Failed to process voice message:', error);
    
    await ctx.telegram.editMessageText(
      ctx.chat.id,
      processingMessage.message_id,
      undefined,
      '❌ Failed to process voice message.\n\n' +
      `Error: ${error instanceof Error ? error.message : 'Unknown error'}\n\n` +
      'Please type your request instead.'
    );
  }
}

