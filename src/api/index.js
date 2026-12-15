const serverless = require('../dist/serverless');
const handler = serverless.default || serverless;

module.exports = (req, res) => handler(req, res);
