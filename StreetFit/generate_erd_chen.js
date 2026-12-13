const fs = require('fs');
const path = require('path');

const ARTIFACTS_DIR = 'C:/Users/zeyad/.gemini/antigravity/brain/a45e75b7-2ddc-4870-943c-06bcda270ba2';

function generateERD() {
  const width = 2400;
  const height = 1800;
  const content = [];

  content.push(`<rect width="100%" height="100%" fill="#FFFFFF" />`);
  content.push(`<text x="1200" y="60" fill="#333333" font-size="32" font-family="'Inter', sans-serif" font-weight="900" text-anchor="middle">Entity Relationship Diagram - StreetFit (Chen's Notation)</text>`);

  const drawEntity = (x, y, label) => {
    return `<rect x="${x - 70}" y="${y - 30}" width="140" height="60" fill="#00A8B5" stroke="#007F89" stroke-width="2" />
            <text x="${x}" y="${y + 5}" fill="#FFFFFF" font-size="14" font-family="'Inter', sans-serif" font-weight="bold" text-anchor="middle">${label}</text>`;
  };

  const drawRel = (x, y, label) => {
    return `<polygon points="${x},${y - 40} ${x + 70},${y} ${x},${y + 40} ${x - 70},${y}" fill="#005B82" stroke="#003D5A" stroke-width="2" />
            <text x="${x}" y="${y + 4}" fill="#FFFFFF" font-size="12" font-family="'Inter', sans-serif" font-weight="bold" text-anchor="middle">${label}</text>`;
  };

  const drawAttr = (x, y, label, isPK=false) => {
    let deco = isPK ? 'text-decoration="underline"' : '';
    return `<ellipse cx="${x}" cy="${y}" rx="60" ry="30" fill="#B9005B" stroke="#8A0044" stroke-width="2" />
            <text x="${x}" y="${y + 4}" fill="#FFFFFF" font-size="12" font-family="'Inter', sans-serif" font-weight="bold" text-anchor="middle" ${deco}>${label}</text>`;
  };

  const drawLine = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#666666" stroke-width="1.5" />`;
  const drawPath = (d) => `<path d="${d}" fill="none" stroke="#666666" stroke-width="1.5" />`;
  const drawText = (x, y, txt) => `<text x="${x}" y="${y}" fill="#333333" font-size="14" font-weight="bold" font-family="'Inter', sans-serif" text-anchor="middle" background="#FFF">${txt}</text>`;

  // Coords
  const entities = {
    Gym: [600, 200],
    Booking: [1200, 200],
    Session: [1800, 200],
    Product: [600, 800],
    User: [1200, 800],
    Trainer: [1800, 800],
    Order: [600, 1400],
    Review: [1200, 1400],
    Payment: [1800, 1400],
    OrderItem: [200, 1400]
  };

  // Attributes
  const attrs = [
    // Gym
    [600, 200, 450, 150, "gym_id", true],
    [600, 200, 550, 100, "name", false],
    [600, 200, 650, 100, "location", false],
    [600, 200, 750, 150, "rating", false],
    // Session
    [1800, 200, 1650, 150, "session_id", true],
    [1800, 200, 1750, 100, "title", false],
    [1800, 200, 1850, 100, "price", false],
    [1800, 200, 1950, 150, "capacity", false],
    // Booking
    [1200, 200, 1050, 250, "booking_id", true],
    [1200, 200, 1100, 320, "status", false],
    [1200, 200, 1300, 320, "date", false],
    // Product
    [600, 800, 450, 750, "product_id", true],
    [600, 800, 550, 700, "name", false],
    [600, 800, 650, 700, "price", false],
    [600, 800, 750, 750, "stock", false],
    // User
    [1200, 800, 1050, 700, "user_id", true],
    [1200, 800, 1050, 800, "name", false],
    [1200, 800, 1350, 700, "email", false],
    [1200, 800, 1350, 800, "role", false],
    // Trainer
    [1800, 800, 1950, 700, "trainer_id", true],
    [1800, 800, 2000, 780, "bio", false],
    [1800, 800, 1950, 860, "exp_years", false],
    // Order
    [600, 1400, 450, 1450, "order_id", true],
    [600, 1400, 550, 1500, "total", false],
    [600, 1400, 650, 1500, "status", false],
    // OrderItem
    [200, 1400, 100, 1320, "item_id", true],
    [200, 1400, 200, 1280, "quantity", false],
    [200, 1400, 300, 1320, "price", false],
    // Review
    [1200, 1400, 1050, 1350, "review_id", true],
    [1200, 1400, 1050, 1450, "rating", false],
    [1200, 1400, 1350, 1450, "comment", false],
    // Payment
    [1800, 1400, 1950, 1350, "payment_id", true],
    [1800, 1400, 2000, 1420, "amount", false],
    [1800, 1400, 1950, 1490, "date", false]
  ];

  // Draw attribute lines and ovals
  attrs.forEach(a => {
    content.push(drawLine(a[0], a[1], a[2], a[3]));
  });
  attrs.forEach(a => {
    content.push(drawAttr(a[2], a[3], a[4], a[5]));
  });

  // Relationships Definitions
  // User -> Gym
  content.push(drawLine(1200, 800, 900, 500)); content.push(drawText(1120, 700, "1"));
  content.push(drawLine(900, 500, 600, 200));  content.push(drawText(700, 300, "M"));
  content.push(drawRel(900, 500, "Owns"));

  // User -> Trainer
  content.push(drawLine(1200, 800, 1500, 800)); content.push(drawText(1280, 790, "1"));
  content.push(drawLine(1500, 800, 1800, 800)); content.push(drawText(1720, 790, "0..1"));
  content.push(drawRel(1500, 800, "Is A"));

  // User -> Booking
  content.push(drawLine(1200, 800, 1200, 500)); content.push(drawText(1215, 720, "1"));
  content.push(drawLine(1200, 500, 1200, 200)); content.push(drawText(1215, 280, "M"));
  content.push(drawRel(1200, 500, "Makes"));

  // Trainer -> Session
  content.push(drawLine(1800, 800, 1800, 500)); content.push(drawText(1815, 720, "1"));
  content.push(drawLine(1800, 500, 1800, 200)); content.push(drawText(1815, 280, "M"));
  content.push(drawRel(1800, 500, "Creates"));

  // Session -> Booking
  content.push(drawLine(1800, 200, 1500, 200)); content.push(drawText(1720, 190, "1"));
  content.push(drawLine(1500, 200, 1200, 200)); content.push(drawText(1280, 190, "M"));
  content.push(drawRel(1500, 200, "For"));

  // Gym -> Session
  content.push(drawPath("M 600 200 L 600 80 L 1200 80")); content.push(drawText(620, 150, "1"));
  content.push(drawPath("M 1200 80 L 1800 80 L 1800 200")); content.push(drawText(1780, 150, "M"));
  content.push(drawRel(1200, 80, "Hosts"));

  // User -> Review
  content.push(drawLine(1200, 800, 1200, 1100)); content.push(drawText(1215, 880, "1"));
  content.push(drawLine(1200, 1100, 1200, 1400)); content.push(drawText(1215, 1320, "M"));
  content.push(drawRel(1200, 1100, "Writes"));

  // Trainer -> Review
  content.push(drawLine(1800, 800, 1500, 1100)); content.push(drawText(1720, 900, "1"));
  content.push(drawLine(1500, 1100, 1200, 1400)); content.push(drawText(1300, 1300, "M"));
  content.push(drawRel(1500, 1100, "Receives"));

  // User -> Order
  content.push(drawLine(1200, 800, 900, 1100)); content.push(drawText(1120, 900, "1"));
  content.push(drawLine(900, 1100, 600, 1400)); content.push(drawText(700, 1300, "M"));
  content.push(drawRel(900, 1100, "Places"));

  // Order -> OrderItem
  content.push(drawLine(600, 1400, 400, 1400)); content.push(drawText(520, 1390, "1"));
  content.push(drawLine(400, 1400, 200, 1400)); content.push(drawText(280, 1390, "M"));
  content.push(drawRel(400, 1400, "Contains"));

  // Product -> OrderItem
  content.push(drawLine(600, 800, 400, 1100)); content.push(drawText(540, 900, "1"));
  content.push(drawLine(400, 1100, 200, 1400)); content.push(drawText(260, 1300, "M"));
  content.push(drawRel(400, 1100, "Includes"));

  // Booking -> Payment
  content.push(drawPath("M 1200 200 L 1200 80 L 2200 80 L 2200 800")); content.push(drawText(1250, 180, "1"));
  content.push(drawPath("M 2200 800 L 2200 1400 L 1800 1400")); content.push(drawText(1850, 1390, "1"));
  content.push(drawRel(2200, 800, "Pays Booking"));

  // Order -> Payment
  content.push(drawPath("M 600 1400 L 600 1600 L 1200 1600")); content.push(drawText(620, 1450, "1"));
  content.push(drawPath("M 1200 1600 L 1800 1600 L 1800 1400")); content.push(drawText(1780, 1450, "1"));
  content.push(drawRel(1200, 1600, "Pays Order"));

  // Draw Entities
  for (const [key, coords] of Object.entries(entities)) {
    content.push(drawEntity(coords[0], coords[1], key));
  }

  // Legend
  content.push(`
    <rect x="100" y="80" width="300" height="120" fill="#FFFFFF" stroke="#8497B0" stroke-width="1.5" rx="8" />
    <rect x="120" y="100" width="60" height="30" fill="#00A8B5" stroke="#007F89" stroke-width="2" />
    <text x="150" y="120" fill="#FFFFFF" font-size="10" font-weight="bold" font-family="'Inter', sans-serif" text-anchor="middle">Entity</text>
    
    <polygon points="230,100 260,115 230,130 200,115" fill="#005B82" stroke="#003D5A" stroke-width="2" />
    <text x="230" y="119" fill="#FFFFFF" font-size="10" font-weight="bold" font-family="'Inter', sans-serif" text-anchor="middle">Action</text>
    
    <ellipse cx="320" cy="115" rx="35" ry="15" fill="#B9005B" stroke="#8A0044" stroke-width="2" />
    <text x="320" y="119" fill="#FFFFFF" font-size="10" font-weight="bold" font-family="'Inter', sans-serif" text-anchor="middle">Attribute</text>
    
    <line x1="120" y1="160" x2="160" y2="160" stroke="#666666" stroke-width="1.5" />
    <text x="180" y="164" fill="#333333" font-size="12" font-family="'Inter', sans-serif">1 = One</text>
    
    <line x1="260" y1="160" x2="300" y2="160" stroke="#666666" stroke-width="1.5" />
    <text x="330" y="164" fill="#333333" font-size="12" font-family="'Inter', sans-serif">M = Many</text>
  `);

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="background:#FFFFFF; font-family:'Inter', sans-serif;">
    ${content.join('\n')}
  </svg>`;
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'erd_diagram.svg'), svg, 'utf8');
  fs.writeFileSync(path.join('c:/Gradution Project 2/StreetFit', 'erd_diagram.svg'), svg, 'utf8');
}

generateERD();
console.log('ERD generation complete.');
