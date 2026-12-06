// Environment-specific values are loaded from config/.env.<TEST_ENV>.
import dotenv from 'dotenv';
import path from 'node:path';
import { chromium, firefox, webkit, type BrowserType } from 'playwright';

const testEnvironment = process.env.TEST_ENV ?? 'qa';
if (!['qa', 'uat'].includes(testEnvironment)) {
  throw new Error(`Unsupported TEST_ENV "${testEnvironment}". Choose "qa" or "uat".`);
}

const environmentPath = path.resolve(process.cwd(), 'config', `.env.${testEnvironment}`);
const dotenvResult = dotenv.config({ path: environmentPath });
if (dotenvResult.error) {
  throw new Error(`Could not load environment file "${environmentPath}": ${dotenvResult.error.message}`);
}

function requiredValue(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable ${name} in ${environmentPath}.`);
  }
  return value;
}

const baseUrl = requiredValue('BASE_URL');
try {
  new URL(baseUrl);
} catch {
  throw new Error(`BASE_URL must be a valid absolute URL; received "${baseUrl}".`);
}

const browserName = (process.env.BROWSER ?? 'chromium').toLowerCase();
const browsers: Record<string, BrowserType> = { chromium, firefox, webkit };
const selectedBrowser = browsers[browserName];
if (!selectedBrowser) {
  throw new Error(`Unsupported BROWSER "${browserName}". Choose chromium, firefox, or webkit.`);
}

const timeout = Number(process.env.TIMEOUT ?? '30000');
if (!Number.isInteger(timeout) || timeout <= 0) {
  throw new Error(`TIMEOUT must be a positive integer; received "${process.env.TIMEOUT}".`);
}

const headlessValue = (process.env.HEADLESS ?? 'true').toLowerCase();
if (!['true', 'false'].includes(headlessValue)) {
  throw new Error(`HEADLESS must be "true" or "false"; received "${headlessValue}".`);
}

export const appConfig = {
  baseUrl,
  username: requiredValue('USERNAME'),
  password: requiredValue('PASSWORD'),
  browserName,
  headless: headlessValue === 'true',
  timeout,
  testEnvironment,
};

export const browserType = selectedBrowser;
