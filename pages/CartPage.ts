import type { Locator, Page } from 'playwright';

export class CartPage {
  private readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.checkoutButton = page.locator('[data-test="checkout"]');
  }

  async verifyProductIsVisible(productName: string): Promise<void> {
    const product = this.page
      .locator('.cart_item')
      .filter({ has: this.page.getByText(productName, { exact: true }) });
    await product.waitFor({ state: 'visible' });
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
