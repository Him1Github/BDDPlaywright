// Step definitions connect Gherkin language to reusable page-object behavior.
import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { appConfig } from '../config/config';
import { BddWorld } from '../utils/world';

Given('I navigate to the login page', async function (this: BddWorld) {
  await this.loginPage.navigateToLoginPage();
});

Given('I navigate to the login view', async function (this: BddWorld) {
  await this.loginPage.navigateToLoginPage();
});

When(
  'I execute login with {string} and {string}',
  async function (this: BddWorld, username: string, password: string) {
    await this.loginPage.enterUsername(username);
    await this.loginPage.enterPassword(password);
    await this.loginPage.clickLogin();
  },
);

When('I enter valid username and password', async function (this: BddWorld) {
  await this.loginPage.enterUsername(appConfig.username);
  await this.loginPage.enterPassword(appConfig.password);
});

When('I enter invalid username and password', async function (this: BddWorld) {
  await this.loginPage.enterUsername(appConfig.username);
  await this.loginPage.enterPassword(`${appConfig.password}-invalid`);
});

When('I click the login button', async function (this: BddWorld) {
  await this.loginPage.clickLogin();
});

Then('I should be successfully logged in', async function (this: BddWorld) {
  await this.loginPage.verifySuccessfulLogin();
});

Then('I should see a login error message', async function (this: BddWorld) {
  const errorMessage = await this.loginPage.getLoginErrorMessage();
  assert.match(errorMessage, /do not match|locked out|problem/i);
});

Then('I see the authentication error message', async function (this: BddWorld) {
  const errorMessage = await this.loginPage.getLoginErrorMessage();
  assert.match(errorMessage, /locked out/i);
});
