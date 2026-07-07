require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  ltaAccountKey: process.env.LTA_ACCOUNT_KEY,
  ltaBaseUrl: 'https://datamall2.mytransport.sg/ltaodataservice',
};
