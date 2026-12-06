// The Page Object Model keeps login selectors and browser interactions in one place.
import type { Locator, Page } from 'playwright';
import { appConfig } from '../config/config';

export class LoginPage {
  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly inventoryContainer: Locator;
  private readonly loginError: Locator;

  constructor(private readonly page: Page) {
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.inventoryContainer = page.locator('[data-test="inventory-container"]');
    this.loginError = page.locator('[data-test="error"]');
  }

  async navigateToLoginPage(): Promise<void> {
    await this.page.goto(appConfig.baseUrl, { timeout: appConfig.timeout });
  }

  async enterUsername(username: string): Promise<void> {
    await this.usernameInput.fill(username);
  }

  async enterPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async clickLogin(): Promise<void> {
    await this.loginButton.click();
  }

  async verifySuccessfulLogin(): Promise<void> {
    await this.page.waitForURL('**/inventory.html', { timeout: appConfig.timeout });
    await this.inventoryContainer.waitFor({
      state: 'visible',
      timeout: appConfig.timeout,
    });
  }

  async getLoginErrorMessage(): Promise<string> {
    await this.loginError.waitFor({ state: 'visible', timeout: appConfig.timeout });
    const message = (await this.loginError.innerText()).trim();

    if (!message) {
      throw new Error('The login error message was visible but contained no text.');
    }

    return message;
  }
}
