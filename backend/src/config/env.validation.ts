type Env = Record<string, string | undefined>;

const REQUIRED_VARS = ['JWT_SECRET', 'TELEGRAM_BOT_TOKEN'] as const;
const OPTIONAL_NUMBER_VARS = [
  'PORT',
  'BACKEND_PORT',
  'TELEGRAM_INIT_DATA_TTL_SEC',
  'RATE_LIMIT_WINDOW_MS',
  'RATE_LIMIT_MAX',
] as const;

export function validateEnv(config: Env): Env {
  for (const key of REQUIRED_VARS) {
    if (!config[key] || config[key]?.trim() === '') {
      throw new Error(`Environment variable ${key} is required`);
    }
  }

  for (const key of OPTIONAL_NUMBER_VARS) {
    const value = config[key];
    if (value && Number.isNaN(Number(value))) {
      throw new Error(`Environment variable ${key} must be a number`);
    }
  }

  return config;
}
