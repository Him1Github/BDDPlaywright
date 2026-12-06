// Build a standalone HTML report from Cucumber's JSON formatter output.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

interface CucumberStep {
  name?: string;
  result?: {
    status?: string;
    duration?: number;
    error_message?: string;
  };
  embeddings?: Array<{
    data?: string;
    mime_type?: string;
  }>;
}

interface CucumberScenario {
  name?: string;
  type?: string;
  tags?: Array<{ name?: string }>;
  steps?: CucumberStep[];
}

interface CucumberFeature {
  name?: string;
  uri?: string;
  elements?: CucumberScenario[];
}

const reportInput = path.resolve(process.cwd(), 'reports', 'cucumber-report.json');
const reportOutput = path.resolve(process.cwd(), 'reports', 'cucumber-report.html');

export async function generateHtmlReport(): Promise<void> {
  const content = await readFile(reportInput, 'utf8');
  const features = JSON.parse(content) as CucumberFeature[];
  const scenarios = features.flatMap((feature) =>
    (feature.elements ?? [])
      .filter((element) => element.type === 'scenario' || element.steps)
      .map((scenario) => ({ feature, scenario })),
  );
  const allSteps = scenarios.flatMap(({ scenario }) => scenario.steps ?? []);
  const failedCount = allSteps.filter((step) => step.result?.status === 'failed').length;
  const passedCount = allSteps.filter((step) => step.result?.status === 'passed').length;
  const totalDuration = allSteps.reduce((sum, step) => sum + (step.result?.duration ?? 0), 0);

  const scenarioHtml = scenarios
    .map(({ feature, scenario }) => {
      const steps = scenario.steps ?? [];
      const scenarioFailed = steps.some((step) => step.result?.status === 'failed');
      const scenarioStatus = scenarioFailed
        ? 'FAILED'
        : steps.every((step) => step.result?.status === 'passed')
          ? 'PASSED'
          : 'UNDEFINED / SKIPPED';
      const scenarioDuration = steps.reduce(
        (sum, step) => sum + (step.result?.duration ?? 0),
        0,
      );
      const tags = (scenario.tags ?? []).map((tag) => tag.name).filter(Boolean).join(' ');

      const stepHtml = steps
        .map((step) => {
          const result = step.result;
          const status = (result?.status ?? 'unknown').toUpperCase();
          const duration = formatDuration(result?.duration ?? 0);
          const failure = result?.error_message
            ? `<pre class="failure">${escapeHtml(result.error_message)}</pre>`
            : '';
          const screenshots = (step.embeddings ?? [])
            .filter((attachment) => attachment.mime_type?.startsWith('image/') && attachment.data)
            .map(
              (attachment) =>
                `<img class="screenshot" alt="Failure screenshot" src="data:${escapeHtml(
                  attachment.mime_type ?? 'image/png',
                )};base64,${attachment.data}">`,
            )
            .join('');

          return `<li class="step ${status.toLowerCase()}">
            <div><span class="badge">${escapeHtml(status)}</span>
              <span>${escapeHtml(step.name ?? '(unnamed step)')}</span>
              <span class="duration">${duration}</span>
            </div>${failure}${screenshots}
          </li>`;
        })
        .join('\n');

      return `<section class="scenario ${scenarioFailed ? 'failed' : 'passed'}">
        <h3>${escapeHtml(scenario.name ?? '(unnamed scenario)')}
          <span class="badge">${scenarioStatus}</span>
        </h3>
        <p class="meta">${escapeHtml(feature.name ?? '(unnamed feature)')}
          ${tags ? ` · ${escapeHtml(tags)}` : ''}
          · ${formatDuration(scenarioDuration)}
        </p>
        <ol>${stepHtml}</ol>
      </section>`;
    })
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Cucumber BDD Test Report</title>
  <style>
    :root { color-scheme: light; font-family: system-ui, sans-serif; color: #202124; }
    body { max-width: 1100px; margin: 2rem auto; padding: 0 1rem; }
    .summary, .scenario { border: 1px solid #dadce0; border-radius: 8px; padding: 1rem; margin: 1rem 0; }
    .summary { display: flex; flex-wrap: wrap; gap: 1.5rem; }
    .summary strong { display: block; font-size: 1.25rem; }
    .meta, .duration { color: #5f6368; font-size: .9rem; }
    ol { padding-left: 1.5rem; }
    .step { padding: .55rem 0; }
    .badge { display: inline-block; font-size: .75rem; font-weight: 700; margin-right: .4rem; }
    .passed .badge, .step.passed .badge { color: #137333; }
    .failed .badge, .step.failed .badge { color: #c5221f; }
    .step .duration { float: right; }
    .failure { white-space: pre-wrap; overflow-wrap: anywhere; color: #a50e0e; background: #fce8e6; padding: .75rem; }
    .screenshot { display: block; max-width: min(100%, 900px); border: 1px solid #dadce0; margin: .75rem 0; }
  </style>
</head>
<body>
  <h1>Cucumber BDD Test Report</h1>
  <div class="summary">
    <div><strong>${features.length}</strong> features</div>
    <div><strong>${scenarios.length}</strong> scenarios</div>
    <div><strong>${passedCount}</strong> passed steps</div>
    <div><strong>${failedCount}</strong> failed steps</div>
    <div><strong>${formatDuration(totalDuration)}</strong> total step duration</div>
  </div>
  ${scenarioHtml || '<p>No scenarios were reported.</p>'}
</body>
</html>`;

  await writeFile(reportOutput, html, 'utf8');
  console.log(`HTML report written to ${reportOutput}`);
}

function formatDuration(nanoseconds: number): string {
  return `${(nanoseconds / 1_000_000_000).toFixed(2)} s`;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });
}

if (require.main === module) {
  generateHtmlReport().catch((error: unknown) => {
    console.error('Could not generate the Cucumber HTML report:', error);
    process.exitCode = 1;
  });
}
