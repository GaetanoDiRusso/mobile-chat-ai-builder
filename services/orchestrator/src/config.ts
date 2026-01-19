import { z } from 'zod';

const envSchema = z.object({
  // Server configuration
  PORT: z.coerce.number().default(3001),
  HOST: z.string().default('0.0.0.0'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

  // Telegram configuration
  TELEGRAM_BOT_TOKEN: z.string().min(1, 'TELEGRAM_BOT_TOKEN is required'),
  TELEGRAM_ALLOWED_USER_IDS: z.string().transform((val) => 
    val.split(',').map((id) => id.trim()).filter(Boolean)
  ),
  TELEGRAM_WEBHOOK_URL: z.string().url().optional(),
  TELEGRAM_ADMIN_PIN: z.string().optional(),

  // GitHub configuration
  GITHUB_REPO: z.string().regex(/^[\w-]+\/[\w-]+$/, 'GITHUB_REPO must be in format owner/repo'),
  GITHUB_TOKEN: z.string().min(1, 'GITHUB_TOKEN is required'),
  GITHUB_DEFAULT_BRANCH: z.string().default('main'),
  GITHUB_STAGING_BRANCH: z.string().default('staging'),

  // Optional: Speech-to-text configuration
  STT_PROVIDER: z.enum(['mock', 'whisper', 'openai']).default('mock'),
  OPENAI_API_KEY: z.string().optional(),
});

type EnvConfig = z.infer<typeof envSchema>;

function loadConfig(): EnvConfig {
  const result = envSchema.safeParse(process.env);
  
  if (!result.success) {
    console.error('❌ Invalid environment configuration:');
    result.error.errors.forEach((error) => {
      console.error(`  - ${error.path.join('.')}: ${error.message}`);
    });
    
    // Return partial config for validation function
    return {} as EnvConfig;
  }
  
  return result.data;
}

export const config = loadConfig();

export function validateConfig(): string[] {
  const errors: string[] = [];
  const result = envSchema.safeParse(process.env);
  
  if (!result.success) {
    result.error.errors.forEach((error) => {
      errors.push(`${error.path.join('.')}: ${error.message}`);
    });
  }
  
  return errors;
}

export function isAllowedUser(userId: number): boolean {
  // If no allowed users configured, deny all
  if (!config.TELEGRAM_ALLOWED_USER_IDS || config.TELEGRAM_ALLOWED_USER_IDS.length === 0) {
    return false;
  }
  
  return config.TELEGRAM_ALLOWED_USER_IDS.includes(userId.toString());
}

export function verifyPin(pin: string): boolean {
  if (!config.TELEGRAM_ADMIN_PIN) {
    return true; // No PIN configured, allow
  }
  return pin === config.TELEGRAM_ADMIN_PIN;
}

