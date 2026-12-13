// StreetFit AI Chatbot – Rule-Based Conversation Scenarios
// Three complete flows: Buy Product, Book Session, Learn Street Workout

export const INITIAL_MESSAGE = {
  id: 'welcome',
  from: 'bot',
  text: "Hey! 👋 I'm **StreetBot**, your StreetFit assistant. What can I help you with today?",
  options: [
    { label: '🛍️ Buy a Product', nextId: 'buy_product' },
    { label: '📅 Book a Session', nextId: 'book_session' },
    { label: '💪 Learn About Street Workout', nextId: 'learn_sw' },
  ],
};

export const SCENARIOS = {
  // ─────────────────────────────────────────────
  // SCENARIO 1 – BUY A PRODUCT
  // ─────────────────────────────────────────────
  buy_product: {
    text: "Great! Our store has premium street workout gear. What category are you looking for?",
    options: [
      { label: '🏋️ Equipment (Bars, Rings)', nextId: 'buy_equipment' },
      { label: '👕 Apparel (Tees, Shorts)', nextId: 'buy_apparel' },
      { label: '🧴 Accessories (Chalk, Bands)', nextId: 'buy_accessories' },
      { label: '🛒 Show me everything', nextId: 'buy_all' },
    ],
  },
  buy_equipment: {
    text: "Our top equipment picks:\n\n🥇 **Wall-Mounted Pull-Up Bar** – EGP 8,000\n🥈 **Wooden Push-Up Stands** – EGP 800\n\nAll built for street athletes. Ready to shop?",
    options: [
      { label: '🛒 Go to Store', nextId: 'go_store', link: '/store' },
      { label: '⬅️ Back to categories', nextId: 'buy_product' },
    ],
  },
  buy_apparel: {
    text: "Our street-style gear:\n\nCurrently out of stock! Check back later for new arrivals.",
    options: [
      { label: '🛒 Go to Store', nextId: 'go_store', link: '/store' },
      { label: '⬅️ Back to categories', nextId: 'buy_product' },
    ],
  },
  buy_accessories: {
    text: "Essential accessories for your training:\n\nCurrently out of stock! Check back later for new arrivals.",
    options: [
      { label: '🛒 Go to Store', nextId: 'go_store', link: '/store' },
      { label: '⬅️ Back to categories', nextId: 'buy_product' },
    ],
  },
  buy_all: {
    text: "Our full store has **9 premium products** across Equipment, Apparel, and Accessories. Tap below to browse and add items to your cart!",
    options: [
      { label: '🛒 Open the Store', nextId: 'go_store', link: '/store' },
    ],
  },
  go_store: {
    text: "Perfect! Heading you to the store now. Browse, add to cart, and proceed to checkout. Happy shopping! 🏪",
    options: [
      { label: '🏠 Back to Start', nextId: 'restart' },
    ],
    navigate: '/store',
  },

  // ─────────────────────────────────────────────
  // SCENARIO 2 – BOOK A SESSION
  // ─────────────────────────────────────────────
  book_session: {
    text: "Awesome! Let's find you the perfect trainer. What's your main fitness goal?",
    options: [
      { label: '💪 Build Raw Strength', nextId: 'book_strength' },
      { label: '🤸 Learn Skills & Dynamics', nextId: 'book_skills' },
      { label: '🏃 Endurance & Conditioning', nextId: 'book_endurance' },
      { label: '👩 Female-Focused Training', nextId: 'book_female' },
    ],
  },
  book_strength: {
    text: "For raw strength, we recommend:\n\n🏆 **Ahmed Helmy** – 2023 World Champion, Rage Calisthenics\n🏆 **Abdulrahman Mamdouh** – 3x National Champion\n🏆 **Akram Hammad** – 3x Egypt Champion\n\nAll verified elite trainers.",
    options: [
      { label: '📅 Book Now', nextId: 'go_booking', link: '/booking' },
      { label: '⬅️ Change Goal', nextId: 'book_session' },
    ],
  },
  book_skills: {
    text: "For skills & dynamics:\n\n⭐ **Karem Werbe** – TOP 3 National Champion\n⭐ **Rashad Ahmed** – The 720 King, first in Egypt\n⭐ **Abdulrahman (sdq_sw_)** – 2x National Champion\n\nThey'll take your freestyle to the next level.",
    options: [
      { label: '📅 Book Now', nextId: 'go_booking', link: '/booking' },
      { label: '⬅️ Change Goal', nextId: 'book_session' },
    ],
  },
  book_endurance: {
    text: "For endurance & conditioning:\n\n🔥 **MohMed MaZZiKa** – CrossFit Judge & Co-founder of BarFighters\n🔥 **Ibrahem Essa** – Optimum Nutrition Athlete\n🔥 **Mahmoud Mrsal** – 11 years training experience\n\nThey'll push your limits.",
    options: [
      { label: '📅 Book Now', nextId: 'go_booking', link: '/booking' },
      { label: '⬅️ Change Goal', nextId: 'book_session' },
    ],
  },
  book_female: {
    text: "For female-focused training:\n\n💫 **Heba Tawfik** – 1st place National Champion, Physique Clinics Ambassador\n💫 **Laila H Shimy** – Community empowerer & calisthenics specialist\n\nBoth specialize in female strength and body transformation.",
    options: [
      { label: '📅 Book Now', nextId: 'go_booking', link: '/booking' },
      { label: '⬅️ Change Goal', nextId: 'book_session' },
    ],
  },
  go_booking: {
    text: "Great choice! I'll take you to the booking page now. You'll see all available trainers, their schedules, and pricing. See you on the bars! 🏋️",
    options: [
      { label: '🏠 Back to Start', nextId: 'restart' },
    ],
    navigate: '/booking',
  },

  // ─────────────────────────────────────────────
  // SCENARIO 3 – LEARN ABOUT STREET WORKOUT
  // ─────────────────────────────────────────────
  learn_sw: {
    text: "Street Workout is a **bodyweight fitness movement** performed outdoors on bars, rings, and open spaces. Originally from urban neighborhoods, it's now a global sport with world championships! 🌍\n\nWhat do you want to know?",
    options: [
      { label: '🤔 What are the benefits?', nextId: 'sw_benefits' },
      { label: '🚀 How do I start as a beginner?', nextId: 'sw_beginner' },
      { label: '🏆 Is it a real sport?', nextId: 'sw_sport' },
      { label: '📍 Where can I train in Egypt?', nextId: 'sw_egypt' },
    ],
  },
  sw_benefits: {
    text: "Street Workout has incredible benefits:\n\n✅ **Full-body strength** – Pull-ups, dips, push-ups hit every muscle\n✅ **Zero equipment cost** – Just a bar!\n✅ **Burns fat** – High-intensity bodyweight circuits\n✅ **Builds discipline** – Progress is very visible\n✅ **Community** – The SW community is incredibly supportive\n✅ **Joints stay healthy** – No heavy weights means less joint stress",
    options: [
      { label: '🚀 How do I start?', nextId: 'sw_beginner' },
      { label: '⬅️ Back', nextId: 'learn_sw' },
    ],
  },
  sw_beginner: {
    text: "Here's the **Beginner Roadmap**:\n\n1️⃣ **Foundation** – Learn proper push-ups, rows, and jumping pull-ups\n2️⃣ **Month 1-3** – Get your first full pull-up and dip\n3️⃣ **Month 3-6** – Work on muscle-up progressions\n4️⃣ **Month 6+** – Unlock statics (L-sit, human flag progressions)\n\n💡 Tip: Hire a trainer to skip bad habits early!",
    options: [
      { label: '📅 Find a Trainer', nextId: 'book_session' },
      { label: '📍 Find a Training Spot', nextId: 'sw_egypt' },
      { label: '⬅️ Back', nextId: 'learn_sw' },
    ],
  },
  sw_sport: {
    text: "Yes! Street Workout is an **official competitive sport**:\n\n🌍 **WSWCF** – World Street Workout & Calisthenics Federation\n🏆 **Annual World Championships** held globally\n🇪🇬 **Egypt** has multiple national champions who compete internationally!\n\nOur trainers include the **2023 World Champion** and multiple national medalists.",
    options: [
      { label: '📅 Train with a Champion', nextId: 'book_session' },
      { label: '⬅️ Back', nextId: 'learn_sw' },
    ],
  },
  sw_egypt: {
    text: "Egypt has a thriving Street Workout scene! Top spots:\n\n📍 **Cairo:** Rage Calisthenics (Sheikh Zayed), The Process (Maadi), Vigour Taw (Maadi)\n📍 **Giza:** Xfit Egypt, Cali Gym (Dokki), The Jungle (6th October)\n\nAll of these are on our platform with trainers ready to coach you!",
    options: [
      { label: '📅 Book at a Gym', nextId: 'go_booking', link: '/booking' },
      { label: '⬅️ Back', nextId: 'learn_sw' },
    ],
  },

  // ─────────────────────────────────────────────
  // UTILITY
  // ─────────────────────────────────────────────
  restart: {
    text: "Is there anything else I can help you with? 😊",
    options: [
      { label: '🛍️ Buy a Product', nextId: 'buy_product' },
      { label: '📅 Book a Session', nextId: 'book_session' },
      { label: '💪 Learn About Street Workout', nextId: 'learn_sw' },
    ],
  },
};
