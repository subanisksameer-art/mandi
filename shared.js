/**
 * NAWAABS THE ARABIAN RESTAURANT - Shared Real-Time State Management & Sound Engine
 * Brand: Nawaabs The Arabian Restaurant (నవాబ్స్ The అరేబియన్ రెస్టారెంట్)
 * Location: Arundelpet, Guntur, AP 522002
 * Features: Cumulative Billing (append items to active bill), Live Dining Table Map, Bill Generation Flow
 */

// --- 1. Sound Synthesizer (Web Audio API - Zero External Dependencies) ---
const NawaabsSound = {
  ctx: null,
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  },
  playTone(freq, type = 'sine', duration = 0.15, gainVal = 0.1) {
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {}
  },
  chimeNewOrder() {
    this.playTone(587.33, 'triangle', 0.12, 0.15); // D5
    setTimeout(() => this.playTone(880, 'triangle', 0.25, 0.2), 120); // A5
  },
  chimeKitchen() {
    this.playTone(523.25, 'sine', 0.15, 0.2); // C5
    setTimeout(() => this.playTone(659.25, 'sine', 0.15, 0.2), 150); // E5
    setTimeout(() => this.playTone(783.99, 'sine', 0.3, 0.25), 300); // G5
  },
  chimeReady() {
    this.playTone(659.25, 'sine', 0.12, 0.2); // E5
    setTimeout(() => this.playTone(880, 'sine', 0.12, 0.2), 100); // A5
    setTimeout(() => this.playTone(1046.50, 'triangle', 0.4, 0.25), 220); // C6
  },
  click() {
    this.playTone(800, 'sine', 0.04, 0.05);
  }
};

const GunturSound = NawaabsSound;

// --- 2. Authentic Nawaabs Arabian Restaurant Menu Catalog ---
const DEFAULT_MENU_ITEMS = [
  {
    id: 1,
    name: 'Special Chicken Juicy Mandi',
    desc: 'Tender juicy chicken slow-cooked with aromatic Yemeni Mandi rice, fried cashews, fried onions, soup and special spicy garlic chutney.',
    price: 380,
    category: 'Mandi Specials',
    portion: 'Serves 1-2',
    isVeg: false,
    spice: 2,
    emoji: '🍗',
    available: true,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 2,
    name: 'Mutton Juicy Mandi (King Size)',
    desc: 'Fall-apart succulent mutton ribs slow cooked in spiced bone stock, layered on fragrant long grain Arabian rice.',
    price: 680,
    category: 'Mandi Specials',
    portion: 'Serves 2-3',
    isVeg: false,
    spice: 2,
    emoji: '🥩',
    available: true,
    image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 3,
    name: 'Chicken Al Faham Mandi',
    desc: 'Charcoal grilled Arabian Al Faham chicken glazed with Middle Eastern spices, served atop fragrant spiced Mandi rice.',
    price: 420,
    category: 'Mandi Specials',
    portion: 'Serves 2',
    isVeg: false,
    spice: 3,
    emoji: '🔥',
    available: true,
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 4,
    name: 'Crispy Fry Mandi (Nawaabs Signature)',
    desc: 'Deep fried spiced crispy chicken pieces served on Yemeni mandi rice with mayonnaise & authentic tomato sahawiq dip.',
    price: 390,
    category: 'Mandi Specials',
    portion: 'Serves 1-2',
    isVeg: false,
    spice: 2,
    emoji: '🍗',
    available: true,
    image: 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 5,
    name: 'Grand Mixed Arabian Mandi Platter',
    desc: 'Royal feast with Chicken Faham, Mutton Juicy, Fried Fish and Broasted Chicken with extra rice, dips and nuts.',
    price: 1199,
    category: 'Mandi Specials',
    portion: 'Serves 4-5',
    isVeg: false,
    spice: 2,
    emoji: '👑',
    available: true,
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 6,
    name: 'Crispy Broasted Chicken (4 Pcs)',
    desc: 'Golden pressure-fried crunchy chicken with signature Arabic spice coat, served with french fries, garlic dip & bun.',
    price: 310,
    category: 'Broasted & Fried',
    portion: '4 Pcs',
    isVeg: false,
    spice: 1,
    emoji: '🍗',
    available: true,
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 7,
    name: 'Chicken Lollipop (Saucy/Dry)',
    desc: 'Frenched chicken winglets tossed in fiery Indo-Arabian red glaze with spring onions and crushed chillies.',
    price: 240,
    category: 'Starters',
    portion: '6 Pcs',
    isVeg: false,
    spice: 3,
    emoji: '🍖',
    available: true,
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 8,
    name: 'Arabian Chicken Shawarma Roll',
    desc: 'Thinly sliced spit-roasted marinated chicken wrapped in warm pita rumali with toum garlic cream and pickled cucumbers.',
    price: 140,
    category: 'Shawarma',
    portion: '1 Roll',
    isVeg: false,
    spice: 1,
    emoji: '🌯',
    available: true,
    image: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 9,
    name: 'Jumbo Plate Shawarma with Khubz',
    desc: 'Open plate roasted juicy chicken shreds with 2 fresh khubz breads, fries, tahini sauce and spicy jalapeño dip.',
    price: 220,
    category: 'Shawarma',
    portion: '1 Platter',
    isVeg: false,
    spice: 2,
    emoji: '🥙',
    available: true,
    image: 'https://images.unsplash.com/photo-1561651823-34feb02250e4?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 10,
    name: 'Special Tandoori Chicken (Full)',
    desc: 'Whole chicken steeped in Kashmiri red chilli and Greek yogurt marinade, roasted in charcoal clay tandoor.',
    price: 440,
    category: 'Tandoori & Grills',
    portion: 'Full Bird',
    isVeg: false,
    spice: 2,
    emoji: '🍗',
    available: true,
    image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 11,
    name: 'Paneer Tikka Mandi (Pure Veg)',
    desc: 'Marinated tandoori paneer skewers over fragrant veg ghee mandi rice cooked with dry fruits and mild Arabic spices.',
    price: 290,
    category: 'Mandi Specials',
    portion: 'Serves 1-2',
    isVeg: true,
    spice: 1,
    emoji: '🧀',
    available: true,
    image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 12,
    name: 'Classic Chicken Dum Biryani',
    desc: 'Traditional Hyderabadi dum biryani with marinated chicken pieces and boiled egg, served with mirchi ka salan and dahi raita.',
    price: 240,
    category: 'Biryani',
    portion: 'Serves 1',
    isVeg: false,
    spice: 2,
    emoji: '🍚',
    available: true,
    image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 13,
    name: 'Royal Arabian Cheese Kunafa',
    desc: 'Golden spun pastry kataifi crust soaked in sweet orange blossom syrup, with a molten stretchy sweet cheese center and pistachios.',
    price: 220,
    category: 'Desserts',
    portion: 'Signature',
    isVeg: true,
    spice: 0,
    emoji: '🍯',
    available: true,
    image: 'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 14,
    name: 'Fresh Mint Mojito / Blue Curacao',
    desc: 'Crushed garden mint, fresh lime wedges and sparkling fizz for the ultimate refreshing palate cleanser.',
    price: 90,
    category: 'Beverages',
    portion: '350 ml',
    isVeg: true,
    spice: 0,
    emoji: '🍹',
    available: true,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed514?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 15,
    name: 'Packaged Mineral Water Bottle (1 Ltr)',
    desc: 'Sealed chilled 1 Litre pure mineral drinking water bottle for your table.',
    price: 25,
    category: 'Beverages',
    portion: '1 Litre',
    isVeg: true,
    spice: 0,
    emoji: '💧',
    available: true,
    image: 'https://images.unsplash.com/photo-1564419320461-6870880221ad?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 16,
    name: 'Chilled Mineral Water Bottle (500 ml)',
    desc: 'Individual 500 ml sealed chilled mineral water bottle.',
    price: 15,
    category: 'Beverages',
    portion: '500 ml',
    isVeg: true,
    spice: 0,
    emoji: '🍼',
    available: true,
    image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 17,
    name: 'Arabian Mint Lemonade (Limonana)',
    desc: 'Zesty fresh lemon juice blended with crushed mint leaves, ice and a hint of sugar.',
    price: 80,
    category: 'Beverages',
    portion: '350 ml',
    isVeg: true,
    spice: 0,
    emoji: '🍋',
    available: true,
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 18,
    name: 'Coca-Cola (Chilled)',
    desc: 'Ice-cold Coca-Cola bottle served chilled with lemon slice and ice.',
    price: 45,
    category: 'Beverages',
    portion: '600 ml',
    isVeg: true,
    spice: 0,
    emoji: '🥤',
    available: true,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 19,
    name: 'Sparkling Soda Water Bottle',
    desc: 'Crisp carbonated club soda bottle, great on its own or with fresh lime.',
    price: 35,
    category: 'Beverages',
    portion: '750 ml',
    isVeg: true,
    spice: 0,
    emoji: '🫧',
    available: true,
    image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 20,
    name: 'Arabian Sulaimani Spiced Tea',
    desc: 'Traditional aromatic black tea infused with cardamom, cloves, cinnamon and a squeeze of lime.',
    price: 40,
    category: 'Beverages',
    portion: '1 Cup',
    isVeg: true,
    spice: 0,
    emoji: '☕',
    available: true,
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 21,
    name: 'Royal Rose & Pistachio Lassi',
    desc: 'Thick creamy chilled yogurt drink flavored with Damascus rose syrup and crushed pistachios.',
    price: 85,
    category: 'Beverages',
    portion: '300 ml',
    isVeg: true,
    spice: 0,
    emoji: '🥛',
    available: true,
    image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 22,
    name: 'Fresh Watermelon / Mango Juice',
    desc: '100% freshly pressed seasonal fruit juice served chilled with no artificial syrup.',
    price: 95,
    category: 'Beverages',
    portion: '350 ml',
    isVeg: true,
    spice: 0,
    emoji: '🧃',
    available: true,
    image: 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 23,
    name: 'Thums Up (Chilled)',
    desc: 'Strong fizzy chilled Thums Up cool drink bottle, a classic pairing with spicy Mandi.',
    price: 45,
    category: 'Beverages',
    portion: '600 ml',
    isVeg: true,
    spice: 0,
    emoji: '🥤',
    available: true,
    image: 'https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 24,
    name: 'Sprite (Chilled)',
    desc: 'Crisp lemon-lime chilled Sprite cool drink bottle for instant refreshment.',
    price: 45,
    category: 'Beverages',
    portion: '600 ml',
    isVeg: true,
    spice: 0,
    emoji: '🥤',
    available: true,
    image: 'https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 25,
    name: 'Pepsi (Chilled)',
    desc: 'Ice-cold Pepsi cool drink bottle served chilled.',
    price: 45,
    category: 'Beverages',
    portion: '600 ml',
    isVeg: true,
    spice: 0,
    emoji: '🥤',
    available: true,
    image: 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 26,
    name: 'Fanta / Mirinda Orange (Chilled)',
    desc: 'Chilled bubbly orange-flavored cool drink bottle.',
    price: 45,
    category: 'Beverages',
    portion: '600 ml',
    isVeg: true,
    spice: 0,
    emoji: '🍊',
    available: true,
    image: 'https://images.unsplash.com/photo-1624517452488-04869289c4ca?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 27,
    name: 'Mountain Dew (Chilled)',
    desc: 'Chilled citrus-flavored Mountain Dew cool drink bottle.',
    price: 45,
    category: 'Beverages',
    portion: '600 ml',
    isVeg: true,
    spice: 0,
    emoji: '🥤',
    available: true,
    image: 'https://images.unsplash.com/photo-1527960471264-932f39eb5846?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 28,
    name: 'Maaza Mango Drink (Chilled)',
    desc: 'Thick, sweet Alphonso mango fruit drink served chilled.',
    price: 40,
    category: 'Beverages',
    portion: '600 ml',
    isVeg: true,
    spice: 0,
    emoji: '🥭',
    available: true,
    image: 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 29,
    name: 'Masala Jeera Soda',
    desc: 'Sparkling chilled soda spiced with roasted cumin, black salt and fresh lime.',
    price: 50,
    category: 'Beverages',
    portion: '350 ml',
    isVeg: true,
    spice: 0,
    emoji: '🫧',
    available: true,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed514?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 30,
    name: 'Cold Coffee with Ice Cream',
    desc: 'Rich blended iced coffee topped with a scoop of vanilla ice cream and chocolate drizzle.',
    price: 120,
    category: 'Beverages',
    portion: '350 ml',
    isVeg: true,
    spice: 0,
    emoji: '🍨',
    available: true,
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80'
  }
];

const DEFAULT_SETTINGS = {
  name: 'Nawaabs The Arabian Restaurant',
  teluguName: 'నవాబ్స్ The అరేబియన్ రెస్టారెంట్',
  tagline: 'Authentic Arabian Mandi & Middle Eastern Dining',
  rating: '4.2 ⭐ (1,627+ Reviews on Google Maps)',
  address: 'D No:6-4, 105 4, 4rd Line, near Park, Arundelpet, Guntur, Andhra Pradesh 522002',
  phone: '078427 28447',
  wifiSSID: 'Nawaabs_Arabian_Guest_5G',
  wifiPassword: 'NawaabsMandi@2026',
  gstRate: 5
};

// Layout coordinates for the 20 dining tables in a map layout
const TABLE_MAP_CONFIG = [
  // Family Mandi Majlis Section (Top Row)
  { id: 'T01', name: 'Majlis 1', zone: 'Family Majlis', x: 10, y: 15, capacity: '4-6' },
  { id: 'T02', name: 'Majlis 2', zone: 'Family Majlis', x: 30, y: 15, capacity: '4-6' },
  { id: 'T03', name: 'Majlis 3', zone: 'Family Majlis', x: 50, y: 15, capacity: '6-8' },
  { id: 'T04', name: 'Majlis 4', zone: 'Family Majlis', x: 70, y: 15, capacity: '6-8' },
  { id: 'T05', name: 'VIP Majlis', zone: 'VIP Majlis', x: 90, y: 15, capacity: '8-10' },

  // Center Dining Hall Section (Row 2)
  { id: 'T06', name: 'Table 6', zone: 'Central Hall', x: 10, y: 40, capacity: '4' },
  { id: 'T07', name: 'Table 7', zone: 'Central Hall', x: 30, y: 40, capacity: '4' },
  { id: 'T08', name: 'Table 8', zone: 'Central Hall', x: 50, y: 40, capacity: '4' },
  { id: 'T09', name: 'Table 9', zone: 'Central Hall', x: 70, y: 40, capacity: '4' },
  { id: 'T10', name: 'Table 10', zone: 'Central Hall', x: 90, y: 40, capacity: '6' },

  // Center Dining Hall Section (Row 3)
  { id: 'T11', name: 'Table 11', zone: 'Central Hall', x: 10, y: 65, capacity: '4' },
  { id: 'T12', name: 'Table 12', zone: 'Central Hall', x: 30, y: 65, capacity: '4' },
  { id: 'T13', name: 'Table 13', zone: 'Central Hall', x: 50, y: 65, capacity: '4' },
  { id: 'T14', name: 'Table 14', zone: 'Central Hall', x: 70, y: 65, capacity: '4' },
  { id: 'T15', name: 'Table 15', zone: 'Central Hall', x: 90, y: 65, capacity: '4' },

  // Cozy Couples & AC Party Section (Bottom Row)
  { id: 'T16', name: 'Table 16', zone: 'AC Terrace', x: 10, y: 88, capacity: '2' },
  { id: 'T17', name: 'Table 17', zone: 'AC Terrace', x: 30, y: 88, capacity: '2' },
  { id: 'T18', name: 'Table 18', zone: 'AC Terrace', x: 50, y: 88, capacity: '2' },
  { id: 'T19', name: 'Table 19', zone: 'Party Room', x: 70, y: 88, capacity: '6' },
  { id: 'T20', name: 'Table 20', zone: 'Party Room', x: 90, y: 88, capacity: '8' }
];

// --- 3. Unified Real-Time Database Manager ---
class NawaabsDatabase {
  constructor() {
    this.busName = 'NAWAABS_ARABIAN_REALTIME_BUS';
    this.storageKey = 'NAWAABS_ARABIAN_DB_V2';
    this.cloudTopic = 'nawaabs-mandi-sync-2026';
    this.subscribers = [];
    this.channel = null;

    try {
      if ('BroadcastChannel' in window) {
        this.channel = new BroadcastChannel(this.busName);
        this.channel.onmessage = (event) => {
          if (event.data && event.data.type === 'SYNC_STATE') {
            this.loadFromStorage();
            this.notify(event.data.meta);
          }
        };
      }
    } catch (e) {}

    // Storage event listener for fallback tab sync
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === this.storageKey) {
          this.loadFromStorage();
          this.notify();
        }
      });
    }

    this.state = {
      menu: [],
      orders: [],
      serviceRequests: [],
      tables: {},
      settings: DEFAULT_SETTINGS
    };

    this.init();
    this.startNetworkSync();
  }

  mergeDefaultMenuItems() {
    if (!Array.isArray(this.state.menu)) {
      this.state.menu = [...DEFAULT_MENU_ITEMS];
      return true;
    }
    const existingIds = new Set(this.state.menu.map(m => m.id));
    const missingDefaults = DEFAULT_MENU_ITEMS.filter(m => !existingIds.has(m.id));
    if (missingDefaults.length > 0) {
      this.state.menu = [...this.state.menu, ...missingDefaults];
      return true;
    }
    return false;
  }

  init() {
    this.loadFromStorage();
    if (!this.state.menu || this.state.menu.length === 0 || !this.state.settings || this.state.settings.name !== DEFAULT_SETTINGS.name) {
      this.state.menu = DEFAULT_MENU_ITEMS;
      this.state.settings = DEFAULT_SETTINGS;
      this.saveToStorage();
    } else if (this.mergeDefaultMenuItems()) {
      this.saveToStorage();
    }
    this.fetchRemoteState();
  }

  fetchRemoteState() {
    if (typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
      fetch('/api/state')
        .then(res => res.json())
        .then(data => {
          if (data && data.state) {
            if (data.state.orders && data.state.orders.length > 0) {
              this.state = data.state;
              this.mergeDefaultMenuItems();
              try { localStorage.setItem(this.storageKey, JSON.stringify(this.state)); } catch (e) {}
              this.notify({ type: 'INIT_REMOTE_SYNC' });
            }
          }
        })
        .catch(() => {});
    }
  }

  loadFromStorage() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        this.state = JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to load storage', e);
    }
  }

  saveToStorage(meta = null) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.state));
      if (this.channel) {
        this.channel.postMessage({ type: 'SYNC_STATE', meta });
      }
      this.notify(meta);
      this.pushNetworkSync(meta);
    } catch (e) {
      console.error('Failed to save storage', e);
    }
  }

  startNetworkSync() {
    if (typeof window === 'undefined') return;

    // 1. Local Node Server SSE (Lightning-fast local Wi-Fi / Node hosting)
    if (window.location && window.location.protocol.startsWith('http')) {
      try {
        const localEs = new EventSource('/api/events');
        localEs.onmessage = (e) => {
          try {
            const payload = JSON.parse(e.data);
            if (payload && payload.remoteUpdate && payload.state) {
              this.state = payload.state;
              localStorage.setItem(this.storageKey, JSON.stringify(this.state));
              this.notify(payload.meta);
            }
          } catch (err) {}
        };
      } catch (e) {}
    }

    // 2. Cloud Fallback SSE via ntfy.sh (Zero-setup cross-device sync on GitHub Pages / Vercel / WAN)
    try {
      const es = new EventSource(`https://ntfy.sh/${this.cloudTopic}/sse`);
      es.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          if (data && data.message) {
            const payload = JSON.parse(data.message);
            if (payload && payload.remoteUpdate && payload.state) {
              this.state = payload.state;
              localStorage.setItem(this.storageKey, JSON.stringify(this.state));
              this.notify(payload.meta);
            }
          }
        } catch (err) {}
      };
    } catch (e) {}
  }

  pushNetworkSync(meta) {
    if (typeof window === 'undefined') return;
    try {
      const payloadData = {
        remoteUpdate: true,
        timestamp: Date.now(),
        meta,
        state: this.state
      };

      // Broadcast to local node server if running
      if (window.location && window.location.protocol.startsWith('http')) {
        fetch('/api/broadcast', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payloadData)
        }).catch(() => {});
      }

      // Broadcast to cloud ntfy topic (debounced)
      if (this._syncTimer) clearTimeout(this._syncTimer);
      this._syncTimer = setTimeout(() => {
        fetch(`https://ntfy.sh/${this.cloudTopic}`, {
          method: 'POST',
          body: JSON.stringify(payloadData)
        }).catch(() => {});
      }, 1000);
    } catch (e) {}
  }

  subscribe(callback) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }

  notify(meta) {
    this.subscribers.forEach(cb => {
      try { cb(this.state, meta); } catch (e) { console.error(e); }
    });
  }

  // Find active active order for a table (not completed or rejected)
  getActiveOrderForTable(tableId) {
    return this.state.orders.find(o => o.tableId === tableId && !['COMPLETED', 'REJECTED'].includes(o.status));
  }

  // --- Orders API with Cumulative Billing ---
  createOrAppendOrder(orderData) {
    const now = Date.now();
    let existingOrder = this.getActiveOrderForTable(orderData.tableId);

    if (existingOrder) {
      // Cumulative Billing: Append newly ordered items to the existing active bill
      const newBatchItems = orderData.items || [];
      
      // Merge items: update quantity if item exists, else add new entry
      newBatchItems.forEach(newItem => {
        const existingItem = existingOrder.items.find(i => i.id === newItem.id);
        if (existingItem) {
          existingItem.qty += newItem.qty;
        } else {
          existingOrder.items.push({ ...newItem, addedAtRound: (existingOrder.rounds || 1) + 1 });
        }
      });

      // Recalculate financial breakdown
      const newSubtotal = existingOrder.items.reduce((sum, it) => sum + (it.price * it.qty), 0);
      const newTax = Math.round(newSubtotal * 0.05);
      const newGrandTotal = newSubtotal + newTax;

      existingOrder.subtotal = newSubtotal;
      existingOrder.tax = newTax;
      existingOrder.total = newGrandTotal;
      existingOrder.rounds = (existingOrder.rounds || 1) + 1;
      
      if (orderData.notes) {
        existingOrder.notes = (existingOrder.notes ? existingOrder.notes + ' | Extra: ' : '') + orderData.notes;
      }

      // If food was already served or ready, reset status to PREPARING for the new additional dishes
      if (['SERVED', 'READY'].includes(existingOrder.status)) {
        existingOrder.status = 'PREPARING';
        existingOrder.preparationStartedAt = now;
        existingOrder.readyAt = null;
        existingOrder.servedAt = null;
      }

      existingOrder.lastModifiedAt = now;

      this.state.tables[orderData.tableId] = {
        status: 'DINING',
        currentOrderId: existingOrder.id,
        lastUpdated: now
      };

      this.saveToStorage({ 
        type: 'ORDER_APPENDED', 
        orderId: existingOrder.id, 
        tableId: orderData.tableId,
        newTotal: newGrandTotal
      });
      NawaabsSound.chimeNewOrder();
      return existingOrder;
    } else {
      // First order for this dining session
      const id = 'NW-' + Math.floor(1000 + Math.random() * 9000);
      const newOrder = {
        id: id,
        tableId: orderData.tableId,
        guestName: orderData.guestName || `Table ${orderData.tableId} Guest`,
        items: orderData.items || [],
        notes: orderData.notes || '',
        subtotal: orderData.subtotal || 0,
        tax: orderData.tax || 0,
        total: orderData.total || 0,
        rounds: 1,
        status: 'PLACED', // PLACED -> ACCEPTED -> PREPARING -> READY -> SERVED -> BILL_REQUESTED -> COMPLETED (or REJECTED)
        billRequested: false,
        billRequestedAt: null,
        createdAt: now,
        acceptedAt: null,
        preparationStartedAt: null,
        readyAt: null,
        servedAt: null,
        completedAt: null,
        rejectReason: null
      };

      this.state.orders.unshift(newOrder);

      this.state.tables[orderData.tableId] = {
        status: 'ORDERING',
        currentOrderId: id,
        lastUpdated: now
      };

      this.saveToStorage({ type: 'NEW_ORDER', orderId: id, tableId: orderData.tableId });
      NawaabsSound.chimeNewOrder();
      return newOrder;
    }
  }

  // Alias for backward compatibility
  createOrder(orderData) {
    return this.createOrAppendOrder(orderData);
  }

  // Request final bill for table (Customer action after food served)
  requestBillForTable(tableId) {
    const order = this.getActiveOrderForTable(tableId);
    if (!order) return null;

    order.billRequested = true;
    order.billRequestedAt = Date.now();
    order.status = 'BILL_REQUESTED';

    // Also trigger a high-priority service request for Reception
    this.createServiceRequest(tableId, 'Request Bill & Payment');

    this.saveToStorage({ type: 'BILL_REQUESTED', orderId: order.id, tableId });
    NawaabsSound.chimeReady();
    return order;
  }

  updateOrderStatus(orderId, nextStatus, extra = {}) {
    const order = this.state.orders.find(o => o.id === orderId);
    if (!order) return null;

    const now = Date.now();
    order.status = nextStatus;

    if (nextStatus === 'ACCEPTED') {
      order.acceptedAt = now;
      this.state.tables[order.tableId] = { ...(this.state.tables[order.tableId] || {}), status: 'PREPARING' };
      NawaabsSound.chimeKitchen();
    } else if (nextStatus === 'PREPARING') {
      order.preparationStartedAt = now;
      this.state.tables[order.tableId] = { ...(this.state.tables[order.tableId] || {}), status: 'PREPARING' };
    } else if (nextStatus === 'READY') {
      order.readyAt = now;
      this.state.tables[order.tableId] = { ...(this.state.tables[order.tableId] || {}), status: 'READY' };
      NawaabsSound.chimeReady();
    } else if (nextStatus === 'SERVED') {
      order.servedAt = now;
      this.state.tables[order.tableId] = { ...(this.state.tables[order.tableId] || {}), status: 'OCCUPIED' };
    } else if (nextStatus === 'COMPLETED') {
      order.completedAt = now;
      this.state.tables[order.tableId] = { status: 'AVAILABLE', currentOrderId: null, lastUpdated: now };
    } else if (nextStatus === 'REJECTED') {
      order.rejectReason = extra.reason || 'Item unavailable';
      this.state.tables[order.tableId] = { status: 'AVAILABLE', currentOrderId: null, lastUpdated: now };
    }

    this.saveToStorage({ type: 'ORDER_STATUS_CHANGED', orderId, newStatus: nextStatus, tableId: order.tableId });
    return order;
  }

  // --- Service Requests (Call Waiter) API ---
  createServiceRequest(tableId, requestType) {
    const id = 'SR-' + Date.now().toString(36).toUpperCase();
    const newReq = {
      id,
      tableId,
      type: requestType, // 'Extra Mayonnaise', 'Mandi Soup Refill', 'Need Water', 'Extra Plates', 'Request Bill & Payment', 'Need Assistance'
      status: 'PENDING',
      createdAt: Date.now(),
      resolvedAt: null
    };

    this.state.serviceRequests.unshift(newReq);
    this.saveToStorage({ type: 'NEW_SERVICE_REQUEST', reqId: id, tableId });
    NawaabsSound.chimeNewOrder();
    return newReq;
  }

  resolveServiceRequest(reqId) {
    const req = this.state.serviceRequests.find(r => r.id === reqId);
    if (req) {
      req.status = 'RESOLVED';
      req.resolvedAt = Date.now();
      this.saveToStorage({ type: 'SERVICE_REQUEST_RESOLVED', reqId });
    }
  }

  // --- Menu Management API ---
  toggleMenuAvailability(itemId) {
    const item = this.state.menu.find(m => m.id === itemId);
    if (item) {
      item.available = !item.available;
      this.saveToStorage({ type: 'MENU_UPDATED' });
    }
  }

  addMenuItem(itemData) {
    const newId = Date.now();
    const newItem = {
      id: newId,
      name: itemData.name,
      desc: itemData.desc,
      price: Number(itemData.price),
      category: itemData.category,
      portion: itemData.portion || 'Regular',
      isVeg: Boolean(itemData.isVeg),
      spice: Number(itemData.spice || 1),
      emoji: itemData.isVeg ? '🧀' : '🍗',
      available: true,
      image: itemData.image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'
    };
    this.state.menu.push(newItem);
    this.saveToStorage({ type: 'MENU_UPDATED' });
    return newItem;
  }

  deleteMenuItem(itemId) {
    this.state.menu = this.state.menu.filter(m => m.id !== itemId);
    this.saveToStorage({ type: 'MENU_UPDATED' });
  }

  // --- Settings API ---
  updateSettings(newSettings) {
    this.state.settings = { ...this.state.settings, ...newSettings };
    this.saveToStorage({ type: 'SETTINGS_UPDATED' });
  }

  resetToDefaults() {
    this.state.orders = [];
    this.state.serviceRequests = [];
    this.state.tables = {};
    this.state.menu = DEFAULT_MENU_ITEMS;
    this.state.settings = DEFAULT_SETTINGS;
    this.saveToStorage({ type: 'RESET' });
  }

  getOrCreateTableSession(tableId) {
    const key = `NAWAABS_TABLE_SESSION_${tableId}`;
    let token = sessionStorage.getItem(key);
    if (!token) {
      const rand = Math.floor(10000 + Math.random() * 90000);
      token = `${tableId}-SESSION-${rand}`;
      sessionStorage.setItem(key, token);
    }
    return token;
  }

  // Returns live occupancy for all 20 tables for map view
  getTableMapStatus() {
    const activeOrders = this.state.orders.filter(o => !['COMPLETED', 'REJECTED'].includes(o.status));
    
    return TABLE_MAP_CONFIG.map(cfg => {
      const order = activeOrders.find(o => o.tableId === cfg.id);
      let status = 'AVAILABLE'; // AVAILABLE, DINING, COOKING, READY, BILL_REQUESTED

      if (order) {
        if (order.status === 'BILL_REQUESTED') status = 'BILL_REQUESTED';
        else if (order.status === 'READY') status = 'READY';
        else if (['ACCEPTED', 'PREPARING'].includes(order.status)) status = 'COOKING';
        else status = 'DINING';
      }

      return {
        ...cfg,
        isAvailable: !order,
        status: status,
        activeOrder: order ? { id: order.id, total: order.total, itemsCount: order.items.length } : null
      };
    });
  }

  getStats() {
    const today = new Date().toDateString();
    const todayOrders = this.state.orders.filter(o => new Date(o.createdAt).toDateString() === today);
    const completedOrders = todayOrders.filter(o => ['SERVED', 'READY', 'PREPARING', 'BILL_REQUESTED'].includes(o.status));
    const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    
    const dishCounts = {};
    todayOrders.forEach(o => {
      (o.items || []).forEach(it => {
        dishCounts[it.name] = (dishCounts[it.name] || 0) + (it.qty || 1);
      });
    });

    const popularItems = Object.entries(dishCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const occupiedTables = new Set(
      this.state.orders
        .filter(o => !['COMPLETED', 'REJECTED'].includes(o.status))
        .map(o => o.tableId)
    ).size;

    return {
      totalRevenue,
      totalOrders: todayOrders.length,
      occupiedTables,
      popularItems
    };
  }
}

// Global Singletons
window.GunturDB = new NawaabsDatabase();
window.NawaabsDB = window.GunturDB;
window.TABLE_MAP_CONFIG = TABLE_MAP_CONFIG;

// --- 4. Shared Formatting & Utilities ---
window.GunturUtils = {
  formatCurrency(amount) {
    return '₹' + Number(amount || 0).toLocaleString('en-IN');
  },
  formatTime(timestamp) {
    if (!timestamp) return '--:--';
    const d = new Date(timestamp);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  },
  getElapsedMMSS(timestamp) {
    if (!timestamp) return '00:00';
    const elapsedSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
    const mins = Math.floor(elapsedSec / 60);
    const secs = elapsedSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  },
  getUrgencyColor(timestamp) {
    const elapsedMin = Math.floor((Date.now() - timestamp) / 60000);
    if (elapsedMin >= 15) return { status: 'red', border: 'border-rose-500', badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
    if (elapsedMin >= 8) return { status: 'orange', border: 'border-amber-500', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
    return { status: 'green', border: 'border-emerald-500', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
  },
  toast(message, type = 'info', duration = 3000) {
    let container = document.getElementById('guntur-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'guntur-toast-container';
      container.className = 'fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    const colorMap = {
      info: 'bg-[#1a1208]/95 border-amber-500/40 text-amber-300',
      success: 'bg-emerald-950/95 border-emerald-500/50 text-emerald-300',
      error: 'bg-rose-950/95 border-rose-500/50 text-rose-300'
    };

    toast.className = `p-3.5 rounded-2xl border shadow-2xl backdrop-blur-md text-xs font-semibold flex items-center gap-2 transform transition-all duration-300 translate-y-[-10px] opacity-0 ${colorMap[type] || colorMap.info}`;
    toast.innerHTML = `<span>👑</span><span class="flex-1">${message}</span>`;
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-[-10px]', 'opacity-0');
    });

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-x-full');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },
  generateSimpleSVGQR(url, size = 180) {
    return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}&bgcolor=FFFFFF&color=000000&margin=2`;
  }
};

window.NawaabsUtils = window.GunturUtils;

// Auto unlock Web Audio API on first user touch/click for mobile browsers
if (typeof window !== 'undefined') {
  const unlockAudio = () => {
    NawaabsSound.init();
    if (NawaabsSound.ctx && NawaabsSound.ctx.state === 'suspended') {
      NawaabsSound.ctx.resume();
    }
    window.removeEventListener('click', unlockAudio);
    window.removeEventListener('touchstart', unlockAudio);
  };
  window.addEventListener('click', unlockAudio, { once: true });
  window.addEventListener('touchstart', unlockAudio, { once: true });
}
