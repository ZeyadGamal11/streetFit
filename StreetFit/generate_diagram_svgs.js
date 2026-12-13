const fs = require('fs');
const path = require('path');

const ARTIFACTS_DIR = 'C:/Users/zeyad/.gemini/antigravity/brain/a45e75b7-2ddc-4870-943c-06bcda270ba2';

// ----------------------------------------------------
// 1. USE CASE DIAGRAM SVG (MATCHING REFERENCE IMAGE STYLE)
// ----------------------------------------------------
function generateUseCase() {
  const width = 900;
  const height = 1150;

  const leftTopUseCases = [
    "Register / Login",
    "Browse Trainers &amp; Gyms",
    "Search &amp; Filter Session",
    "Book Session",
    "Cancel / Reschedule Booking",
    "Make Payment",
    "Rate &amp; Review",
    "View History",
    "Receive Notifications",
    "Contact Support \\ Report Issue"
  ];

  const leftBottomUseCases = [
    "Create \\ Edit Profile",
    "Create Training Sessions",
    "Manage Schedule",
    "View Bookings",
    "Receive Payments",
    "View Reviews &amp; Ratings"
  ];

  const rightTopUseCases = [
    "Manage Users",
    "Manage Trainers",
    "Manage Gym Owners",
    "Manage Sessions",
    "Handle Complaints",
    "Manage Payments / Revenue",
    "Monitor System Activity",
    "Manage Reviews",
    "Manage Ratings",
    "Manage System Settings"
  ];

  const rightBottomUseCases = [
    "Create Gym Profile",
    "Add Sessions / Offers",
    "Manage Gym Information",
    "View Bookings",
    "Receive Payments",
    "Monitor Ratings &amp; Feedback"
  ];

  let content = '';

  // Draw background
  content += `<rect width="100%" height="100%" fill="#FFFFFF" />`;

  // Draw central blue container
  content += `
    <rect x="180" y="80" width="540" height="980" fill="#E2ECF5" stroke="#8497B0" stroke-width="1.5" />
    <text x="450" y="115" fill="#009966" font-size="20" font-family="'Inter', sans-serif" font-weight="900" text-anchor="middle">Use Case Diagram</text>
  `;

  // Define marker for arrow (pointing to use cases)
  content += `
    <defs>
      <marker id="green-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#009966" />
      </marker>
    </defs>
  `;

  // Helper to draw actor
  function drawActor(x, y, label) {
    return `
      <circle cx="${x}" cy="${y}" r="8" fill="#FCE4D6" stroke="#009966" stroke-width="2.5" />
      <line x1="${x}" y1="${y+8}" x2="${x}" y2="${y+28}" stroke="#009966" stroke-width="2.5" />
      <line x1="${x-12}" y1="${y+16}" x2="${x+12}" y2="${y+16}" stroke="#009966" stroke-width="2.5" />
      <line x1="${x}" y1="${y+28}" x2="${x-8}" y2="${y+46}" stroke="#009966" stroke-width="2.5" />
      <line x1="${x}" y1="${y+28}" x2="${x+8}" y2="${y+46}" stroke="#009966" stroke-width="2.5" />
      <text x="${x}" y="${y+62}" fill="#009966" font-size="13" font-family="'Inter', sans-serif" font-weight="800" text-anchor="middle">${label}</text>
    `;
  }

  // Draw Actors
  const userY = 360;
  const adminY = 360;
  const trainerY = 860;
  const gymY = 860;

  content += drawActor(100, userY, 'User');
  content += drawActor(800, adminY, 'Admin');
  content += drawActor(100, trainerY, 'Trainer');
  content += drawActor(800, gymY, 'Gym Owner');

  // Helper to draw use case oval
  function drawUseCase(cx, cy, label) {
    return `
      <ellipse cx="${cx}" cy="${cy}" rx="78" ry="18" fill="#FCE4D6" stroke="#8497B0" stroke-width="1.5" />
      <text x="${cx}" y="${cy+4}" fill="#000000" font-size="10" font-family="'Inter', sans-serif" text-anchor="middle">${label}</text>
    `;
  }

  // Helper to draw connection arrow from Actor to Use Case
  function drawUseCaseArrow(x1, y1, x2, y2) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#009966" stroke-width="1.5" marker-end="url(#green-arrow)" />`;
  }

  // Render Left-Top Column (User)
  const leftX = 300;
  const leftTopStartY = 160;
  const leftTopGap = 45;
  leftTopUseCases.forEach((uc, idx) => {
    const cy = leftTopStartY + (idx * leftTopGap);
    // Line from User center (100, 360 + 16 = 376) to left edge of oval (leftX - 78 = 222)
    content += drawUseCaseArrow(100, 376, leftX - 78, cy);
    content += drawUseCase(leftX, cy, uc);
  });

  // Render Left-Bottom Column (Trainer)
  const leftBottomStartY = 700;
  const leftBottomGap = 45;
  leftBottomUseCases.forEach((uc, idx) => {
    const cy = leftBottomStartY + (idx * leftBottomGap);
    // Line from Trainer center (100, 860 + 16 = 876) to left edge of oval (leftX - 78 = 222)
    content += drawUseCaseArrow(100, 876, leftX - 78, cy);
    content += drawUseCase(leftX, cy, uc);
  });

  // Render Right-Top Column (Admin)
  const rightX = 600;
  const rightTopStartY = 160;
  const rightTopGap = 45;
  rightTopUseCases.forEach((uc, idx) => {
    const cy = rightTopStartY + (idx * rightTopGap);
    // Line from Admin center (800, 360 + 16 = 376) to right edge of oval (rightX + 78 = 678)
    content += drawUseCaseArrow(800, 376, rightX + 78, cy);
    content += drawUseCase(rightX, cy, uc);
  });

  // Render Right-Bottom Column (Gym Owner)
  const rightBottomStartY = 700;
  const rightBottomGap = 45;
  rightBottomUseCases.forEach((uc, idx) => {
    const cy = rightBottomStartY + (idx * rightBottomGap);
    // Line from Gym Owner center (800, 860 + 16 = 876) to right edge of oval (rightX + 78 = 678)
    content += drawUseCaseArrow(800, 876, rightX + 78, cy);
    content += drawUseCase(rightX, cy, uc);
  });

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="background:#FFFFFF; font-family:'Inter', sans-serif;">
    ${content}
  </svg>`;
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'use_case_diagram.svg'), svg, 'utf8');
}

// ----------------------------------------------------
// 2. ERD DIAGRAM SVG (MATCHING REFERENCED IMAGE STYLE)
// ----------------------------------------------------  `);

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="background:#E8F0F8; font-family:'Inter', sans-serif;">
    ${content.join('\n')}
  </svg>`;
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'activity_diagram.svg'), svg, 'utf8');
}

// ----------------------------------------------------
// 3. ACTIVITY DIAGRAM SVG (COMPREHENSIVE)
// ----------------------------------------------------
function generateActivity() {
  const width = 1000;
  const height = 1250;
  const content = [];

  content.push(`<rect width="100%" height="100%" fill="#E8F0F8" />`);
  content.push(`<text x="500" y="40" fill="#1B5E20" font-size="28" font-family="'Inter', sans-serif" font-weight="900" text-anchor="middle">Activity Diagram - Book Training Session</text>`);

  // Swimlanes
  content.push(`<rect x="50" y="60" width="450" height="30" fill="#2E7D32" stroke="#1B5E20" stroke-width="1" />`);
  content.push(`<text x="275" y="82" fill="#FFFFFF" font-size="16" font-family="'Inter', sans-serif" font-weight="bold" text-anchor="middle">User</text>`);

  content.push(`<rect x="500" y="60" width="450" height="30" fill="#2E7D32" stroke="#1B5E20" stroke-width="1" />`);
  content.push(`<text x="725" y="82" fill="#FFFFFF" font-size="16" font-family="'Inter', sans-serif" font-weight="bold" text-anchor="middle">System</text>`);

  content.push(`<rect x="50" y="90" width="450" height="1130" fill="none" stroke="#8497B0" stroke-width="1" />`);
  content.push(`<rect x="500" y="90" width="450" height="1130" fill="none" stroke="#8497B0" stroke-width="1" />`);

  // Markers
  content.push(`
    <defs>
      <marker id="green-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#1B5E20" />
      </marker>
    </defs>
  `);

  const drawLine = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1B5E20" stroke-width="1.5" marker-end="url(#green-arrow)" />`;
  const drawPath = (d) => `<path d="${d}" fill="none" stroke="#1B5E20" stroke-width="1.5" marker-end="url(#green-arrow)" />`;
  const drawLineNoArrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1B5E20" stroke-width="1.5" />`;

  const userAction = (cx, cy, w, h, text1, text2='') => {
    let svg = `<rect x="${cx - w/2}" y="${cy - h/2}" width="${w}" height="${h}" fill="#FFFFFF" stroke="#333333" stroke-width="1" rx="4" />`;
    if (text2) {
      svg += `<text x="${cx}" y="${cy - 4}" fill="#000000" font-size="12" font-family="'Inter', sans-serif" font-weight="bold" text-anchor="middle">${text1}</text>`;
      svg += `<text x="${cx}" y="${cy + 12}" fill="#000000" font-size="12" font-family="'Inter', sans-serif" font-weight="bold" text-anchor="middle">${text2}</text>`;
    } else {
      svg += `<text x="${cx}" y="${cy + 4}" fill="#000000" font-size="12" font-family="'Inter', sans-serif" font-weight="bold" text-anchor="middle">${text1}</text>`;
    }
    return svg;
  };

  const sysAction = (cx, cy, w, h, text1, text2='') => {
    let svg = `<rect x="${cx - w/2}" y="${cy - h/2}" width="${w}" height="${h}" fill="#A5D6A7" stroke="#388E3C" stroke-width="1.5" rx="4" />`;
    if (text2) {
      svg += `<text x="${cx}" y="${cy - 4}" fill="#1B5E20" font-size="11" font-family="'Inter', sans-serif" font-weight="bold" text-anchor="middle">${text1}</text>`;
      svg += `<text x="${cx}" y="${cy + 12}" fill="#1B5E20" font-size="11" font-family="'Inter', sans-serif" font-weight="bold" text-anchor="middle">${text2}</text>`;
    } else {
      svg += `<text x="${cx}" y="${cy + 4}" fill="#1B5E20" font-size="11" font-family="'Inter', sans-serif" font-weight="bold" text-anchor="middle">${text1}</text>`;
    }
    return svg;
  };

  const decision = (cx, cy, w, h, text1, text2='') => {
    let svg = `<polygon points="${cx},${cy - h/2} ${cx + w/2},${cy} ${cx},${cy + h/2} ${cx - w/2},${cy}" fill="#EF9A9A" stroke="#C62828" stroke-width="1.5" />`;
    if (text2) {
      svg += `<text x="${cx}" y="${cy - 2}" fill="#880E4F" font-size="11" font-family="'Inter', sans-serif" font-weight="bold" text-anchor="middle">${text1}</text>`;
      svg += `<text x="${cx}" y="${cy + 10}" fill="#880E4F" font-size="11" font-family="'Inter', sans-serif" font-weight="bold" text-anchor="middle">${text2}</text>`;
    } else {
      svg += `<text x="${cx}" y="${cy + 4}" fill="#880E4F" font-size="11" font-family="'Inter', sans-serif" font-weight="bold" text-anchor="middle">${text1}</text>`;
    }
    return svg;
  };

  // Coordinates
  const ux = 275;
  const sx = 725;

  const y_start = 120;
  const y_open = 170;
  const y_login = 230;
  const y_verify = 200;
  const y_browse = 290;
  const y_search = 350;
  const y_view_session = 410;
  const y_select_session = 470;
  
  const y_check_avail = 470;
  const y_decide_avail = 550;
    const y_unavail = 450;
    const y_suggest = 500;
    const y_return = 550;

  const y_hold = 650;
  const y_confirm = 650;
  const y_payment = 710;
  const y_process_pay = 710;
  const y_decide_pay = 790;
    const y_pay_failed = 760;
    const y_retry_pay = 810;

  const y_booking_conf_sys = 870;
  const y_view_book_user = 870;
  const y_gen_book = 930;
  const y_view_hist_user = 930;
  const y_upd_hist = 990;
  const y_rate_user = 990;
  const y_notify = 1050;
  const y_logout = 1050;
  const y_end = 1100;
  
  // Nodes User
  content.push(`<circle cx="${ux}" cy="${y_start}" r="12" fill="#000000" />`);
  content.push(`<text x="${ux + 25}" y="${y_start + 4}" fill="#1B5E20" font-size="12" font-weight="bold" font-family="'Inter', sans-serif">Start</text>`);
  content.push(userAction(ux, y_open, 180, 36, "Open StreetFit Website"));
  content.push(userAction(ux, y_login, 180, 36, "Login / Register"));
  content.push(userAction(ux, y_browse, 180, 36, "Browse Trainers or Gyms"));
  content.push(userAction(ux, y_search, 180, 36, "Search &amp; Filter Sessions"));
  content.push(userAction(ux, y_view_session, 180, 36, "View Session Details"));
  content.push(userAction(ux, y_select_session, 180, 36, "Select a Session"));
  content.push(userAction(ux, y_confirm, 180, 36, "Confirm Booking Request"));
  content.push(userAction(ux, y_payment, 180, 36, "Make Payment", "(Enter Payment Details)"));
  content.push(userAction(ux, y_view_book_user, 180, 36, "View Booking Details", "(Booking Confirmed)"));
  content.push(userAction(ux, y_view_hist_user, 180, 36, "View Booking History"));
  content.push(userAction(ux, y_rate_user, 180, 36, "Rate &amp; Review (Optional)"));
  content.push(userAction(ux, y_logout, 180, 36, "Logout"));
  content.push(`<circle cx="${ux}" cy="${y_end}" r="14" fill="#FFFFFF" stroke="#000000" stroke-width="2" />`);
  content.push(`<circle cx="${ux}" cy="${y_end}" r="8" fill="#000000" />`);
  content.push(`<text x="${ux + 30}" y="${y_end + 4}" fill="#1B5E20" font-size="12" font-weight="bold" font-family="'Inter', sans-serif">End</text>`);

  // Nodes System
  content.push(sysAction(sx, y_verify, 180, 36, "Verify User Credentials", "or Create New Account"));
  content.push(sysAction(sx, y_check_avail, 180, 36, "Check Session Availability"));
  content.push(decision(sx, y_decide_avail, 110, 70, "Is Session", "Available?"));
  content.push(sysAction(860, y_unavail, 160, 30, "Show Unavailable Message"));
  content.push(sysAction(860, y_suggest, 160, 30, "Suggest Other Sessions"));
  content.push(sysAction(860, y_return, 160, 30, "Return to Search Results"));
  
  content.push(sysAction(sx, y_hold, 180, 36, "Hold Session Temporarily", "(Reserve for Short Time)"));
  content.push(sysAction(sx, y_process_pay, 180, 36, "Process Payment"));
  content.push(decision(sx, y_decide_pay, 110, 70, "Payment", "Successful?"));
  content.push(sysAction(860, y_pay_failed, 140, 30, "Payment Failed"));
  content.push(sysAction(860, y_retry_pay, 140, 30, "Retry Payment"));

  content.push(sysAction(sx, y_booking_conf_sys, 180, 36, "Booking Confirmed"));
  content.push(sysAction(sx, y_gen_book, 180, 36, "Generate Booking &amp;", "Send Confirmation"));
  content.push(sysAction(sx, y_upd_hist, 180, 36, "Update Booking History"));
  content.push(sysAction(sx, y_notify, 180, 36, "Send Notifications to User", "(Email / App.)"));

  // Lines
  content.push(drawLine(ux, y_start + 12, ux, y_open - 18));
  content.push(drawLine(ux, y_open + 18, ux, y_login - 18));
  content.push(drawPath(`M ${ux + 90} ${y_login} L ${sx} ${y_login} L ${sx} ${y_verify + 18}`));
  content.push(drawPath(`M ${sx - 90} ${y_verify} L ${ux} ${y_verify} L ${ux} ${y_browse - 18}`));
  content.push(drawLine(ux, y_browse + 18, ux, y_search - 18));
  content.push(drawLine(ux, y_search + 18, ux, y_view_session - 18));
  content.push(drawLine(ux, y_view_session + 18, ux, y_select_session - 18));
  content.push(drawLine(ux + 90, y_select_session, sx - 90, y_check_avail));
  content.push(drawLine(sx, y_check_avail + 18, sx, y_decide_avail - 35));

  // Decide Avail No
  content.push(drawPath(`M ${sx + 55} ${y_decide_avail} L ${sx + 75} ${y_decide_avail} L ${sx + 75} ${y_unavail} L ${860 - 80} ${y_unavail}`));
  content.push(`<text x="${sx + 70}" y="${y_decide_avail - 5}" fill="#C62828" font-size="12" font-weight="bold" font-family="'Inter', sans-serif">No</text>`);
  content.push(drawLine(860, y_unavail + 15, 860, y_suggest - 15));
  content.push(drawLine(860, y_suggest + 15, 860, y_return - 15));
  content.push(drawPath(`M 860 ${y_return + 15} L 860 610 L 80 610 L 80 ${y_search} L ${ux - 90} ${y_search}`));

  // Decide Avail Yes
  content.push(drawLine(sx, y_decide_avail + 35, sx, y_hold - 18));
  content.push(`<text x="${sx + 15}" y="${y_decide_avail + 45}" fill="#1B5E20" font-size="12" font-weight="bold" font-family="'Inter', sans-serif">Yes</text>`);
  
  content.push(drawLine(sx - 90, y_hold, ux + 90, y_confirm));
  content.push(drawLine(ux, y_confirm + 18, ux, y_payment - 18));
  content.push(drawLine(ux + 90, y_payment, sx - 90, y_process_pay));
  content.push(drawLine(sx, y_process_pay + 18, sx, y_decide_pay - 35));

  // Decide Pay No
  content.push(drawPath(`M ${sx + 55} ${y_decide_pay} L ${sx + 75} ${y_decide_pay} L ${sx + 75} ${y_pay_failed} L ${860 - 70} ${y_pay_failed}`));
  content.push(`<text x="${sx + 70}" y="${y_decide_pay - 5}" fill="#C62828" font-size="12" font-weight="bold" font-family="'Inter', sans-serif">No</text>`);
  content.push(drawLine(860, y_pay_failed + 15, 860, y_retry_pay - 15));
  content.push(drawPath(`M 860 ${y_retry_pay + 15} L 860 850 L 960 850 L 960 ${y_process_pay} L ${sx + 90} ${y_process_pay}`));

  // Decide Pay Yes
  content.push(drawLine(sx, y_decide_pay + 35, sx, y_booking_conf_sys - 18));
  content.push(`<text x="${sx + 15}" y="${y_decide_pay + 45}" fill="#1B5E20" font-size="12" font-weight="bold" font-family="'Inter', sans-serif">Yes</text>`);

  content.push(drawLine(sx - 90, y_booking_conf_sys, ux + 90, y_view_book_user));
  content.push(drawLine(sx, y_booking_conf_sys + 18, sx, y_gen_book - 18));
  
  content.push(drawLine(ux, y_view_book_user + 18, ux, y_view_hist_user - 18));
  content.push(drawLine(ux, y_view_hist_user + 18, ux, y_rate_user - 18));
  content.push(drawLine(ux, y_rate_user + 18, ux, y_logout - 18));

  content.push(drawLine(sx, y_gen_book + 18, sx, y_upd_hist - 18));
  content.push(drawLine(sx, y_upd_hist + 18, sx, y_notify - 18));
  content.push(drawLine(sx - 90, y_notify, ux + 90, y_logout));
  
  content.push(drawLine(ux, y_logout + 18, ux, y_end - 14));

  // Legend
  content.push(`
    <rect x="60" y="1080" width="100" height="110" fill="#F4F7F6" stroke="#8497B0" stroke-width="1.5" rx="8" />
    <circle cx="80" cy="1095" r="6" fill="#000000" />
    <text x="100" y="1099" fill="#000000" font-size="11" font-weight="bold" font-family="'Inter', sans-serif">Start</text>
    
    <circle cx="80" cy="1115" r="6" fill="#FFFFFF" stroke="#000000" stroke-width="2" />
    <circle cx="80" cy="1115" r="3" fill="#000000" />
    <text x="100" y="1119" fill="#000000" font-size="11" font-weight="bold" font-family="'Inter', sans-serif">End</text>
    
    <rect x="70" y="1130" width="20" height="12" fill="#FFFFFF" stroke="#333333" stroke-width="1" rx="2" />
    <text x="100" y="1140" fill="#000000" font-size="11" font-weight="bold" font-family="'Inter', sans-serif">Activity</text>
    
    <polygon points="80,1150 88,1158 80,1166 72,1158" fill="#EF9A9A" stroke="#C62828" stroke-width="1" />
    <text x="100" y="1162" fill="#000000" font-size="11" font-weight="bold" font-family="'Inter', sans-serif">Decision</text>
    
    <line x1="70" y1="1178" x2="90" y2="1178" stroke="#1B5E20" stroke-width="1.5" marker-end="url(#green-arrow)" />
    <text x="100" y="1182" fill="#000000" font-size="11" font-weight="bold" font-family="'Inter', sans-serif">Flow</text>
  `);

  // Notes Box
  content.push(`
    <rect x="730" y="1080" width="210" height="110" fill="#F4F7F6" stroke="#8497B0" stroke-width="1.5" rx="8" />
    <text x="740" y="1100" fill="#1B5E20" font-size="12" font-weight="bold" font-family="'Inter', sans-serif">Notes:</text>
    <text x="740" y="1118" fill="#333333" font-size="10" font-family="'Inter', sans-serif">1. System holds the session</text>
    <text x="752" y="1130" fill="#333333" font-size="10" font-family="'Inter', sans-serif">temporarily to prevent double booking.</text>
    <text x="740" y="1148" fill="#333333" font-size="10" font-family="'Inter', sans-serif">2. If payment fails, user can</text>
    <text x="752" y="1160" fill="#333333" font-size="10" font-family="'Inter', sans-serif">retry until successful.</text>
    <text x="740" y="1178" fill="#333333" font-size="10" font-family="'Inter', sans-serif">3. Rating is optional and can be</text>
    <text x="752" y="1190" fill="#333333" font-size="10" font-family="'Inter', sans-serif">done after the session.</text>
  `);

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
}

// ----------------------------------------------------
// RUN GENERATION
// ----------------------------------------------------
try {
  console.log('Generating Use Case Diagram SVG...');
  generateUseCase();
  console.log('Generating ERD Diagram SVG (Exact Reference Style)...');
  generateERD();
  console.log('Successfully generated all diagram SVGs.');
} catch (e) {
  console.error('Error generating SVGs:', e);
}
