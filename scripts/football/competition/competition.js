const axios = require('axios');
const mongoose = require('mongoose');
const express = require('express');
const Competition = require('../../../models/football/competition/competition.model');

class CompetitionScraper {
  constructor(competitionId) {
    this.competitionId = competitionId;
    this.baseUrl = 'https://api.unik8s.com/api/v1/football/unique-tournament';
  }

  // Map the API response to your schema
  mapApiDataToSchema(apiData) {
    const tournament =
      apiData.data?.uniqueTournament || apiData.data?.tournament;

    if (!tournament) {
      throw new Error('No tournament data found in API response');
    }

    // Generate image URL based on slug or name (common pattern)
    const generateImageUrl = (slug) => {
      if (!slug) return ' ';
      return `https://api.unik8s.com/images/competitions/${slug}.png`;
    };

    // Get country info from category or country field
    const getCountryInfo = (tournament) => {
      const countryName =
        tournament.category?.name ||
        tournament.country?.name ||
        tournament.category?.category?.name ||
        ' ';

      // Map country names to alpha2 codes (you'll need to expand this)
      const countryAlpha2Map = {
        England: 'GB',
        Spain: 'ES',
        Italy: 'IT',
        Germany: 'DE',
        France: 'FR',
        Portugal: 'PT',
        Netherlands: 'NL',
        Brazil: 'BR',
        Argentina: 'AR',
        USA: 'US',
        // Add more mappings as needed
      };

      return {
        name: countryName,
        alpha2: countryAlpha2Map[countryName] || ' ',
      };
    };

    // Generate colors based on competition (you might want to customize this)
    const generateColors = (name) => {
      const colorMap = {
        'Premier League': {
          primary: '#3D195B',
          secondary: '#FFD700',
          text: '#FFFFFF',
        },
        'La Liga': {
          primary: '#FF0000',
          secondary: '#FFFF00',
          text: '#000000',
        },
        'Serie A': {
          primary: '#0066CC',
          secondary: '#FFFFFF',
          text: '#000000',
        },
        Bundesliga: {
          primary: '#DD0000',
          secondary: '#FFFFFF',
          text: '#000000',
        },
        'Ligue 1': {
          primary: '#1E90FF',
          secondary: '#FFFFFF',
          text: '#000000',
        },
        'Champions League': {
          primary: '#004D98',
          secondary: '#FFFFFF',
          text: '#FFFFFF',
        },
        'Europa League': {
          primary: '#FF8C00',
          secondary: '#FFFFFF',
          text: '#000000',
        },
        // Add more as needed
      };

      return (
        colorMap[name] || {
          primary: '#000000',
          secondary: '#FFFFFF',
          text: '#000000',
        }
      );
    };

    const countryInfo = getCountryInfo(tournament);
    const colors = generateColors(tournament.name);

    return {
      name: tournament.name || ' ',
      image_url: tournament.image_url || generateImageUrl(tournament.slug),
      slug: tournament.slug || ' ',
      competition_id: this.extractNumericId(tournament.id) || 0,
      country_name: countryInfo.name,
      country_alpha2: countryInfo.alpha2,
      sport_name: 'Football',
      sport_slug: 'football',
      primary_color: colors.primary,
      secondary_color: colors.secondary,
      text_color: colors.text,
    };
  }

  // Helper to extract numeric ID from string ID
  extractNumericId(id) {
    if (!id) return 0;
    // Try to extract numbers from the string
    const numbers = id.match(/\d+/g);
    return numbers ? parseInt(numbers.join('')) : 0;
  }

  // Fetch data from API
  async fetchData() {
    try {
      const url = `${this.baseUrl}/${this.competitionId}/`;
      console.log('Fetching from:', url);
      const response = await axios.get(url);

      if (response.data.code !== 1) {
        throw new Error(
          `API Error: ${response.data.message || 'Unknown error'}`
        );
      }

      return response.data;
    } catch (error) {
      console.error('Error fetching data:', error.message);
      throw error;
    }
  }

  // Save to MongoDB
  async saveToDatabase(mappedData) {
    try {
      // Connect to MongoDB if not already connected
      if (mongoose.connection.readyState === 0) {
        await mongoose.connect(
          process.env.MONGODB_URI || 'mongodb://localhost:27017/sportsdb',
          {
            useNewUrlParser: true,
            useUnifiedTopology: true,
          }
        );
      }

      // Check if competition already exists
      const existing = await Competition.findOne({
        competition_id: mappedData.competition_id,
      });

      if (existing) {
        console.log(
          `Competition with ID ${mappedData.competition_id} already exists. Updating...`
        );
        // Update existing document
        Object.assign(existing, mappedData);
        await existing.save();
        return { success: true, action: 'updated', data: existing };
      } else {
        // Create new document
        const competition = new Competition(mappedData);
        await competition.save();
        return { success: true, action: 'created', data: competition };
      }
    } catch (error) {
      console.error('Error saving to database:', error.message);
      throw error;
    }
  }

  // Just fetch and map without saving (for browser testing)
  async fetchAndMap() {
    try {
      const apiData = await this.fetchData();
      const mappedData = this.mapApiDataToSchema(apiData);
      return {
        success: true,
        apiData: apiData,
        mappedData: mappedData,
        schema: Competition.schema.obj,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Main execution method
  async scrapeAndSave() {
    try {
      console.log(`Fetching data for competition ID: ${this.competitionId}`);

      // 1. Fetch data from API
      const apiData = await this.fetchData();

      // 2. Map to your schema
      const mappedData = this.mapApiDataToSchema(apiData);
      console.log('Mapped data:', JSON.stringify(mappedData, null, 2));

      // 3. Save to database
      const result = await this.saveToDatabase(mappedData);

      console.log(
        `Successfully ${result.action} competition: ${result.data.name}`
      );
      return result;
    } catch (error) {
      console.error('Scraping and saving failed:', error.message);
      throw error;
    }
  }
}

// Browser testing server
class BrowserTestServer {
  constructor(port = 3000) {
    this.app = express();
    this.port = port;
    this.setupRoutes();
  }

  setupRoutes() {
    this.app.use(express.static('public'));

    // API endpoint to test scraping
    this.app.get('/api/scrape/:competitionId', async (req, res) => {
      try {
        const { competitionId } = req.params;
        const scraper = new CompetitionScraper(competitionId);
        const result = await scraper.fetchAndMap();

        res.json({
          competitionId,
          timestamp: new Date().toISOString(),
          ...result,
        });
      } catch (error) {
        res.status(500).json({
          error: error.message,
          competitionId: req.params.competitionId,
        });
      }
    });

    // Endpoint to save to database
    this.app.get('/api/save/:competitionId', async (req, res) => {
      try {
        const { competitionId } = req.params;
        const scraper = new CompetitionScraper(competitionId);
        const result = await scraper.scrapeAndSave();

        res.json({
          success: true,
          message: `Successfully ${result.action} competition`,
          data: result.data,
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message,
        });
      }
    });

    // Home page
    this.app.get('/', (req, res) => {
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Competition Scraper Test</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
            .container { background: #f5f5f5; padding: 20px; border-radius: 8px; }
            input, button { padding: 10px; margin: 5px; }
            .result { background: white; padding: 15px; margin-top: 20px; border-radius: 5px; }
            pre { background: #333; color: white; padding: 10px; overflow-x: auto; }
            .tabs { display: flex; margin-bottom: 10px; }
            .tab { padding: 10px; cursor: pointer; border: 1px solid #ccc; }
            .tab.active { background: #007bff; color: white; }
            .tab-content { display: none; }
            .tab-content.active { display: block; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Competition Scraper Test</h1>
            <p>Enter a competition ID to test the scraper:</p>
            <input type="text" id="competitionId" placeholder="e.g., o014smco12u2ln0" value="o014smco12u2ln0">
            
            <div class="tabs">
              <div class="tab active" onclick="switchTab('test')">Test Scrape</div>
              <div class="tab" onclick="switchTab('save')">Save to DB</div>
            </div>
            
            <div id="test-tab" class="tab-content active">
              <button onclick="testScrape()">Test Scrape</button>
              <p>This will fetch and map data without saving to database.</p>
            </div>
            
            <div id="save-tab" class="tab-content">
              <button onclick="saveToDB()">Save to Database</button>
              <p>This will fetch, map, and save to MongoDB.</p>
            </div>
            
            <div id="result" class="result"></div>
          </div>
          
          <script>
            function switchTab(tab) {
              document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
              document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
              
              document.querySelector(\`.tab[onclick*="\${tab}"]\`).classList.add('active');
              document.getElementById(\`\${tab}-tab\`).classList.add('active');
            }
            
            async function testScrape() {
              const competitionId = document.getElementById('competitionId').value;
              const resultDiv = document.getElementById('result');
              resultDiv.innerHTML = '<p>Fetching data...</p>';
              
              try {
                const response = await fetch(\`/api/scrape/\${competitionId}\`);
                const data = await response.json();
                
                if (data.success) {
                  resultDiv.innerHTML = \`
                    <h3>Success!</h3>
                    <p><strong>Competition ID:</strong> \${data.competitionId}</p>
                    <p><strong>API Response:</strong></p>
                    <pre>\${JSON.stringify(data.apiData, null, 2)}</pre>
                    <p><strong>Mapped Data (for your schema):</strong></p>
                    <pre>\${JSON.stringify(data.mappedData, null, 2)}</pre>
                    <p><strong>Schema Structure:</strong></p>
                    <pre>\${JSON.stringify(data.schema, null, 2)}</pre>
                  \`;
                } else {
                  resultDiv.innerHTML = \`<p style="color: red;">Error: \${data.error}</p>\`;
                }
              } catch (error) {
                resultDiv.innerHTML = \`<p style="color: red;">Error: \${error.message}</p>\`;
              }
            }
            
            async function saveToDB() {
              const competitionId = document.getElementById('competitionId').value;
              const resultDiv = document.getElementById('result');
              resultDiv.innerHTML = '<p>Saving to database...</p>';
              
              try {
                const response = await fetch(\`/api/save/\${competitionId}\`);
                const data = await response.json();
                
                if (data.success) {
                  resultDiv.innerHTML = \`
                    <h3>Success!</h3>
                    <p>\${data.message}</p>
                    <p><strong>Saved Data:</strong></p>
                    <pre>\${JSON.stringify(data.data, null, 2)}</pre>
                  \`;
                } else {
                  resultDiv.innerHTML = \`<p style="color: red;">Error: \${data.error}</p>\`;
                }
              } catch (error) {
                resultDiv.innerHTML = \`<p style="color: red;">Error: \${error.message}</p>\`;
              }
            }
          </script>
        </body>
        </html>
      `);
    });
  }

  start() {
    this.app.listen(this.port, () => {
      console.log(
        `Browser test server running at http://localhost:${this.port}`
      );
      console.log(
        `Test endpoint: http://localhost:${this.port}/api/scrape/:competitionId`
      );
      console.log(
        `Save endpoint: http://localhost:${this.port}/api/save/:competitionId`
      );
    });
  }
}

// Command line usage
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error('Please provide a competition ID or --server');
    console.log('Usage: node script.js <competition_id>');
    console.log('       node script.js --server [port]');
    console.log('Examples:');
    console.log('  node script.js o014smco12u2ln0');
    console.log('  node script.js --server');
    console.log('  node script.js --server 3001');
    process.exit(1);
  }

  if (args[0] === '--server') {
    const port = args[1] || 3000;
    const server = new BrowserTestServer(parseInt(port));
    server.start();
  } else {
    const competitionId = args[0];
    const scraper = new CompetitionScraper(competitionId);

    scraper
      .scrapeAndSave()
      .then((result) => {
        console.log('Operation completed successfully');
        process.exit(0);
      })
      .catch((error) => {
        console.error('Operation failed:', error);
        process.exit(1);
      });
  }
}

// Export for use as module
module.exports = { CompetitionScraper, BrowserTestServer, Competition };
