const axios = require('axios');

class IntegrationService {
  async fetchDailyQuote() {
    try {
      const response = await axios.get('https://dummyjson.com/quotes/random', {
        timeout: 5000,
      });

      return {
        quote: response.data?.quote || 'Keep building real-time things.',
        author: response.data?.author || 'DropLive',
      };
    } catch (error) {
      return {
        quote: 'Consistency beats intensity in software engineering.',
        author: 'DropLive Fallback',
      };
    }
  }
}

module.exports = new IntegrationService();