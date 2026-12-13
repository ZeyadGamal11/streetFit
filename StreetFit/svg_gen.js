const fs = require('fs');

const svgHeader = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3200 4800" width="3200" height="4800" style="background:#1E1E1E; font-family:'Inter', sans-serif;">
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;900&amp;family=Inter:wght@400;600;700&amp;display=swap');
      .heading { font-family: 'Barlow Condensed', sans-serif; font-weight: 900; }
      .bold { font-family: 'Inter', sans-serif; font-weight: 700; }
      .regular { font-family: 'Inter', sans-serif; font-weight: 400; }
    </style>
    <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
    <circle cx="2" cy="2" r="1.5" fill="#333333" />
  </pattern>
  <rect width="3200" height="4800" fill="url(#grid)" />
  <text x="100" y="120" fill="#FFFFFF" font-size="48" class="heading" letter-spacing="4">STREETFIT DESIGN SYSTEM (FULL)</text>
  <text x="100" y="160" fill="#888888" font-size="20" class="bold" letter-spacing="2">DRAG AND DROP THIS FILE INTO FIGMA</text>
`;

const svgFooter = `\n</svg>`;

let content = svgHeader;

// Frame 1: Tokens
content += `
  <g transform="translate(100, 240)">
    <rect width="600" height="800" fill="#111111" rx="16" />
    <text x="0" y="-16" fill="#888888" font-size="16" class="bold">1. Design Tokens</text>
    <text x="40" y="60" fill="#FFFFFF" font-size="32" class="heading">COLORS &amp; TYPOGRAPHY</text>
    <rect x="40" y="160" width="100" height="100" fill="#CCFF00" rx="8" />
    <text x="40" y="280" fill="#FFFFFF" font-size="14" class="bold">Brand Lime</text>
    <rect x="160" y="160" width="100" height="100" fill="#111111" stroke="#333" stroke-width="2" rx="8" />
    <text x="160" y="280" fill="#FFFFFF" font-size="14" class="bold">Dark BG</text>
    <rect x="280" y="160" width="100" height="100" fill="#1A1A1A" stroke="#333" stroke-width="2" rx="8" />
    <text x="280" y="280" fill="#FFFFFF" font-size="14" class="bold">Card Surface</text>
    <rect x="400" y="160" width="100" height="100" fill="#00FFCC" rx="8" />
    <text x="400" y="280" fill="#FFFFFF" font-size="14" class="bold">Accent Cyan</text>
    <text x="40" y="420" fill="#FFFFFF" font-size="64" class="heading">BARLOW CONDENSED</text>
    <text x="40" y="520" fill="#FFFFFF" font-size="32" class="regular">Inter Variable - Body Text</text>
  </g>
`;

// Frame 2: Home
content += `
  <g transform="translate(800, 240)">
    <rect width="1000" height="800" fill="#0A0A0A" />
    <text x="0" y="-16" fill="#888888" font-size="16" class="bold">2. Home Page</text>
    <rect x="0" y="0" width="1000" height="80" fill="#111111" />
    <text x="40" y="50" fill="#CCFF00" font-size="32" class="heading">STREETFIT</text>
    <text x="80" y="280" fill="#FFFFFF" font-size="80" class="heading">TRAIN LIKE A</text>
    <text x="80" y="360" fill="#CCFF00" font-size="80" class="heading" filter="url(#neon-glow)">CHAMPION</text>
    <rect x="0" y="500" width="1000" height="120" fill="#0A0A0A" stroke="#1F1F1F" />
    <text x="120" y="560" fill="#CCFF00" font-size="48" class="heading">20+</text>
    <text x="110" y="590" fill="#888888" font-size="12" class="bold">ELITE TRAINERS</text>
  </g>
`;

// Frame 3: Store
content += `
  <g transform="translate(1900, 240)">
    <rect width="1000" height="800" fill="#0A0A0A" />
    <text x="0" y="-16" fill="#888888" font-size="16" class="bold">3. Store / Shop</text>
    <rect x="0" y="0" width="1000" height="80" fill="#111111" />
    <text x="40" y="50" fill="#CCFF00" font-size="32" class="heading">STREETFIT SHOP</text>
    <text x="40" y="160" fill="#FFFFFF" font-size="32" class="heading">PREMIUM GEAR</text>
    
    <rect x="40" y="220" width="300" height="400" fill="#1A1A1A" rx="12" />
    <rect x="40" y="220" width="300" height="200" fill="#111111" rx="12" />
    <text x="60" y="460" fill="#FFFFFF" font-size="24" class="bold">PULL-UP BAR</text>
    <text x="60" y="510" fill="#CCFF00" font-size="32" class="heading">EGP 9,600</text>
    <rect x="60" y="540" width="260" height="48" fill="#CCFF00" rx="8" />
    <text x="150" y="570" fill="#111" font-size="16" class="bold">ADD TO CART</text>

    <rect x="360" y="220" width="300" height="400" fill="#1A1A1A" rx="12" />
    <rect x="360" y="220" width="300" height="200" fill="#111111" rx="12" />
    <text x="380" y="460" fill="#FFFFFF" font-size="24" class="bold">WOODEN RINGS</text>
    <text x="380" y="510" fill="#CCFF00" font-size="32" class="heading">EGP 840</text>
    <rect x="380" y="540" width="260" height="48" fill="#CCFF00" rx="8" />
    <text x="470" y="570" fill="#111" font-size="16" class="bold">ADD TO CART</text>
  </g>
`;

// Frame 4: Booking
content += `
  <g transform="translate(100, 1100)">
    <rect width="1000" height="800" fill="#0A0A0A" />
    <text x="0" y="-16" fill="#888888" font-size="16" class="bold">4. Booking / Calendar</text>
    <rect x="0" y="0" width="300" height="800" fill="#111111" />
    <text x="40" y="60" fill="#888888" font-size="16" class="bold">FILTERS</text>
    <text x="340" y="80" fill="#FFFFFF" font-size="36" class="heading">BOOK A SESSION</text>
    <rect x="340" y="140" width="600" height="400" fill="#1A1A1A" rx="12" />
    <text x="380" y="200" fill="#FFFFFF" font-size="24" class="heading">CALENDAR: MAY 2026</text>
    <rect x="380" y="240" width="80" height="80" fill="#111111" rx="8" />
    <rect x="480" y="240" width="80" height="80" fill="#CCFF00" rx="8" />
    <text x="505" y="290" fill="#111111" font-size="24" class="bold">20</text>
    <rect x="580" y="240" width="80" height="80" fill="#111111" rx="8" />
  </g>
`;

// Frame 5: Cart & Payment
content += `
  <g transform="translate(1200, 1100)">
    <rect width="1000" height="800" fill="#0A0A0A" />
    <text x="0" y="-16" fill="#888888" font-size="16" class="bold">5. Cart & Payment</text>
    <rect x="0" y="0" width="600" height="800" fill="#0D0D0D" />
    <text x="40" y="80" fill="#FFFFFF" font-size="36" class="heading">YOUR CART</text>
    <rect x="40" y="140" width="80" height="80" fill="#1A1A1A" rx="8" />
    <text x="140" y="170" fill="#FFFFFF" font-size="20" class="bold">PULL-UP BAR</text>
    <text x="140" y="200" fill="#CCFF00" font-size="24" class="heading">EGP 9,600</text>

    <rect x="600" y="0" width="400" height="800" fill="#111111" />
    <text x="640" y="80" fill="#FFFFFF" font-size="36" class="heading">SECURE CHECKOUT</text>
    <rect x="640" y="140" width="320" height="50" fill="#1A1A1A" rx="8" />
    <text x="660" y="170" fill="#888888" font-size="16" class="regular">Cardholder Name</text>
    <rect x="640" y="210" width="320" height="50" fill="#1A1A1A" rx="8" />
    <text x="660" y="240" fill="#888888" font-size="16" class="regular">Card Number</text>
    <rect x="640" y="300" width="320" height="60" fill="#CCFF00" rx="8" />
    <text x="730" y="335" fill="#111111" font-size="18" class="bold">PAY EGP 9,600</text>
  </g>
`;

// Frame 6: Admin
content += `
  <g transform="translate(100, 2000)">
    <rect width="1000" height="800" fill="#0A0A0A" />
    <text x="0" y="-16" fill="#888888" font-size="16" class="bold">6. Admin Dashboard</text>
    <rect x="0" y="0" width="240" height="800" fill="#0D0D0D" />
    <text x="20" y="60" fill="#CCFF00" font-size="24" class="heading">ADMIN PORTAL</text>
    <text x="280" y="80" fill="#FFFFFF" font-size="36" class="heading">PLATFORM OVERVIEW</text>
    <rect x="280" y="140" width="200" height="120" fill="#1A1A1A" rx="12" />
    <text x="300" y="170" fill="#888888" font-size="14" class="bold">TOTAL USERS</text>
    <text x="300" y="220" fill="#FFFFFF" font-size="48" class="heading">248</text>
    <rect x="500" y="140" width="200" height="120" fill="#1A1A1A" rx="12" />
    <text x="520" y="170" fill="#888888" font-size="14" class="bold">TOTAL TRAINERS</text>
    <text x="520" y="220" fill="#FFFFFF" font-size="48" class="heading">20</text>
    <rect x="280" y="300" width="600" height="300" fill="#1A1A1A" rx="12" />
    <text x="320" y="350" fill="#FFFFFF" font-size="16" class="bold">Store Revenue Chart</text>
    <path d="M 320 540 L 400 420 L 500 480 L 600 360 L 700 400 L 800 320" stroke="#CCFF00" stroke-width="4" fill="none" filter="url(#neon-glow)" />
  </g>
`;

// Frame 7: Chatbot
content += `
  <g transform="translate(1200, 2000)">
    <rect width="1000" height="800" fill="#0A0A0A" />
    <text x="0" y="-16" fill="#888888" font-size="16" class="bold">7. AI Chatbot (StreetBot)</text>
    
    <rect x="80" y="100" width="400" height="600" fill="#0D0D0D" rx="16" stroke="#1F1F1F" />
    <rect x="80" y="100" width="400" height="80" fill="#111111" rx="16" />
    <circle cx="130" cy="140" r="24" fill="#CCFF00" />
    <text x="123" y="148" fill="#111111" font-size="24" class="bold">S</text>
    <text x="170" y="135" fill="#FFFFFF" font-size="18" class="bold">StreetBot</text>
    <text x="170" y="160" fill="#CCFF00" font-size="14" class="regular">● Online - Always ready</text>
    
    <rect x="100" y="220" width="300" height="60" fill="#1A1A1A" rx="12" />
    <text x="120" y="255" fill="#FFFFFF" font-size="16" class="regular">Hey! 👋 I'm StreetBot. How can I help?</text>
    
    <rect x="100" y="320" width="360" height="48" fill="transparent" stroke="#333333" rx="8" />
    <text x="120" y="350" fill="#888888" font-size="16" class="bold">🛍️ Buy a Product</text>
    <rect x="100" y="380" width="360" height="48" fill="transparent" stroke="#333333" rx="8" />
    <text x="120" y="410" fill="#888888" font-size="16" class="bold">📅 Book a Session</text>
    <rect x="100" y="440" width="360" height="48" fill="transparent" stroke="#333333" rx="8" />
    <text x="120" y="470" fill="#888888" font-size="16" class="bold">💪 Learn Street Workout</text>
    
    <circle cx="800" cy="650" r="40" fill="#CCFF00" filter="url(#neon-glow)" />
    <circle cx="800" cy="650" r="40" fill="#CCFF00" />
  </g>
`;

content += svgFooter;
fs.writeFileSync('StreetFit_Design_Figma.svg', content, 'utf8');
console.log('Complete SVG generated.');
