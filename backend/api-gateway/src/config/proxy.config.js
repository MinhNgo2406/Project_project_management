const env = require('./environment');

const SERVICE_REGISTRY = {
  iam: {
    url: env.IAM_SERVICE_URL,
    pathRewrite: '/iam',
  },
  core: {
    url: env.CORE_SERVICE_URL,
    pathRewrite: '/core',
  },
  bff: {
    url: env.BFF_SERVICE_URL,
    pathRewrite: '/bff',
  },
};

module.exports = { SERVICE_REGISTRY };
