// Defaults used by direct commands such as: npx cucumber-js --tags "@smoke"
module.exports = {
  default: {
    requireModule: ['ts-node/register'],
    require: ['step-definitions/**/*.ts', 'hooks/**/*.ts'],
    format: ['progress', 'json:reports/cucumber-report.json'],
  },
};
