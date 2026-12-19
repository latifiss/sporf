const https = require('https');

const url =
  'https://api.uniscore.cc/api/v1/football/event/mx7a61lrvdclwi4/incidents';

function fetchIncidents() {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        let data = '';

        if (res.statusCode < 200 || res.statusCode >= 300) {
          return reject(new Error(`Status Code: ${res.statusCode}`));
        }

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            resolve(parsed);
          } catch (err) {
            reject(err);
          }
        });
      })
      .on('error', (err) => {
        reject(err);
      });
  });
}

async function main() {
  try {
    const incidents = await fetchIncidents();
    console.log(JSON.stringify(incidents, null, 2));
  } catch (err) {
    console.error(err.message);
  }
}

main();
