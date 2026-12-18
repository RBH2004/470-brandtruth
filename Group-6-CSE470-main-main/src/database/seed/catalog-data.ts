/**
 * Sample catalog for the seed script: Bangladeshi market, prices in BDT.
 * Each category lists [brand, product name, base price of the first variant].
 * Variants multiply that base price by `factor`.
 */

export type StoreGroup = 'electronics' | 'grocery';

export interface VariantTemplate {
  label: string;
  quantity: number;
  unit: string; // unit code
  factor: number;
}

export interface CategorySeed {
  name: string;
  group: StoreGroup;
  /** Yearly price trend: electronics get cheaper over time, groceries more expensive. */
  trendPer6Months: number;
  variants: VariantTemplate[];
  products: Array<[brand: string, name: string, basePrice: number]>;
}

const piece = (label: string, factor: number): VariantTemplate => ({ label, quantity: 1, unit: 'pcs', factor });

export const units = [
  { code: 'g', name: 'gram', dimension: 'mass' as const, toBase: 1 },
  { code: 'kg', name: 'kilogram', dimension: 'mass' as const, toBase: 1000 },
  { code: 'ml', name: 'millilitre', dimension: 'volume' as const, toBase: 1 },
  { code: 'l', name: 'litre', dimension: 'volume' as const, toBase: 1000 },
  { code: 'pcs', name: 'piece', dimension: 'count' as const, toBase: 1 },
];

export const regions = ['Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna'];

export const channels = [
  { name: 'online marketplace', kind: 'online' as const },
  { name: 'brand website', kind: 'online' as const },
  { name: 'physical shop', kind: 'in_store' as const },
];

export interface StoreSeed {
  name: string;
  channel: string;
  region: string;
  deliveryFee: number;
  group: StoreGroup;
  /** Only for brand websites: which brand's products it sells. */
  brand?: string;
  /** Typical price level vs. the market (1.0 = average). */
  priceLevel: number;
}

export const stores: StoreSeed[] = [
  // electronics
  { name: 'Daraz', channel: 'online marketplace', region: 'Dhaka', deliveryFee: 120, group: 'electronics', priceLevel: 0.98 },
  { name: 'Pickaboo', channel: 'online marketplace', region: 'Dhaka', deliveryFee: 100, group: 'electronics', priceLevel: 1.0 },
  { name: 'Star Tech', channel: 'physical shop', region: 'Dhaka', deliveryFee: 0, group: 'electronics', priceLevel: 1.01 },
  { name: 'Ryans Computers', channel: 'physical shop', region: 'Chattogram', deliveryFee: 0, group: 'electronics', priceLevel: 1.02 },
  { name: 'Gadget & Gear', channel: 'physical shop', region: 'Sylhet', deliveryFee: 0, group: 'electronics', priceLevel: 1.04 },
  { name: 'Transcom Digital', channel: 'physical shop', region: 'Rajshahi', deliveryFee: 0, group: 'electronics', priceLevel: 1.03 },
  { name: 'Samsung Bangladesh Online', channel: 'brand website', region: 'Dhaka', deliveryFee: 0, group: 'electronics', brand: 'Samsung', priceLevel: 1.0 },
  { name: 'Walton eStore', channel: 'brand website', region: 'Dhaka', deliveryFee: 0, group: 'electronics', brand: 'Walton', priceLevel: 0.97 },
  { name: 'Xiaomi Store BD', channel: 'brand website', region: 'Dhaka', deliveryFee: 60, group: 'electronics', brand: 'Xiaomi', priceLevel: 0.99 },
  // groceries & household
  { name: 'Chaldal', channel: 'online marketplace', region: 'Dhaka', deliveryFee: 40, group: 'grocery', priceLevel: 1.0 },
  { name: 'Daraz Mart', channel: 'online marketplace', region: 'Dhaka', deliveryFee: 50, group: 'grocery', priceLevel: 0.99 },
  { name: 'Shwapno', channel: 'physical shop', region: 'Dhaka', deliveryFee: 0, group: 'grocery', priceLevel: 1.02 },
  { name: 'Meena Bazar', channel: 'physical shop', region: 'Dhaka', deliveryFee: 0, group: 'grocery', priceLevel: 1.04 },
  { name: 'Unimart', channel: 'physical shop', region: 'Chattogram', deliveryFee: 0, group: 'grocery', priceLevel: 1.06 },
  { name: 'Agora', channel: 'physical shop', region: 'Sylhet', deliveryFee: 0, group: 'grocery', priceLevel: 1.03 },
  { name: 'Khulna Bazar Mart', channel: 'physical shop', region: 'Khulna', deliveryFee: 0, group: 'grocery', priceLevel: 0.97 },
  { name: 'PRAN Online Shop', channel: 'brand website', region: 'Dhaka', deliveryFee: 50, group: 'grocery', brand: 'Pran', priceLevel: 0.98 },
];

export const categories: CategorySeed[] = [
  {
    name: 'Mobile Phones',
    group: 'electronics',
    trendPer6Months: -0.08,
    variants: [piece('4GB/128GB', 1), piece('8GB/256GB', 1.22)],
    products: [
      ['Samsung', 'Galaxy A05', 13999], ['Samsung', 'Galaxy A15', 21999], ['Samsung', 'Galaxy A25 5G', 29999],
      ['Samsung', 'Galaxy A35 5G', 41999], ['Samsung', 'Galaxy A55 5G', 51999], ['Samsung', 'Galaxy M34 5G', 32999],
      ['Samsung', 'Galaxy S24 FE', 82999], ['Xiaomi', 'Redmi 13C', 14499], ['Xiaomi', 'Redmi Note 13', 22999],
      ['Xiaomi', 'Redmi Note 13 Pro', 34999], ['Xiaomi', 'Poco X6 Pro', 39999], ['Realme', 'C53', 15999],
      ['Realme', 'C67', 19999], ['Realme', 'Narzo 70', 21499], ['Realme', '12 Pro', 37999], ['Vivo', 'Y18', 15499],
      ['Vivo', 'Y28', 19999], ['Vivo', 'V30', 49999], ['Oppo', 'A18', 14999], ['Oppo', 'A58', 21999],
      ['Oppo', 'Reno 11', 47999], ['Walton', 'Primo NX5', 11999], ['Walton', 'Orbit Y21', 9999], ['Symphony', 'Innova 30', 10499],
    ],
  },
  {
    name: 'Laptops',
    group: 'electronics',
    trendPer6Months: -0.07,
    variants: [piece('8GB/512GB', 1), piece('16GB/512GB', 1.15)],
    products: [
      ['HP', '15s Core i3 12th Gen', 58500], ['HP', 'Victus 15 Ryzen 5', 89900], ['HP', 'Pavilion 14 Core i5', 87500],
      ['Lenovo', 'IdeaPad Slim 3 Ryzen 5', 64500], ['Lenovo', 'IdeaPad Slim 5 Core i5', 84900], ['Lenovo', 'LOQ 15 RTX 3050', 112000],
      ['Asus', 'Vivobook 15 Core i3', 54900], ['Asus', 'TUF Gaming F15', 104500], ['Asus', 'Zenbook 14 OLED', 124900],
      ['Acer', 'Aspire 7 Ryzen 5', 72500], ['Acer', 'Nitro V15', 99500], ['Dell', 'Inspiron 3520 Core i5', 76500],
      ['Dell', 'Vostro 3430 Core i3', 57900], ['Walton', 'Passion BX5', 49900], ['Apple', 'MacBook Air M2', 134900],
      ['Apple', 'MacBook Air M3', 154900],
    ],
  },
  {
    name: 'TV & Audio',
    group: 'electronics',
    trendPer6Months: -0.06,
    variants: [piece('Standard', 1)],
    products: [
      ['Samsung', '43" Crystal UHD 4K TV', 52900], ['Samsung', '55" Crystal UHD 4K TV', 79900], ['Walton', '32" HD Smart TV', 18900],
      ['Walton', '43" 4K Google TV', 38900], ['Xiaomi', 'Mi TV A 43"', 37500], ['Sony', 'Bravia 43" X75L', 74900],
      ['Singer', '32" Smart LED TV', 19900], ['Vision', '32" LED TV', 15500], ['JBL', 'Flip 6 Speaker', 13500],
      ['JBL', 'Tune 520BT Headphones', 5200], ['Sony', 'WH-CH520 Headphones', 5900], ['Xiaomi', 'Redmi Buds 5', 2899],
      ['Realme', 'Buds T110', 2299], ['Anker', 'Soundcore Life Q20', 6200],
    ],
  },
  {
    name: 'Home Appliances',
    group: 'electronics',
    trendPer6Months: -0.03,
    variants: [piece('Standard', 1)],
    products: [
      ['Walton', 'WFC-3F5 Refrigerator 309L', 58990], ['Walton', 'Inverter AC 1.5 Ton', 64900], ['Samsung', 'Twin Cooling Refrigerator 253L', 62900],
      ['Singer', 'Microwave Oven 20L', 9900], ['Miyako', 'Rice Cooker 2.8L', 3200], ['Miyako', 'Electric Kettle 1.8L', 1450],
      ['Panasonic', 'Dry Iron NI-317T', 2350], ['Philips', 'Blender HR2041', 4600], ['Vision', 'Ceiling Fan 56"', 3450],
      ['Walton', 'Ceiling Fan 56" Cloud', 3650], ['Jamuna', 'Washing Machine 7kg', 32900], ['Gree', 'Split AC 1 Ton', 52900],
      ['Xiaomi', 'Robot Vacuum E10', 21900], ['Kiam', 'Gas Stove Double Burner', 4950],
    ],
  },
  {
    name: 'Computer Accessories',
    group: 'electronics',
    trendPer6Months: -0.04,
    variants: [piece('Standard', 1)],
    products: [
      ['Logitech', 'M331 Silent Mouse', 1650], ['Logitech', 'K380 Bluetooth Keyboard', 3900], ['Logitech', 'MK270 Combo', 2650],
      ['Logitech', 'C270 HD Webcam', 2700], ['A4Tech', 'FG1010 Wireless Combo', 1950], ['Fantech', 'X17 Gaming Mouse', 1450],
      ['Redragon', 'K552 Mechanical Keyboard', 3950], ['TP-Link', 'Archer C6 Router', 3450], ['TP-Link', 'Deco M4 Mesh (2-pack)', 9900],
      ['Tenda', 'AC10 Router', 2950], ['Mercusys', 'MW325R Router', 1350], ['SanDisk', 'Ultra 64GB USB 3.0', 750],
      ['SanDisk', 'Extreme 1TB Portable SSD', 11500], ['Kingston', 'A400 480GB SSD', 3600], ['Samsung', '980 1TB NVMe SSD', 9200],
      ['Seagate', 'Expansion 2TB HDD', 8200], ['WD', 'My Passport 1TB', 6400], ['Xiaomi', '20000mAh Power Bank', 2650],
      ['Anker', 'PowerCore 10000', 2900], ['Baseus', '65W GaN Charger', 3300], ['Asus', 'VY249HE 24" Monitor', 13900],
      ['Samsung', '24" Curved Monitor', 15500],
    ],
  },
  {
    name: 'Wearables',
    group: 'electronics',
    trendPer6Months: -0.06,
    variants: [piece('Standard', 1)],
    products: [
      ['Xiaomi', 'Redmi Watch 4', 9500], ['Xiaomi', 'Smart Band 8', 3990], ['Samsung', 'Galaxy Watch6 40mm', 27900],
      ['Samsung', 'Galaxy Fit3', 6500], ['Samsung', 'Galaxy Buds FE', 8900], ['Amazfit', 'Bip 5', 8300], ['Amazfit', 'GTR 4', 19500],
      ['Huawei', 'Band 9', 5200], ['Huawei', 'Watch Fit 3', 14500], ['Kieslect', 'Ks Pro Calling Watch', 4900],
      ['Haylou', 'Solar Plus RT3', 3600], ['Realme', 'Watch S2', 6900],
    ],
  },
  {
    name: 'Rice & Grains',
    group: 'grocery',
    trendPer6Months: 0.07,
    variants: [
      { label: '1 kg', quantity: 1, unit: 'kg', factor: 1 },
      { label: '5 kg', quantity: 5, unit: 'kg', factor: 4.75 },
    ],
    products: [
      ['Pran', 'Miniket Rice', 78], ['ACI', 'Pure Miniket Rice', 80], ['Chashi', 'Aromatic Chinigura Rice', 155],
      ['Fresh', 'Basmati Rice', 260], ['Teer', 'Najirshail Rice', 92], ['Radhuni', 'Polao Rice', 150],
      ['ACI', 'Pure Atta', 62], ['Teer', 'Atta', 60], ['Fresh', 'Maida', 68], ['Pran', 'Red Lentil (Masoor Dal)', 135],
      ['ACI', 'Pure Moshur Dal', 140], ['Teer', 'Suji', 85], ['Pran', 'Chira (Flattened Rice)', 95],
      ['Fresh', 'Chickpeas (Boot Dal)', 120], ['Teer', 'Sugar', 135], ['Fresh', 'Refined Sugar', 132],
    ],
  },
  {
    name: 'Cooking Oil',
    group: 'grocery',
    trendPer6Months: 0.06,
    variants: [
      { label: '1 L', quantity: 1, unit: 'l', factor: 1 },
      { label: '5 L', quantity: 5, unit: 'l', factor: 4.8 },
    ],
    products: [
      ['Teer', 'Soybean Oil', 175], ['Fresh', 'Soybean Oil', 173], ['Rupchanda', 'Soybean Oil', 176], ['Pusti', 'Soybean Oil', 172],
      ['Radhuni', 'Mustard Oil', 290], ['Teer', 'Rice Bran Oil', 210], ['Pran', 'Mustard Oil', 285], ['Bashundhara', 'Soybean Oil', 171],
    ],
  },
  {
    name: 'Spices',
    group: 'grocery',
    trendPer6Months: 0.05,
    variants: [
      { label: '100 g', quantity: 100, unit: 'g', factor: 1 },
      { label: '200 g', quantity: 200, unit: 'g', factor: 1.9 },
    ],
    products: [
      ['Radhuni', 'Turmeric Powder', 75], ['Radhuni', 'Chili Powder', 85], ['Radhuni', 'Cumin Powder', 140],
      ['Pran', 'Turmeric Powder', 72], ['Pran', 'Coriander Powder', 60], ['ACI', 'Pure Chili Powder', 82],
      ['Radhuni', 'Biryani Masala', 65], ['Bashundhara', 'Garam Masala', 110],
    ],
  },
  {
    name: 'Snacks & Biscuits',
    group: 'grocery',
    trendPer6Months: 0.04,
    variants: [{ label: 'Pack', quantity: 1, unit: 'pcs', factor: 1 }],
    products: [
      ['Pran', 'Potato Crackers Family Pack', 90], ['Pran', 'Chanachur 300g', 85], ['Bombay Sweets', 'Potato Chips', 30],
      ['Bombay Sweets', 'Ring Chips', 25], ['Olympic', 'Energy Plus Biscuit', 30], ['Olympic', 'Nutty Biscuit', 25],
      ['Danish', 'Lexus Vegetable Crackers', 50], ['Bisk Club', 'Choco Cookies', 40], ['Haque', 'Mr. Cookie', 35],
      ['Cocola', 'Egg Noodles 4-pack', 75], ['Maggi', '2-Minute Noodles 8-pack', 190], ['Mr. Noodles', 'Masala 8-pack', 150],
      ['Pringles', 'Original 107g', 260], ['Lay\'s', 'Classic Salted 52g', 50],
    ],
  },
  {
    name: 'Beverages',
    group: 'grocery',
    trendPer6Months: 0.05,
    variants: [
      { label: '500 ml', quantity: 500, unit: 'ml', factor: 1 },
      { label: '1.25 L', quantity: 1250, unit: 'ml', factor: 2.2 },
    ],
    products: [
      ['Coca-Cola', 'Classic Soft Drink', 40], ['Pepsi', 'Cola Soft Drink', 40], ['Pran', 'Frooto Mango Juice', 45], ['Pran', 'Drinko Litchi', 35],
      ['Akij', 'Mojo', 35], ['Akij', 'Speed Energy Drink', 35], ['Mum', 'Drinking Water', 20], ['Kinley', 'Drinking Water', 20],
      ['Shezan', 'Mango Juice', 50], ['7Up', 'Lemon Soft Drink', 40],
    ],
  },
  {
    name: 'Tea & Coffee',
    group: 'grocery',
    trendPer6Months: 0.05,
    variants: [
      { label: '200 g', quantity: 200, unit: 'g', factor: 1 },
      { label: '400 g', quantity: 400, unit: 'g', factor: 1.9 },
    ],
    products: [
      ['Ispahani', 'Mirzapore Best Leaf Tea', 160], ['Ispahani', 'Blender\'s Choice Tea', 145], ['Seylon', 'Family Blend Tea', 150],
      ['Tetley', 'Premium Tea', 170], ['Nescafe', 'Classic Instant Coffee', 520], ['Kazi & Kazi', 'Green Tea', 210],
    ],
  },
  {
    name: 'Dairy',
    group: 'grocery',
    trendPer6Months: 0.06,
    variants: [
      { label: '500 g', quantity: 500, unit: 'g', factor: 1 },
      { label: '1 kg', quantity: 1000, unit: 'g', factor: 1.95 },
    ],
    products: [
      ['Marks', 'Full Cream Milk Powder', 450], ['Dano', 'Daily Pusti Milk Powder', 430], ['Diploma', 'Instant Milk Powder', 480],
      ['Nido', 'Fortified Milk Powder', 520], ['Pran', 'Dairy Ghee', 650], ['Aarong', 'Dairy Butter', 280], ['Milk Vita', 'Butter', 260],
    ],
  },
  {
    name: 'Personal Care',
    group: 'grocery',
    trendPer6Months: 0.04,
    variants: [{ label: 'Standard', quantity: 1, unit: 'pcs', factor: 1 }],
    products: [
      ['Lux', 'Soft Touch Soap 150g', 75], ['Lifebuoy', 'Total Soap 150g', 65], ['Dettol', 'Original Soap 125g', 70],
      ['Sunsilk', 'Shampoo 375ml', 480], ['Head & Shoulders', 'Shampoo 330ml', 560], ['Pepsodent', 'Toothpaste 200g', 165],
      ['Colgate', 'MaxFresh 150g', 175], ['Closeup', 'Toothpaste 145g', 150], ['Meril', 'Baby Lotion 200ml', 260],
      ['Vaseline', 'Body Lotion 300ml', 520], ['Nivea', 'Men Face Wash 100ml', 390], ['Gillette', 'Guard Razor', 95],
    ],
  },
  {
    name: 'Household Cleaning',
    group: 'grocery',
    trendPer6Months: 0.04,
    variants: [{ label: 'Standard', quantity: 1, unit: 'pcs', factor: 1 }],
    products: [
      ['Wheel', 'Washing Powder 1kg', 150], ['Surf Excel', 'Washing Powder 1kg', 260], ['Rin', 'Washing Powder 1kg', 165],
      ['Vim', 'Dishwashing Liquid 500ml', 115], ['Harpic', 'Toilet Cleaner 750ml', 210], ['Lizol', 'Floor Cleaner 500ml', 190],
      ['Savlon', 'Antiseptic Liquid 500ml', 230], ['ACI', 'Aerosol Insect Spray 475ml', 360], ['Godrej', 'Good Knight Refill', 95],
    ],
  },
  {
    name: 'Baby Care',
    group: 'grocery',
    trendPer6Months: 0.05,
    variants: [{ label: 'Pack', quantity: 1, unit: 'pcs', factor: 1 }],
    products: [
      ['Huggies', 'Dry Diapers M 42pcs', 1450], ['Pampers', 'Baby-Dry M 50pcs', 1750], ['MamyPoko', 'Pants M 44pcs', 1550],
      ['Johnson\'s', 'Baby Powder 200g', 310], ['Johnson\'s', 'Baby Shampoo 200ml', 360], ['Nestle', 'Cerelac Wheat 400g', 620],
      ['Lactogen', 'Formula Stage 1 350g', 880], ['Meril', 'Baby Wipes 80pcs', 230],
    ],
  },
];
