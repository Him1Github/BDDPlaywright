// Defaults used by direct commands such as: npx cucumber-js --tags "@smoke"
module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    requireModule: ['ts-node/register'],
    require: ['step-definitions/**/*.ts', 'hooks/**/*.ts'],
    format: ['progress', 'json:reports/cucumber-report.json'],
  },
};
