// Shared browser settings only; Cucumber remains the scenario runner.
import { appConfig } from './config/config';

const playwrightConfig = {
  browserName: appConfig.browserName,
  headless: appConfig.headless,
  timeout: appConfig.timeout,
};

export default playwrightConfig;
