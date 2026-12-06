// Hooks provide per-scenario browser setup, failure evidence, and resource cleanup.
import { After, Before, setDefaultTimeout, Status } from '@cucumber/cucumber';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { browserType, appConfig } from '../config/config';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { BddWorld } from '../utils/world';

setDefaultTimeout(appConfig.timeout);

Before(async function (this: BddWorld) {
  // The Browser is the launched automation process for the selected browser engine.
  this.browser = await browserType.launch({ headless: appConfig.headless });
  // A BrowserContext isolates cookies and storage for this scenario.
  this.context = await this.browser.newContext();
  // A Page is the browser tab that the page object uses to interact with the app.
  this.page = await this.context.newPage();
  this.loginPage = new LoginPage(this.page);
  this.inventoryPage = new InventoryPage(this.page);
  this.cartPage = new CartPage(this.page);
  this.checkoutPage = new CheckoutPage(this.page);
});

After(async function (this: BddWorld, { pickle, result }) {
  const errors: Error[] = [];

  if (result?.status === Status.FAILED && this.page && !this.page.isClosed()) {
    try {
      const screenshotDirectory = path.resolve(process.cwd(), 'screenshots');
      await mkdir(screenshotDirectory, { recursive: true });

      const safeScenarioName = pickle.name
        .replace(/[^a-z0-9-_]+/gi, '-')
        .replace(/^-|-$/g, '')
        .toLowerCase();
      const screenshotPath = path.join(
        screenshotDirectory,
        `${safeScenarioName || 'failed-scenario'}-${Date.now()}.png`,
      );
      const screenshot = await this.page.screenshot({ path: screenshotPath, fullPage: true });
      await this.attach(screenshot, 'image/png');
    } catch (error) {
      errors.push(asError('Failed to capture or attach the scenario screenshot', error));
    }
  }

  for (const [resourceName, close] of [
    ['page', () => this.page?.close()],
    ['browser context', () => this.context?.close()],
    ['browser', () => this.browser?.close()],
  ] as const) {
    try {
      await close();
    } catch (error) {
      errors.push(asError(`Failed to close ${resourceName}`, error));
    }
  }

  if (errors.length > 0) {
    throw new Error(errors.map((error) => error.message).join('\n'));
  }
});

function asError(message: string, cause: unknown): Error {
  const detail = cause instanceof Error ? cause.message : String(cause);
  return new Error(`${message}: ${detail}`);
}
