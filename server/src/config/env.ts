import path from 'node:path';

const parseList = (value: string | undefined): string[] => {
  return (value ?? '')
    .split(',')
    .map((item: string): string => item.trim())
    .filter(Boolean);
};

export const env = {
  appName: process.env.APP_NAME || 'go-dojo',
  port: Number(process.env.PORT ?? 3001),
  dataDir: path.resolve(process.cwd(), process.env.DATA_DIR ?? 'data'),
  corsOrigins: parseList(process.env.CORS_ORIGINS),
  isProduction: process.env.NODE_ENV === 'production',
} as const;
