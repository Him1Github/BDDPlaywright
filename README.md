# Playwright BDD Framework

A TypeScript BDD framework that uses Cucumber to execute Gherkin scenarios and Playwright as the browser automation library. It does **not** use the Playwright Test runner.

## A. Project architecture

```text
features/              Gherkin feature files and tagged scenarios
step-definitions/      Cucumber steps that coordinate scenario actions
pages/                 Page Object Model classes and UI interactions
hooks/                 Per-scenario browser setup, screenshot capture, cleanup
config/                Runtime configuration and QA/UAT dotenv files
test-runner/           Cucumber CLI wrapper and HTML report orchestration
utils/                 Typed Cucumber World and HTML report generator
reports/               Generated Cucumber JSON and HTML reports
screenshots/            Image files captured when scenarios fail
```

- `features/login.feature` and `features/add-to-cart.feature` describe login, cart, and checkout behavior using Gherkin.
- `step-definitions/login.steps.ts` binds each `Given`, `When`, and `Then` to TypeScript code.
- `step-definitions/cart.steps.ts` and `step-definitions/add-to-cart.steps.ts` define the Cucumber cart and checkout steps.
- `pages/` contains the Page Object Model classes; selectors and browser interactions stay out of step definitions.
- `hooks/hooks.ts` launches a Playwright browser before each scenario, captures and attaches failure screenshots, and closes resources.
- `utils/world.ts` defines the scenario-scoped Cucumber World shared by steps and hooks.
- `config/config.ts` loads and validates the selected dotenv file and browser settings.
- `test-runner/runner.ts` invokes Cucumber and generates the standalone HTML report.
- `utils/generate-report.ts` renders features, scenarios, steps, status, duration, failures, and embedded screenshots.
- `cucumber.js` configures direct Cucumber CLI usage, including TypeScript step definitions.
- `playwright.config.ts` exposes browser settings for reference; it does not configure or invoke Playwright Test.

## B. Installation

From this directory:

```bash
npm install
```

## C. Install Playwright browsers

Install the browser used by default:

```bash
npx playwright install chromium
```

For Firefox or WebKit, install them with `npx playwright install firefox` or `npx playwright install webkit` and set `BROWSER` accordingly.

## D. Configure environment files

`TEST_ENV` selects `config/.env.qa` or `config/.env.uat`. It defaults to `qa`.

```bash
TEST_ENV=qa npm run test:bdd
TEST_ENV=uat npm run test:bdd
```

Each environment file defines `BASE_URL`, `USERNAME`, `PASSWORD`, `BROWSER`, `HEADLESS`, and `TIMEOUT`. The QA file is preconfigured for SauceDemo using the credentials supplied for this project. Replace the UAT values with your UAT endpoint and test account when available. Values explicitly set in the process environment take precedence over dotenv values.

## E. Execute all BDD tests

```bash
npm run test:bdd
```

All feature files under `features/` run. Cucumber continues to other scenarios after a scenario fails, and the runner returns a failing exit code if any scenario fails.

## F. Execute a specific feature

```bash
npm run test:bdd -- features/login.feature
```

## G. Execute a specific scenario or tag

Run a tagged scenario through the report-generating runner:

```bash
npm run test:bdd -- --tags "@smoke"
npm run test:bdd -- --tags "@regression"
```

Direct Cucumber CLI usage is also configured:

```bash
npx cucumber-js --tags "@smoke"
```

Direct CLI execution writes the Cucumber JSON report. Use the runner command above (or `npm run report` afterward) to create the HTML report.

## H. Run in headed mode

```bash
npm run test:bdd:headed
```

The `--headed` runner option sets `HEADLESS=false` for the Cucumber process. You can also set `HEADLESS=false` in an environment file or in the process environment.

## I. Generate the HTML report

The BDD runner generates both `reports/cucumber-report.json` and `reports/cucumber-report.html` after execution, including when scenarios fail:

```bash
npm run test:bdd:html
```

If JSON already exists and only the HTML needs rebuilding:

```bash
npm run report
```

The HTML report contains feature and scenario names, tags, individual step results, execution durations, failure messages, and embedded failure screenshots.

## J. Failure screenshots

After a failed scenario, the `After` hook takes a full-page screenshot into `screenshots/` and attaches the image to the Cucumber result. The report generator embeds that image in the HTML report. Browser resources are closed after each scenario, even when screenshot handling fails.

## K. End-to-end execution flow

1. Cucumber reads a feature and its Gherkin scenario.
2. Cucumber matches each step to a TypeScript step definition.
3. The step definition calls a method on `LoginPage`.
4. The page object uses Playwright's `Page` API to interact with the application.
5. Playwright's `Browser` owns a `BrowserContext`; the context isolates the scenario and creates its `Page`.
6. The browser sends the interactions to SauceDemo and returns results to the page object.
7. Cucumber records step outcomes and attachments; the runner converts its JSON output to HTML.

```text
Feature File
     ↓
Cucumber
     ↓
Step Definition
     ↓
Page Object
     ↓
Playwright
     ↓
Browser
     ↓
Application
     ↓
Cucumber Report
```

## Type-check

```bash
npm run typecheck
```

## GitHub Actions

The workflows in `.github/workflows/` run Cucumber directly with `npm run test:bdd`; they do not invoke `bddgen` or the Playwright Test runner. Add a repository Actions secret named `QA_ENV_FILE` containing the `config/.env.qa` key/value lines. The workflows install Chromium and upload the generated `reports/` and `screenshots/` as artifacts.
