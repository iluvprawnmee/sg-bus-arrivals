// Jest global setup: ensure a fake account key exists before app modules load,
// so config validation passes and axios calls carry an AccountKey header.
process.env.LTA_ACCOUNT_KEY = 'test-account-key';
