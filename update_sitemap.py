import re
from datetime import datetime

with open('sitemap.xml', 'r') as f:
    xml = f.read()

# Replace all lastmod dates with today's date
today = datetime.now().strftime('%Y-%m-%d')
xml = re.sub(r'<lastmod>[0-9]{4}-[0-9]{2}-[0-9]{2}</lastmod>', f'<lastmod>{today}</lastmod>', xml)

# Add new alternative URLs
new_urls = """
  <url><loc>https://100toolcrate.com/alternatives/smallseotools-alternative</loc><changefreq>monthly</changefreq><priority>0.8</priority><lastmod>{today}</lastmod></url>
  <url><loc>https://100toolcrate.com/alternatives/ilovepdf-alternative</loc><changefreq>monthly</changefreq><priority>0.8</priority><lastmod>{today}</lastmod></url>
  <url><loc>https://100toolcrate.com/alternatives/tinywow-alternative</loc><changefreq>monthly</changefreq><priority>0.8</priority><lastmod>{today}</lastmod></url>
  <url><loc>https://100toolcrate.com/alternatives/10015-io-alternative</loc><changefreq>monthly</changefreq><priority>0.8</priority><lastmod>{today}</lastmod></url>
  <url><loc>https://100toolcrate.com/alternatives/duplichecker-alternative</loc><changefreq>monthly</changefreq><priority>0.8</priority><lastmod>{today}</lastmod></url>
</urlset>
""".format(today=today)

xml = xml.replace('</urlset>', new_urls)

with open('sitemap.xml', 'w') as f:
    f.write(xml)

print("Updated sitemap.xml with new dates and alternative URLs")
