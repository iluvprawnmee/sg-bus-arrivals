const app = require('./app');
const env = require('./config/env');

if (!env.ltaAccountKey) {
  console.error('Missing required environment variable: LTA_ACCOUNT_KEY');
  process.exit(1);
}

app.listen(env.port, () => {
  console.log(`Server listening on port ${env.port}`);
});
