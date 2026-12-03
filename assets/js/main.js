/* ==========================================================================
   AgriConnect — main.js
   Shared utilities: theme, i18n, navigation, toasts, modals, tabs, cart core,
   favourites, demo data, form validation, reveal animations.
   Vanilla JavaScript (ES6+). No dependencies.
   ========================================================================== */
'use strict';

/* --------------------------------------------------------------------------
   Global namespace
   -------------------------------------------------------------------------- */
const AC = {};
window.AC = AC;

/* --------------------------------------------------------------------------
   0. IMAGE HELPER
   Builds a prompt-based image URL for demonstration photography.
   -------------------------------------------------------------------------- */
AC.img = (prompt, size = 'landscape_4_3') =>
  `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encodeURIComponent(prompt)}&image_size=${size}`;

/* Pre-encoded named images for reuse across pages */
AC.images = {
  maize: AC.img('golden maize corn harvest on farm', 'landscape_4_3'),
  rice: AC.img('rice field terrace africa', 'landscape_4_3'),
  cassava: AC.img('cassava roots harvest farm', 'landscape_4_3'),
  tomato: AC.img('fresh red tomatoes in basket', 'landscape_4_3'),
  potato: AC.img('potatoes in jute sack', 'landscape_4_3'),
  beans: AC.img('dried beans harvest bowl', 'landscape_4_3'),
  plantain: AC.img('green plantain bunch harvest', 'landscape_4_3'),
  cocoa: AC.img('cocoa pods harvest farm', 'landscape_4_3'),
  coffee: AC.img('roasted coffee beans sack', 'landscape_4_3'),
  groundnut: AC.img('groundnuts peanuts harvest', 'landscape_4_3'),
  palm: AC.img('red palm oil bottle', 'landscape_4_3'),
  veg: AC.img('fresh leafy green vegetables market', 'landscape_4_3'),
  poultry: AC.img('free range chickens poultry farm', 'landscape_4_3'),
  heroFarm: AC.img('modern african farm agriculture technology', 'portrait_4_3'),
  farmWide: AC.img('lush green farmland landscape aerial', 'landscape_16_9'),
  seeds: AC.img('seeds packets agriculture supplies', 'landscape_4_3'),
  fertilizer: AC.img('fertilizer bags agriculture supplies', 'landscape_4_3'),
  tools: AC.img('farming hand tools equipment', 'landscape_4_3'),
  irrigation: AC.img('irrigation drip system farm', 'landscape_4_3'),
  machinery: AC.img('tractor agricultural machinery', 'landscape_4_3'),
  feed: AC.img('animal feed sacks livestock', 'landscape_4_3'),
  guideSoil: AC.img('soil testing agriculture hands', 'landscape_4_3'),
  guidePest: AC.img('crop pest control plants', 'landscape_4_3'),
  guideLivestock: AC.img('cattle livestock grazing farm', 'landscape_4_3'),
  guideOrganic: AC.img('organic vegetables farming', 'landscape_4_3'),
};

/* --------------------------------------------------------------------------
   1. STORAGE HELPERS
   -------------------------------------------------------------------------- */
AC.store = {
  get(key, fallback = null) {
    try { const v = localStorage.getItem('ac_' + key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('ac_' + key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  },
  remove(key) { try { localStorage.removeItem('ac_' + key); } catch (e) {} }
};

/* --------------------------------------------------------------------------
   2. FORMATTERS
   -------------------------------------------------------------------------- */
AC.formatMoney = (amount, currency = 'FCFA') =>
  `${Number(amount).toLocaleString('en-US')} ${currency}`;

AC.formatDate = (d, opts) =>
  new Date(d).toLocaleDateString('en-GB', opts || { day: 'numeric', month: 'short', year: 'numeric' });

AC.timeAgo = (dateStr) => {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return Math.floor(diff / 60) + ' min ago';
  if (diff < 86400) return Math.floor(diff / 3600) + ' h ago';
  if (diff < 604800) return Math.floor(diff / 86400) + ' d ago';
  return AC.formatDate(dateStr);
};

AC.escape = (str) => String(str).replace(/[&<>"']/g, (m) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

/* --------------------------------------------------------------------------
   3. DEMO DATA  (frontend simulation only)
   -------------------------------------------------------------------------- */
AC.data = {
  locations: ['Bamenda, NW', 'Douala, Littoral', 'Yaoundé, Centre', 'Bafoussam, West', 'Garoua, North', 'Buea, SW', 'Bertoua, East', 'Ngaoundéré, Adamawa', 'Maroua, Far North', 'Limbe, SW'],

  categories: [
    { id: 'cereals', name: 'Cereals & Grains', icon: 'fa-wheat-awn', count: 1284, img: 'golden maize corn harvest on farm' },
    { id: 'tubers', name: 'Tubers & Roots', icon: 'fa-carrot', count: 942, img: 'cassava roots harvest farm' },
    { id: 'vegetables', name: 'Vegetables', icon: 'fa-leaf', count: 1120, img: 'fresh leafy green vegetables market' },
    { id: 'fruits', name: 'Fruits', icon: 'fa-apple-whole', count: 786, img: 'fresh red tomatoes in basket' },
    { id: 'legumes', name: 'Legumes & Nuts', icon: 'fa-seedling', count: 512, img: 'dried beans harvest bowl' },
    { id: 'cash', name: 'Cash Crops', icon: 'fa-mug-hot', count: 634, img: 'cocoa pods harvest farm' },
    { id: 'livestock', name: 'Livestock & Poultry', icon: 'fa-drumstick-bite', count: 428, img: 'free range chickens poultry farm' },
    { id: 'palm', name: 'Oil & Palm Products', icon: 'fa-bottle-droplet', count: 296, img: 'red palm oil bottle' },
  ],

  products: [
    { id: 1, name: 'Premium Yellow Maize', category: 'cereals', farmer: 'Ngwa Emmanuel', farm: 'Green Valley Farms', location: 'Bamenda, NW', price: 18000, unit: 'bag (50kg)', qty: 320, rating: 4.8, reviews: 42, featured: true, condition: 'Fresh', harvest: '2026-11-10', added: '2026-11-18', img: 'golden maize corn harvest on farm', desc: 'High-grade yellow maize, sun-dried and properly cleaned. Excellent for milling, animal feed and industrial use. Stored in a dry, pest-controlled facility to maintain quality and moisture content below 13%.' },
    { id: 2, name: 'Local White Rice', category: 'cereals', farmer: 'Abdou Moussa', farm: 'Semry Rice Cooperative', location: 'Garoua, North', price: 22000, unit: 'bag (50kg)', qty: 180, rating: 4.6, reviews: 31, featured: true, condition: 'Processed', harvest: '2026-10-28', added: '2026-11-15', img: 'rice field terrace africa', desc: 'Locally grown and milled white rice with excellent aroma and texture. Sourced from the northern plains, cleaned and polished. Ideal for households and restaurants.' },
    { id: 3, name: 'Fresh Cassava Tubers', category: 'tubers', farmer: 'Enow Bridget', farm: 'Enow Family Farm', location: 'Buea, SW', price: 9000, unit: 'bag (50kg)', qty: 540, rating: 4.5, reviews: 28, featured: false, condition: 'Fresh', harvest: '2026-11-20', added: '2026-11-21', img: 'cassava roots harvest farm', desc: 'Sweet cassava variety harvested this week. Suitable for garri, fufu, flour and starch production. Firm, healthy roots with good yield.' },
    { id: 4, name: 'Ripe Red Tomatoes', category: 'vegetables', farmer: 'Tanyi Sarah', farm: 'Tanyi Greenery', location: 'Bafoussam, West', price: 12000, unit: 'crate (25kg)', qty: 96, rating: 4.9, reviews: 57, featured: true, condition: 'Fresh', harvest: '2026-11-24', added: '2026-11-25', img: 'fresh red tomatoes in basket', desc: 'Vine-ripened red tomatoes, hand-picked and carefully packed to minimise bruising. Perfect for markets, restaurants and processing.' },
    { id: 5, name: 'Irish Potatoes', category: 'tubers', farmer: 'Nfor Peter', farm: 'Highland Potato Growers', location: 'Bafoussam, West', price: 14000, unit: 'bag (50kg)', qty: 260, rating: 4.4, reviews: 19, featured: false, condition: 'Fresh', harvest: '2026-11-12', added: '2026-11-16', img: 'potatoes in jute sack', desc: 'Clean, well-graded Irish potatoes from the western highlands. Good size, minimal damage, ideal for chips and general consumption.' },
    { id: 6, name: 'Red Kidney Beans', category: 'legumes', farmer: 'Che Beatrice', farm: 'Che Agro', location: 'Ngaoundéré, Adamawa', price: 25000, unit: 'bag (50kg)', qty: 150, rating: 4.7, reviews: 23, featured: false, condition: 'Dried', harvest: '2026-10-15', added: '2026-11-10', img: 'dried beans harvest bowl', desc: 'Premium red kidney beans, well-sorted and free from stones. High protein content and excellent cooking quality.' },
    { id: 7, name: 'Sweet Plantains', category: 'fruits', farmer: 'Mbah Jonas', farm: 'Mbah Plantation', location: 'Limbe, SW', price: 8000, unit: 'bunch', qty: 210, rating: 4.6, reviews: 34, featured: true, condition: 'Fresh', harvest: '2026-11-22', added: '2026-11-23', img: 'green plantain bunch harvest', desc: 'Large, mature plantain bunches harvested at the right stage. Perfect for frying, boiling and roasting. Consistent size.' },
    { id: 8, name: 'Fermented Cocoa Beans', category: 'cash', farmer: 'Etaba Cooperative', farm: 'Etaba Cocoa Cooperative', location: 'Bertoua, East', price: 32000, unit: 'bag (60kg)', qty: 88, rating: 4.8, reviews: 41, featured: true, condition: 'Dried', harvest: '2026-09-30', added: '2026-11-08', img: 'cocoa pods harvest farm', desc: 'Well-fermented and sun-dried cocoa beans with rich flavour profile. Sourced from certified cooperatives in the East region. Export quality.' },
    { id: 9, name: 'Arabica Coffee Beans', category: 'cash', farmer: 'Ngong Simon', farm: 'Highland Coffee Estate', location: 'Bamenda, NW', price: 45000, unit: 'bag (60kg)', qty: 64, rating: 4.9, reviews: 38, featured: false, condition: 'Processed', harvest: '2026-10-05', added: '2026-11-05', img: 'roasted coffee beans sack', desc: 'Specialty Arabica beans grown at high altitude. Fully washed and dried, offering a clean cup with fruity notes.' },
    { id: 10, name: 'Raw Groundnuts', category: 'legumes', farmer: 'Hamma Issa', farm: 'Sahel Groundnut Farmers', location: 'Maroua, Far North', price: 28000, unit: 'bag (50kg)', qty: 130, rating: 4.5, reviews: 17, featured: false, condition: 'Dried', harvest: '2026-10-20', added: '2026-11-12', img: 'groundnuts peanuts harvest', desc: 'Shelled raw groundnuts with high oil content. Great for oil extraction, roasting and confectionery.' },
    { id: 11, name: 'Pure Red Palm Oil', category: 'palm', farmer: 'Ekane Martha', farm: 'Ekane Palm Products', location: 'Douala, Littoral', price: 16000, unit: '20L jerrican', qty: 240, rating: 4.7, reviews: 45, featured: true, condition: 'Processed', harvest: '2026-11-01', added: '2026-11-14', img: 'red palm oil bottle', desc: '100% natural red palm oil, traditionally extracted without additives. Rich colour and authentic taste.' },
    { id: 12, name: 'Fresh Leafy Vegetables', category: 'vegetables', farmer: 'Nkeng Grace', farm: 'Grace Urban Gardens', location: 'Yaoundé, Centre', price: 3500, unit: 'bundle (5kg)', qty: 400, rating: 4.8, reviews: 62, featured: false, condition: 'Fresh', harvest: '2026-11-26', added: '2026-11-26', img: 'fresh leafy green vegetables market', desc: 'Mixed fresh leafy vegetables including huckleberry and spinach. Harvested daily and delivered fresh.' },
    { id: 13, name: 'Broiler Chicken', category: 'livestock', farmer: 'Njie Robert', farm: 'Sunrise Poultry', location: 'Douala, Littoral', price: 4200, unit: 'per bird', qty: 500, rating: 4.6, reviews: 39, featured: true, condition: 'Live', harvest: '2026-11-25', added: '2026-11-25', img: 'free range chickens poultry farm', desc: 'Healthy broiler chickens raised on quality feed. Uniform weight and ready for market or processing.' },
    { id: 14, name: 'White Maize (Bulk)', category: 'cereals', farmer: 'Fon Divine', farm: 'Divine Grain Farms', location: 'Bafoussam, West', price: 15000, unit: 'bag (50kg)', qty: 610, rating: 4.3, reviews: 14, featured: false, condition: 'Dried', harvest: '2026-11-08', added: '2026-11-11', img: 'golden maize corn harvest on farm', desc: 'Bulk white maize at competitive pricing. Ideal for wholesalers and feed producers.' },
    { id: 15, name: 'Organic Honey', category: 'livestock', farmer: 'Titanji Alice', farm: 'Mountain Bee Farm', location: 'Buea, SW', price: 9000, unit: '1L jar', qty: 120, rating: 4.9, reviews: 51, featured: false, condition: 'Processed', harvest: '2026-10-12', added: '2026-11-09', img: 'red palm oil bottle', desc: 'Raw, unfiltered organic honey harvested from highland forests. Naturally sweet with medicinal properties.' },
    { id: 16, name: 'Yam Tubers', category: 'tubers', farmer: 'Oben Collins', farm: 'Oben Yam Farm', location: 'Bamenda, NW', price: 11000, unit: 'bag (50kg)', qty: 190, rating: 4.4, reviews: 21, featured: false, condition: 'Fresh', harvest: '2026-11-18', added: '2026-11-19', img: 'cassava roots harvest farm', desc: 'Quality yam tubers with good size and shape. Excellent for pounded yam and boiling.' },
  ],

  suppliers: [
    { id: 1, name: 'AgriSeed Solutions', logo: 'seeds packets agriculture supplies', location: 'Douala, Littoral', rating: 4.8, reviews: 124, cats: ['Seeds', 'Fertilizers'], desc: 'Certified seed varieties and crop inputs for maize, rice, tomato and vegetables. Trusted by 4,000+ farmers nationwide.', verified: true, since: 2015 },
    { id: 2, name: 'GreenGrow Fertilizers', logo: 'fertilizer bags agriculture supplies', location: 'Yaoundé, Centre', rating: 4.6, reviews: 98, cats: ['Fertilizers', 'Crop Protection'], desc: 'Complete range of organic and mineral fertilizers tailored to Cameroonian soils and crops.', verified: true, since: 2012 },
    { id: 3, name: 'FarmTools Hub', logo: 'farming hand tools equipment', location: 'Bafoussam, West', rating: 4.5, reviews: 76, cats: ['Farm Tools', 'Machinery'], desc: 'Hand tools, small machinery and spare parts for smallholder and commercial farms.', verified: true, since: 2018 },
    { id: 4, name: 'AquaFlow Irrigation', logo: 'irrigation drip system farm', location: 'Buea, SW', rating: 4.7, reviews: 63, cats: ['Irrigation', 'Machinery'], desc: 'Drip and sprinkler irrigation systems, pumps and water management solutions.', verified: true, since: 2016 },
    { id: 5, name: 'CropGuard Protection', logo: 'crop pest control plants', location: 'Garoua, North', rating: 4.4, reviews: 52, cats: ['Crop Protection', 'Seeds'], desc: 'Approved pesticides, herbicides and integrated pest management products.', verified: false, since: 2019 },
    { id: 6, name: 'FeedMaster Livestock', logo: 'animal feed sacks livestock', location: 'Ngaoundéré, Adamawa', rating: 4.6, reviews: 88, cats: ['Animal Feeds', 'Veterinary'], desc: 'Balanced animal feeds and veterinary supplies for poultry, cattle and small ruminants.', verified: true, since: 2014 },
  ],

  supplierProducts: [
    { supplier: 1, name: 'Hybrid Maize Seed (1kg)', price: 6500, unit: 'pack', img: 'seeds packets agriculture supplies' },
    { supplier: 1, name: 'Tomato Seed Variety (250g)', price: 9000, unit: 'pack', img: 'seeds packets agriculture supplies' },
    { supplier: 2, name: 'NPK 20-10-10 Fertilizer', price: 24000, unit: 'bag (50kg)', img: 'fertilizer bags agriculture supplies' },
    { supplier: 2, name: 'Organic Compost', price: 5000, unit: 'bag (25kg)', img: 'fertilizer bags agriculture supplies' },
    { supplier: 3, name: 'Steel Hoe (Heavy Duty)', price: 7500, unit: 'unit', img: 'farming hand tools equipment' },
    { supplier: 3, name: 'Knapsack Sprayer 16L', price: 18000, unit: 'unit', img: 'farming hand tools equipment' },
    { supplier: 4, name: 'Drip Irrigation Kit (100m)', price: 85000, unit: 'set', img: 'irrigation drip system farm' },
    { supplier: 4, name: 'Solar Water Pump', price: 145000, unit: 'unit', img: 'irrigation drip system farm' },
    { supplier: 5, name: 'Broad Spectrum Herbicide', price: 12000, unit: 'bottle (1L)', img: 'crop pest control plants' },
    { supplier: 6, name: 'Poultry Grower Feed', price: 21000, unit: 'bag (50kg)', img: 'animal feed sacks livestock' },
  ],

  experts: [
    { id: 1, name: 'Dr. Ndifor Ambe', role: 'Agronomist', loc: 'Bamenda, NW', rating: 4.9, reviews: 87, exp: '15 yrs', spec: ['Cereals', 'Soil Health', 'Crop Rotation'], available: true, fee: 15000, img: 'african man agriculture expert portrait' },
    { id: 2, name: 'Dr. Awa Fongang', role: 'Veterinarian', loc: 'Yaoundé, Centre', rating: 4.8, reviews: 64, exp: '12 yrs', spec: ['Poultry', 'Cattle', 'Animal Nutrition'], available: true, fee: 18000, img: 'african woman agriculture expert portrait' },
    { id: 3, name: 'Mr. Peter Nkeng', role: 'Soil Specialist', loc: 'Bafoussam, West', rating: 4.7, reviews: 51, exp: '10 yrs', spec: ['Soil Testing', 'Fertility', 'Organic Matter'], available: false, fee: 12000, img: 'african man agronomist portrait' },
    { id: 4, name: 'Mrs. Clara Etoa', role: 'Agricultural Consultant', loc: 'Douala, Littoral', rating: 4.8, reviews: 73, exp: '14 yrs', spec: ['Farm Planning', 'Business', 'Market Access'], available: true, fee: 20000, img: 'african woman consultant portrait' },
    { id: 5, name: 'Eng. Samuel Bissa', role: 'Irrigation Specialist', loc: 'Maroua, Far North', rating: 4.6, reviews: 42, exp: '11 yrs', spec: ['Drip Systems', 'Water Management', 'Pumps'], available: true, fee: 16000, img: 'african man engineer portrait' },
    { id: 6, name: 'Mr. Thomas Njoya', role: 'Agri-Business Adviser', loc: 'Buea, SW', rating: 4.7, reviews: 58, exp: '13 yrs', spec: ['Value Chains', 'Finance', 'Cooperatives'], available: true, fee: 15000, img: 'african man business portrait' },
  ],

  guides: [
    { id: 1, title: 'Complete Guide to Maize Production', cat: 'Crop Production', type: 'Article', read: '12 min', author: 'Dr. Ndifor Ambe', img: 'golden maize corn harvest on farm', date: '2026-11-20', excerpt: 'From land preparation to harvest, learn best practices for high maize yields in tropical climates.' },
    { id: 2, title: 'Soil Testing and Fertility Management', cat: 'Soil Management', type: 'Article', read: '9 min', author: 'Mr. Peter Nkeng', img: 'soil testing agriculture hands', date: '2026-11-18', excerpt: 'Understand your soil and apply the right nutrients at the right time for healthier crops.' },
    { id: 3, title: 'Integrated Pest and Disease Control', cat: 'Pest & Disease', type: 'Video', read: '15 min', author: 'CropGuard Team', img: 'crop pest control plants', date: '2026-11-15', excerpt: 'Identify common pests and apply sustainable, integrated management strategies.' },
    { id: 4, title: 'Poultry Farming for Beginners', cat: 'Livestock', type: 'Video', read: '18 min', author: 'Dr. Awa Fongang', img: 'free range chickens poultry farm', date: '2026-11-12', excerpt: 'A practical introduction to starting and managing a profitable poultry enterprise.' },
    { id: 5, title: 'Drip Irrigation Setup Explained', cat: 'Irrigation', type: 'Video', read: '11 min', author: 'Eng. Samuel Bissa', img: 'irrigation drip system farm', date: '2026-11-10', excerpt: 'Step-by-step installation guide for efficient drip irrigation systems.' },
    { id: 6, title: 'Principles of Organic Farming', cat: 'Organic Farming', type: 'Article', read: '10 min', author: 'Mrs. Clara Etoa', img: 'organic vegetables farming', date: '2026-11-08', excerpt: 'Transition to organic practices and access premium markets with certified produce.' },
    { id: 7, title: 'Post-Harvest Handling and Storage', cat: 'Storage', type: 'Article', read: '8 min', author: 'AgriConnect Team', img: 'golden maize corn harvest on farm', date: '2026-11-05', excerpt: 'Reduce losses and maintain quality with proper post-harvest techniques.' },
    { id: 8, title: 'Managing a Profitable Farm Business', cat: 'Business', type: 'Article', read: '14 min', author: 'Mr. Thomas Njoya', img: 'tractor agricultural machinery', date: '2026-11-02', excerpt: 'Financial planning, record keeping and value chain strategies for farm profitability.' },
  ],

  posts: [
    { id: 1, author: 'Ngwa Emmanuel', avatar: 'african man farmer portrait', role: 'Farmer', time: '2026-11-26T08:30:00', cat: 'Crop Farming', text: 'Just harvested 4 tonnes of maize this season using the improved seed variety I got from AgriConnect suppliers. The difference is remarkable! Happy to share my experience with anyone interested.', img: 'golden maize corn harvest on farm', likes: 47, comments: 12 },
    { id: 2, author: 'Tanyi Sarah', avatar: 'african woman farmer portrait', role: 'Farmer', time: '2026-11-25T16:10:00', cat: 'Market Access', text: 'Sold my entire tomato harvest within 3 days through the marketplace. Buyers from Douala and Yaoundé reached out directly. This platform has transformed how I market my produce.', img: 'fresh red tomatoes in basket', likes: 68, comments: 19 },
    { id: 3, author: 'Dr. Awa Fongang', avatar: 'african woman agriculture expert portrait', role: 'Veterinarian', time: '2026-11-25T10:05:00', cat: 'Livestock', text: 'Reminder to all poultry farmers: with the onset of the rainy season, ensure proper ventilation and dry bedding to prevent respiratory infections. Feel free to ask questions below.', img: '', likes: 89, comments: 34 },
    { id: 4, author: 'Hamma Issa', avatar: 'african man farmer portrait', role: 'Farmer', time: '2026-11-24T14:20:00', cat: 'Soil Health', text: 'Has anyone tried the new organic compost from GreenGrow Fertilizers? I am seeing great results on my groundnut plot. Curious about others’ experiences.', img: '', likes: 23, comments: 15 },
  ],

  notifications: [
    { id: 1, type: 'order', icon: 'fa-bag-shopping', title: 'New order received', text: 'Njie Robert placed an order for 50 bags of Premium Yellow Maize.', time: '2026-11-26T09:10:00', unread: true },
    { id: 2, type: 'message', icon: 'fa-comment-dots', title: 'New buyer enquiry', text: 'Tanyi Sarah asked about your tomato availability and delivery to Douala.', time: '2026-11-26T08:02:00', unread: true },
    { id: 3, type: 'product', icon: 'fa-box', title: 'Product update', text: 'Your listing “Fresh Cassava Tubers” was approved and is now live.', time: '2026-11-25T17:40:00', unread: true },
    { id: 4, type: 'community', icon: 'fa-users', title: 'Community activity', text: 'Dr. Awa Fongang replied to your post in the Poultry group.', time: '2026-11-25T12:15:00', unread: false },
    { id: 5, type: 'weather', icon: 'fa-cloud-sun-rain', title: 'Farming recommendation', text: 'Rain expected in Bamenda this week. Consider delaying fertilizer application.', time: '2026-11-24T07:30:00', unread: false },
    { id: 6, type: 'order', icon: 'fa-truck-fast', title: 'Order shipped', text: 'Order #AC-20483 has been shipped and is on its way to the buyer.', time: '2026-11-23T15:00:00', unread: false },
  ],

  orders: [
    { id: 'AC-20491', buyer: 'Njie Robert', seller: 'Ngwa Emmanuel', product: 'Premium Yellow Maize', qty: '50 bags', total: 900000, date: '2026-11-26', status: 'pending', img: 'golden maize corn harvest on farm' },
    { id: 'AC-20490', buyer: 'Che Beatrice', seller: 'Tanyi Sarah', product: 'Ripe Red Tomatoes', qty: '30 crates', total: 360000, date: '2026-11-25', status: 'confirmed', img: 'fresh red tomatoes in basket' },
    { id: 'AC-20488', buyer: 'Ekane Martha', seller: 'Mbah Jonas', product: 'Sweet Plantains', qty: '80 bunches', total: 640000, date: '2026-11-24', status: 'processing', img: 'green plantain bunch harvest' },
    { id: 'AC-20483', buyer: 'Oben Collins', seller: 'Etaba Cooperative', product: 'Fermented Cocoa Beans', qty: '20 bags', total: 640000, date: '2026-11-23', status: 'shipped', img: 'cocoa pods harvest farm' },
    { id: 'AC-20477', buyer: 'Fon Divine', seller: 'Abdou Moussa', product: 'Local White Rice', qty: '40 bags', total: 880000, date: '2026-11-21', status: 'delivered', img: 'rice field terrace africa', },
    { id: 'AC-20470', buyer: 'Nkeng Grace', seller: 'Enow Bridget', product: 'Fresh Cassava Tubers', qty: '60 bags', total: 540000, date: '2026-11-19', status: 'cancelled', img: 'cassava roots harvest farm' },
  ],

  conversations: [
    { id: 1, name: 'Tanyi Sarah', avatar: 'african woman farmer portrait', role: 'Farmer', unread: 2, msgs: [
      { me: false, text: 'Good morning! Are the red tomatoes still available?', time: '08:02' },
      { me: true, text: 'Good morning Sarah. Yes, we have 96 fresh crates available today.', time: '08:06' },
      { me: false, text: 'Great. Can you deliver 30 crates to Douala tomorrow?', time: '08:10' },
    ]},
    { id: 2, name: 'Njie Robert', avatar: 'african man business portrait', role: 'Buyer', unread: 0, msgs: [
      { me: false, text: 'Hello, I need 50 bags of maize for my feed mill.', time: 'Yesterday' },
      { me: true, text: 'Certainly. Price is 18,000 FCFA per bag. When do you need it?', time: 'Yesterday' },
      { me: false, text: 'By Friday if possible.', time: 'Yesterday' },
    ]},
    { id: 3, name: 'Dr. Awa Fongang', avatar: 'african woman agriculture expert portrait', role: 'Expert', unread: 1, msgs: [
      { me: true, text: 'Doctor, my broilers seem stressed. Any advice?', time: 'Mon' },
      { me: false, text: 'Check ventilation and water intake. I can visit your farm this week.', time: 'Mon' },
    ]},
    { id: 4, name: 'GreenGrow Fertilizers', avatar: 'fertilizer bags agriculture supplies', role: 'Supplier', unread: 0, msgs: [
      { me: false, text: 'Your order of NPK fertilizer is ready for pickup.', time: 'Sun' },
      { me: true, text: 'Thank you, I will arrange transport.', time: 'Sun' },
    ]},
  ],
};

/* --------------------------------------------------------------------------
   4. THEME (light / dark) with localStorage persistence
   -------------------------------------------------------------------------- */
AC.initTheme = () => {
  const saved = AC.store.get('theme', 'light');
  AC.applyTheme(saved);
};
AC.applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme);
  AC.store.set('theme', theme);
  document.querySelectorAll('[data-theme-icon]').forEach((el) => {
    el.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  });
  document.querySelectorAll('[data-theme-label]').forEach((el) => {
    el.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
  });
};
AC.toggleTheme = () => {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  AC.applyTheme(next);
  AC.toast('Theme updated', `Switched to ${next} mode.`, 'info', 2000);
};

/* --------------------------------------------------------------------------
   5. INTERNATIONALISATION (English / French)
   -------------------------------------------------------------------------- */
AC.i18n = {
  en: {
    'nav.home': 'Home', 'nav.marketplace': 'Marketplace', 'nav.resources': 'Farming Resources',
    'nav.suppliers': 'Suppliers', 'nav.experts': 'Experts', 'nav.community': 'Community', 'nav.about': 'About',
    'nav.login': 'Log in', 'nav.join': 'Join AgriConnect', 'nav.dashboard': 'Dashboard',
    'hero.title': 'Growing Agriculture. Connecting Opportunities.',
    'common.search': 'Search', 'common.viewAll': 'View all', 'common.learnMore': 'Learn more',
    'common.addToCart': 'Add to cart', 'common.viewDetails': 'View details', 'common.getStarted': 'Get started',
    'common.sendMessage': 'Send message', 'common.dashboard': 'Dashboard', 'common.logout': 'Log out',
    'common.settings': 'Settings', 'common.profile': 'Profile', 'common.notifications': 'Notifications',
    'footer.rights': 'All rights reserved.',
  },
  fr: {
    'nav.home': 'Accueil', 'nav.marketplace': 'Marché', 'nav.resources': 'Ressources agricoles',
    'nav.suppliers': 'Fournisseurs', 'nav.experts': 'Experts', 'nav.community': 'Communauté', 'nav.about': 'À propos',
    'nav.login': 'Connexion', 'nav.join': 'Rejoindre AgriConnect', 'nav.dashboard': 'Tableau de bord',
    'hero.title': 'Cultiver l’agriculture. Connecter les opportunités.',
    'common.search': 'Rechercher', 'common.viewAll': 'Voir tout', 'common.learnMore': 'En savoir plus',
    'common.addToCart': 'Ajouter au panier', 'common.viewDetails': 'Voir les détails', 'common.getStarted': 'Commencer',
    'common.sendMessage': 'Envoyer', 'common.dashboard': 'Tableau de bord', 'common.logout': 'Déconnexion',
    'common.settings': 'Paramètres', 'common.profile': 'Profil', 'common.notifications': 'Notifications',
    'footer.rights': 'Tous droits réservés.',
  }
};
AC.lang = () => AC.store.get('lang', 'en');
AC.t = (key) => {
  const lang = AC.lang();
  return (AC.i18n[lang] && AC.i18n[lang][key]) || (AC.i18n.en[key] || key);
};
AC.setLang = (lang) => {
  AC.store.set('lang', lang);
  document.documentElement.setAttribute('lang', lang);
  AC.applyI18n();
};
AC.applyI18n = () => {
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = AC.t(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.setAttribute('placeholder', AC.t(el.getAttribute('data-i18n-ph'))); });
  document.querySelectorAll('[data-lang-label]').forEach((el) => {
    el.textContent = AC.lang() === 'fr' ? 'FR' : 'EN';
  });
  document.documentElement.setAttribute('lang', AC.lang());
};
AC.initI18n = () => { AC.applyI18n(); };

/* --------------------------------------------------------------------------
   6. TOASTS
   -------------------------------------------------------------------------- */
AC.toast = (title, message, type = 'success', duration = 3200) => {
  let wrap = document.querySelector('.toast-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
  const icons = { success: 'fa-circle-check', error: 'fa-circle-exclamation', warning: 'fa-triangle-exclamation', info: 'fa-circle-info' };
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.innerHTML = `
    <i class="fa-solid ${icons[type] || icons.info} t-ico"></i>
    <div><b>${AC.escape(title)}</b>${message ? `<small>${AC.escape(message)}</small>` : ''}</div>
    <button class="t-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>`;
  el.querySelector('.t-close').addEventListener('click', () => el.remove());
  wrap.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(40px)'; setTimeout(() => el.remove(), 300); }, duration);
};

/* --------------------------------------------------------------------------
   7. MODALS
   -------------------------------------------------------------------------- */
AC.openModal = (id) => {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.add('open');
  document.body.style.overflow = 'hidden';
};
AC.closeModal = (id) => {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.remove('open');
  document.body.style.overflow = '';
};
AC.initModals = () => {
  document.querySelectorAll('[data-modal-open]').forEach((btn) => {
    btn.addEventListener('click', (e) => { e.preventDefault(); AC.openModal(btn.getAttribute('data-modal-open')); });
  });
  document.querySelectorAll('[data-modal-close]').forEach((btn) => {
    btn.addEventListener('click', () => AC.closeModal(btn.closest('.modal-overlay').id));
  });
  document.querySelectorAll('.modal-overlay').forEach((ov) => {
    ov.addEventListener('click', (e) => { if (e.target === ov) AC.closeModal(ov.id); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.open').forEach((m) => AC.closeModal(m.id));
  });
};

/* --------------------------------------------------------------------------
   8. TABS
   -------------------------------------------------------------------------- */
AC.initTabs = () => {
  document.querySelectorAll('[data-tabs]').forEach((group) => {
    const tabs = group.querySelectorAll('.tab');
    const panels = document.querySelectorAll(group.getAttribute('data-tabs'));
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.getAttribute('data-tab');
        panels.forEach((p) => p.classList.toggle('active', p.id === target));
      });
    });
  });
};

/* --------------------------------------------------------------------------
   9. PASSWORD VISIBILITY TOGGLE
   -------------------------------------------------------------------------- */
AC.initPasswordToggles = () => {
  document.querySelectorAll('.toggle-pass').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = btn.closest('.input-wrap').querySelector('input');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.querySelector('i').className = show ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
    });
  });
};

/* --------------------------------------------------------------------------
   10. NAVIGATION (mobile drawer, dropdowns, scroll state)
   -------------------------------------------------------------------------- */
AC.initNav = () => {
  const nav = document.getElementById('mobileNav');
  document.querySelectorAll('[data-nav-open]').forEach((b) => b.addEventListener('click', () => nav && nav.classList.add('open')));
  document.querySelectorAll('[data-nav-close]').forEach((b) => b.addEventListener('click', () => nav && nav.classList.remove('open')));

  // Dropdowns
  document.querySelectorAll('[data-dropdown]').forEach((trigger) => {
    const menu = document.getElementById(trigger.getAttribute('data-dropdown'));
    if (!menu) return;
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.dropdown-menu.open').forEach((m) => { if (m !== menu) m.classList.remove('open'); });
      menu.classList.toggle('open');
    });
  });
  document.addEventListener('click', () => document.querySelectorAll('.dropdown-menu.open').forEach((m) => m.classList.remove('open')));

  // Sidebar drawer (dashboard)
  const side = document.getElementById('appSidebar');
  const sideOverlay = document.getElementById('sideOverlay');
  document.querySelectorAll('[data-side-toggle]').forEach((b) =>
    b.addEventListener('click', () => { side && side.classList.toggle('open'); sideOverlay && sideOverlay.classList.toggle('open'); }));
  sideOverlay && sideOverlay.addEventListener('click', () => { side.classList.remove('open'); sideOverlay.classList.remove('open'); });

  // Language switch
  document.querySelectorAll('[data-lang-set]').forEach((b) => {
    b.addEventListener('click', () => { AC.setLang(b.getAttribute('data-lang-set')); AC.toast('Language updated', AC.lang() === 'fr' ? 'Interface en français.' : 'Interface set to English.', 'info', 2000); });
  });

  // Theme toggles
  document.querySelectorAll('[data-theme-toggle]').forEach((b) => b.addEventListener('click', AC.toggleTheme));
};

/* --------------------------------------------------------------------------
   11. SCROLL REVEAL
   -------------------------------------------------------------------------- */
AC.initReveal = () => {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach((e) => io.observe(e));
};

/* --------------------------------------------------------------------------
   12. BACK TO TOP
   -------------------------------------------------------------------------- */
AC.initBackToTop = () => {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 500));
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
};

/* --------------------------------------------------------------------------
   13. FAVOURITES (localStorage)
   -------------------------------------------------------------------------- */
AC.getFavs = () => AC.store.get('favourites', []);
AC.toggleFav = (id) => {
  const favs = AC.getFavs();
  const idx = favs.indexOf(id);
  if (idx > -1) { favs.splice(idx, 1); AC.store.set('favourites', favs); return false; }
  favs.push(id); AC.store.set('favourites', favs); return true;
};
AC.initFavButtons = () => {
  const favs = AC.getFavs();
  document.querySelectorAll('[data-fav]').forEach((btn) => {
    const id = Number(btn.getAttribute('data-fav'));
    if (favs.includes(id)) btn.classList.add('active');
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const now = AC.toggleFav(id);
      btn.classList.toggle('active', now);
      AC.toast(now ? 'Added to favourites' : 'Removed from favourites', '', now ? 'success' : 'info', 1800);
    });
  });
};

/* --------------------------------------------------------------------------
   14. CART CORE (localStorage)
   -------------------------------------------------------------------------- */
AC.getCart = () => AC.store.get('cart', []);
AC.saveCart = (cart) => { AC.store.set('cart', cart); AC.updateCartBadges(); };
AC.addToCart = (product, qty = 1) => {
  const cart = AC.getCart();
  const existing = cart.find((i) => i.id === product.id);
  if (existing) existing.qty += qty;
  else cart.push({ id: product.id, name: product.name, price: product.price, unit: product.unit, img: product.img || '', farmer: product.farmer || '', qty });
  AC.saveCart(cart);
  AC.toast('Added to cart', `${product.name} added to your cart.`, 'success');
};
AC.removeFromCart = (id) => { AC.saveCart(AC.getCart().filter((i) => i.id !== id)); };
AC.updateCartQty = (id, qty) => {
  const cart = AC.getCart();
  const item = cart.find((i) => i.id === id);
  if (item) { item.qty = Math.max(1, qty); AC.saveCart(cart); }
};
AC.cartCount = () => AC.getCart().reduce((sum, i) => sum + i.qty, 0);
AC.cartTotal = () => AC.getCart().reduce((sum, i) => sum + i.price * i.qty, 0);
AC.updateCartBadges = () => {
  const count = AC.cartCount();
  document.querySelectorAll('[data-cart-count]').forEach((el) => { el.textContent = count; el.style.display = count ? '' : 'none'; });
};
AC.initAddToCartButtons = () => {
  document.querySelectorAll('[data-add-cart]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = Number(btn.getAttribute('data-add-cart'));
      const product = AC.data.products.find((p) => p.id === id);
      if (product) AC.addToCart(product, 1);
    });
  });
};

/* --------------------------------------------------------------------------
   15. FORM VALIDATION HELPERS
   -------------------------------------------------------------------------- */
AC.validate = {
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  phone: (v) => /^[+]?[0-9\s()-]{7,17}$/.test(v.trim()),
  required: (v) => v.trim().length > 0,
  minLen: (v, n) => v.trim().length >= n,
  match: (a, b) => a === b
};
AC.showFieldError = (input, message) => {
  input.classList.add('invalid');
  let err = input.parentElement.parentElement.querySelector('.field-error') || input.parentElement.querySelector('.field-error');
  if (!err) {
    err = document.createElement('div');
    err.className = 'field-error show';
    (input.closest('.form-group') || input.parentElement).appendChild(err);
  }
  err.textContent = message;
  err.classList.add('show');
};
AC.clearFieldError = (input) => {
  input.classList.remove('invalid');
  const group = input.closest('.form-group') || input.parentElement.parentElement || input.parentElement;
  const err = group.querySelector('.field-error');
  if (err) err.classList.remove('show');
};
AC.clearFormErrors = (form) => form.querySelectorAll('.invalid').forEach((i) => AC.clearFieldError(i));

/* --------------------------------------------------------------------------
   16. RENDER HELPERS (reused across listing pages)
   -------------------------------------------------------------------------- */
/* Single product card markup */
AC.productCard = (p) => `
  <article class="product-card reveal">
    <div class="product-thumb">
      <img src="${AC.images[p.img] || AC.img(p.img)}" alt="${AC.escape(p.name)}" loading="lazy">
      ${p.featured ? '<span class="badge lime p-badge"><i class="fa-solid fa-star"></i> Featured</span>' : ''}
      <button class="p-fav" data-fav="${p.id}" aria-label="Add to favourites"><i class="fa-solid fa-heart"></i></button>
    </div>
    <div class="product-body">
      <span class="p-cat">${AC.escape((AC.data.categories.find(c => c.id === p.category) || {}).name || p.category || 'Produce')}</span>
      <h3>${AC.escape(p.name)}</h3>
      <div class="p-meta">
        <span><i class="fa-solid fa-location-dot"></i> ${AC.escape(p.location)}</span>
        <span><i class="fa-solid fa-user"></i> ${AC.escape(p.farmer)}</span>
      </div>
      <div class="rating">${'<i class="fa-solid fa-star"></i>'.repeat(Math.round(p.rating))}<span class="count">${p.rating} (${p.reviews})</span></div>
      <div class="product-foot">
        <div><span class="price">${AC.formatMoney(p.price)}</span><br><small class="text-muted">per ${AC.escape(p.unit)}</small></div>
        <div class="flex gap-8">
          <a href="product-details.html?id=${p.id}" class="btn btn-outline btn-sm" title="View details"><i class="fa-solid fa-eye"></i></a>
          <button class="btn btn-primary btn-sm" data-add-cart="${p.id}"><i class="fa-solid fa-cart-plus"></i></button>
        </div>
      </div>
    </div>
  </article>`;

AC.renderProducts = (container, list) => {
  if (!container) return;
  if (!list.length) {
    container.innerHTML = `<div class="state-box" style="grid-column:1/-1">
      <div class="state-ico"><i class="fa-solid fa-magnifying-glass"></i></div>
      <h3>No products found</h3><p>Try adjusting your search or filters to find what you are looking for.</p></div>`;
    return;
  }
  container.innerHTML = list.map(AC.productCard).join('');
  AC.attachCardHandlers(container);
};

AC.attachCardHandlers = (scope = document) => {
  scope.querySelectorAll('[data-add-cart]').forEach((btn) => {
    if (btn.dataset.bound) return; btn.dataset.bound = '1';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const p = AC.data.products.find((x) => x.id === Number(btn.getAttribute('data-add-cart')));
      if (p) AC.addToCart(p, 1);
    });
  });
  scope.querySelectorAll('[data-fav]').forEach((btn) => {
    if (btn.dataset.bound) return; btn.dataset.bound = '1';
    const id = Number(btn.getAttribute('data-fav'));
    if (AC.getFavs().includes(id)) btn.classList.add('active');
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const now = AC.toggleFav(id); btn.classList.toggle('active', now);
      AC.toast(now ? 'Added to favourites' : 'Removed from favourites', '', now ? 'success' : 'info', 1800);
    });
  });
};

/* --------------------------------------------------------------------------
   17. DEMO SESSION  (simulated auth state)
   -------------------------------------------------------------------------- */
AC.getUser = () => AC.store.get('user', null);
AC.login = (user) => {
  AC.store.set('user', user);
  AC.store.set('loggedIn', true);
};
AC.logout = () => {
  AC.store.remove('user'); AC.store.set('loggedIn', false);
  AC.toast('Logged out', 'You have been signed out.', 'info', 2000);
  setTimeout(() => (window.location.href = 'index.html'), 800);
};
AC.isLoggedIn = () => AC.store.get('loggedIn', false);

/* --------------------------------------------------------------------------
   18. GLOBAL INIT
   -------------------------------------------------------------------------- */
AC.init = () => {
  AC.initTheme();
  AC.initI18n();
  AC.initNav();
  AC.initModals();
  AC.initTabs();
  AC.initPasswordToggles();
  AC.initReveal();
  AC.initBackToTop();
  AC.updateCartBadges();
  AC.attachCardHandlers(document);

  // Footer year
  document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

  // Logout buttons
  document.querySelectorAll('[data-logout]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); AC.logout(); }));

  // Generic "demo action" buttons -> friendly toast
  document.querySelectorAll('[data-demo-action]').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.preventDefault();
      AC.toast(b.getAttribute('data-demo-title') || 'Demo action', b.getAttribute('data-demo-msg') || 'This is a frontend demonstration — no real transaction occurs.', 'info', 2600);
    });
  });
};

document.addEventListener('DOMContentLoaded', AC.init);

/* Expose for other scripts loaded later */
window.AC = AC;
