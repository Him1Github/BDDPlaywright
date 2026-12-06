// The Cucumber CLI runs scenarios; this wrapper also guarantees an HTML report is generated.
import { spawnSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { generateHtmlReport } from '../utils/generate-report';

async function run(): Promise<void> {
  const suppliedArguments = process.argv.slice(2);
  const headed = suppliedArguments.includes('--headed');
  const cucumberArguments = suppliedArguments.filter((argument) => argument !== '--headed');
  const hasFeaturePath = cucumberArguments.some(
    (argument) => argument.endsWith('.feature') || argument.startsWith('features/'),
  );

  await Promise.all([
    mkdir(path.resolve(process.cwd(), 'reports'), { recursive: true }),
    mkdir(path.resolve(process.cwd(), 'screenshots'), { recursive: true }),
  ]);

  const cucumberCli = path.resolve(
    process.cwd(),
    'node_modules',
    '@cucumber',
    'cucumber',
    'bin',
    'cucumber.js',
  );
  const defaultArguments = [
    '--require-module',
    'ts-node/register',
    '--require',
    'step-definitions/**/*.ts',
    '--require',
    'hooks/**/*.ts',
    '--format',
    'json:reports/cucumber-report.json',
    '--format',
    'progress',
  ];

  const child = spawnSync(
    process.execPath,
    [
      cucumberCli,
      ...defaultArguments,
      ...(hasFeaturePath ? [] : ['features/**/*.feature']),
      ...cucumberArguments,
    ],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        ...(headed ? { HEADLESS: 'false' } : {}),
      },
      stdio: 'inherit',
    },
  );

  if (child.error) {
    throw child.error;
  }

  let reportError: unknown;
  try {
    await generateHtmlReport();
  } catch (error) {
    reportError = error;
    console.error('Cucumber finished, but HTML report generation failed:', error);
  }

  if (child.status !== 0) {
    process.exitCode = child.status ?? 1;
  } else if (child.signal) {
    process.exitCode = 1;
  } else if (reportError) {
    process.exitCode = 1;
  }
}

run().catch((error: unknown) => {
  console.error('BDD test runner failed:', error);
  process.exitCode = 1;
});
