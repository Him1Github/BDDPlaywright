// Checkout steps stay independent of selectors and browser API details.
import { Then, When } from '@cucumber/cucumber';
import { BddWorld } from '../utils/world';

When('I proceed to checkout', async function (this: BddWorld) {
  await this.inventoryPage.openCart();
  await this.cartPage.proceedToCheckout();
});

When(
  'I fill in checkout information with {string} {string} {string}',
  async function (
    this: BddWorld,
    firstName: string,
    lastName: string,
    postalCode: string,
  ) {
    await this.checkoutPage.fillInformation(firstName, lastName, postalCode);
  },
);

When('I finish the checkout', async function (this: BddWorld) {
  await this.checkoutPage.finishOrder();
});

Then('I see the order confirmation page', async function (this: BddWorld) {
  await this.checkoutPage.verifyOrderConfirmation();
});