const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  try {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    
    // Convert to absolute file URL
    const fileUrl = 'file:///' + path.join(__dirname, 'StreetFit_UIDesign.html').replace(/\\/g, '/');
    
    console.log('Loading HTML...', fileUrl);
    await page.goto(fileUrl, { waitUntil: 'networkidle0' });
    
    // Set screen size for good rendering
    await page.setViewport({width: 1440, height: 1080});
    
    console.log('Generating PDF...');
    await page.pdf({
      path: 'StreetFit_UIDesign.pdf',
      printBackground: true,
      width: '16in', // Width of PDF
      height: '11in' // Height of PDF
    });
    
    await browser.close();
    console.log('PDF Generated Successfully at StreetFit_UIDesign.pdf');
  } catch (error) {
    console.error('Error generating PDF:', error);
  }
})();
