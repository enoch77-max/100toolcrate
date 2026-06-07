import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sitemapPath = path.resolve(__dirname, '../sitemap.xml');
const BING_API_KEY = 'f2943486ffff48d496ba4a3b47f82438';
const SITE_URL = 'https://100toolcrate.com';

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

async function submitToBing() {
  console.log("Submitting to Bing Webmaster API...");
  
  const endpoint = `https://ssl.bing.com/webmaster/api.svc/json/SubmitUrlbatch?apikey=${BING_API_KEY}`;
  
  const urlsToSubmit = urls.slice(0, 100);
  
  const payload = {
    siteUrl: SITE_URL,
    urlList: urlsToSubmit
  };

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8'
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    
    if (response.ok && result.d) {
      console.log(`[Bing] Successfully submitted ${urls.length} URLs!`);
    } else if (response.ok) {
      // Sometimes it returns success in a different format
      console.log(`[Bing] Submission successful. Response:`, result);
    } else {
      console.error(`[Bing] Failed to submit URLs. HTTP Status: ${response.status}`, result);
    }
  } catch (error) {
    console.error(`[Bing] Error occurred during submission:`, error.message);
  }
}

submitToBing();
