import { Context, NarrowedContext } from 'telegraf';
import { Message, Update } from 'telegraf/types';

type TextMessageContext = NarrowedContext<Context, Update.MessageUpdate<Message.TextMessage>>;

export async function handleHelpCommand(ctx: TextMessageContext): Promise<void> {
  const helpMessage = `
🤖 **Chat AI Builder Bot**

Build features by chatting! I'll create code, open PRs, and deploy automatically.

**Commands:**

📝 \`/new <description>\`
Create a new feature. Be specific!
Example: \`/new Add a counter button on the home page\`

📊 \`/status\`
Check recent workflow runs and open PRs.

❓ \`/help\`
Show this help message.

**How it works:**

1️⃣ Send \`/new\` with a feature description
2️⃣ AI agent creates a branch and implements the feature
3️⃣ Agent runs tests and opens a Pull Request
4️⃣ You receive the PR link + preview URL
5️⃣ Review, approve, and merge!

**Tips:**
• Be specific about what you want
• Include UI details (colors, positions, etc.)
• Mention which page/component to modify
• Voice notes are supported! 🎤

**Example requests:**
• \`/new Add a dark mode toggle in the header\`
• \`/new Create a /about page with team info\`
• \`/new Add a health check endpoint that returns JSON\`
`;

  await ctx.reply(helpMessage, { parse_mode: 'Markdown' });
}

