// Cart step definitions use Cucumber's scenario World and page objects.
import assert from 'node:assert/strict';
import { Then, When } from '@cucumber/cucumber';
import { BddWorld } from '../utils/world';

When('I add {string} to the cart', async function (this: BddWorld, productName: string) {
  await this.inventoryPage.addProductToCart(productName);
});

Then('I see cart badge count as {string}', async function (this: BddWorld, count: string) {
  assert.equal(await this.inventoryPage.getCartBadgeCount(), count);
});

When('I open the cart', async function (this: BddWorld) {
  await this.inventoryPage.openCart();
});

Then('I see {string} in the cart', async function (this: BddWorld, productName: string) {
  await this.cartPage.verifyProductIsVisible(productName);
});
