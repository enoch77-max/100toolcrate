import fs from 'fs';
import path from 'path';
import { google } from 'googleapis';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to the service account key and sitemap
const keyPath = path.resolve(__dirname, '../service-account.json');
const sitemapPath = path.resolve(__dirname, '../sitemap.xml');

if (!fs.existsSync(keyPath)) {
  console.error("Error: service-account.json not found in root directory.");
  process.exit(1);
}

if (!fs.existsSync(sitemapPath)) {
  console.error("Error: sitemap.xml not found in root directory.");
  process.exit(1);
}

// Extract URLs from sitemap
const xmlContent = fs.readFileSync(sitemapPath, 'utf8');
const urlRegex = /<loc>(.*?)<\/loc>/g;
const urls = [];
let match;
while ((match = urlRegex.exec(xmlContent)) !== null) {
  urls.push(match[1]);
}

console.log(`Found ${urls.length} URLs in sitemap.xml`);

async function submitToGoogle() {
  console.log("Submitting to Google Indexing API...");
  
  // Set up authentication using the service account JSON
  const auth = new google.auth.GoogleAuth({
    keyFile: keyPath,
    scopes: ['https://www.googleapis.com/auth/indexing'],
  });

  const authClient = await auth.getClient();
  const indexing = google.indexing({ version: 'v3', auth: authClient });

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    try {
      await indexing.urlNotifications.publish({
        requestBody: {
          url: url,
          type: 'URL_UPDATED'
        }
      });
      console.log(`[Google] Success [${i+1}/${urls.length}]: ${url}`);
      successCount++;
    } catch (error) {
      console.error(`[Google] Failed to submit: ${url}`, error.message);
      failCount++;
    }
    // Wait slightly to respect API rate limits (Google allows around 100 requests / 100 seconds)
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log(`\nGoogle Indexing API Complete: ${successCount} Successful, ${failCount} Failed.`);
}

submitToGoogle();
