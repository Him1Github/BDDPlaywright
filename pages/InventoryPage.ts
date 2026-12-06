import type { Locator, Page } from 'playwright';

export class InventoryPage {
  private readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.cartLink = page.locator('.shopping_cart_link');
  }

  async addProductToCart(productName: string): Promise<void> {
    const product = this.page
      .locator('.inventory_item')
      .filter({ has: this.page.getByText(productName, { exact: true }) });
    await product.getByRole('button', { name: 'Add to cart' }).click();
  }

  async getCartBadgeCount(): Promise<string> {
    const badge = this.page.locator('.shopping_cart_badge');
    await badge.waitFor({ state: 'visible' });
    return (await badge.innerText()).trim();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
