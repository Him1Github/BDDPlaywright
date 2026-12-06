// Cucumber creates one World per scenario; it shares Playwright objects with steps and hooks.
import { World, setWorldConstructor } from '@cucumber/cucumber';
import type { Browser, BrowserContext, Page } from 'playwright';
import type { LoginPage } from '../pages/LoginPage';

export class BddWorld extends World {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;
  loginPage!: LoginPage;
}

setWorldConstructor(BddWorld);
