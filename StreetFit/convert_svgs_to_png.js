const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const ARTIFACTS_DIR = 'C:/Users/zeyad/.gemini/antigravity/brain/a45e75b7-2ddc-4870-943c-06bcda270ba2';

async function convertSvgToPng(svgPath, pngPath, scale = 2) {
  const svgContent = fs.readFileSync(svgPath, 'utf8');
  
  // Extract width and height from SVG
  const widthMatch = svgContent.match(/width="(\d+)"/);
  const heightMatch = svgContent.match(/height="(\d+)"/);
  const width = widthMatch ? parseInt(widthMatch[1]) : 1200;
  const height = heightMatch ? parseInt(heightMatch[1]) : 900;

  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  await page.setViewport({
    width: width,
    height: height,
    deviceScaleFactor: scale,
  });

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * { margin: 0; padding: 0; }
        body { 
          width: ${width}px; 
          height: ${height}px; 
          overflow: hidden;
          background: white;
        }
        svg { 
          width: ${width}px; 
          height: ${height}px; 
          display: block;
        }
      </style>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap" rel="stylesheet">
    </head>
    <body>
      ${svgContent}
    </body>
    </html>
  `;

  await page.setContent(html, { waitUntil: 'networkidle0', timeout: 30000 });
  
  // Wait a bit for fonts to load
  await new Promise(r => setTimeout(r, 2000));

  await page.screenshot({
    path: pngPath,
    fullPage: false,
    clip: { x: 0, y: 0, width: width, height: height },
    omitBackground: false,
  });

  await browser.close();
  console.log(`✅ Saved: ${pngPath}`);
}

async function main() {
  const diagrams = [
    {
      svg: path.join(ARTIFACTS_DIR, 'use_case_diagram.svg'),
      png: path.join(ARTIFACTS_DIR, 'use_case_diagram.png'),
      name: 'Use Case Diagram'
    },
    {
      svg: path.join(ARTIFACTS_DIR, 'activity_diagram.svg'),
      png: path.join(ARTIFACTS_DIR, 'activity_diagram.png'),
      name: 'Activity Diagram'
    },
    {
      svg: path.join(ARTIFACTS_DIR, 'erd_diagram.svg'),
      png: path.join(ARTIFACTS_DIR, 'erd_diagram.png'),
      name: 'ERD Diagram'
    }
  ];

  for (const diagram of diagrams) {
    if (!fs.existsSync(diagram.svg)) {
      console.log(`⚠️ SVG not found: ${diagram.svg}`);
      continue;
    }
    console.log(`Converting ${diagram.name}...`);
    await convertSvgToPng(diagram.svg, diagram.png);
  }

  console.log('\n🎉 All diagrams converted to PNG!');
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
