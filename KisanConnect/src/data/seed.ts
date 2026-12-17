// Demonstration dataset for the prototype. All names, businesses, prices and quantities are
// realistic but fictional sample data. Dates are generated relative to "today" so the demo stays fresh.
import type {
  AppNotification, BulkRequirement, Complaint, Conversation, Database, Listing, ListingReport,
  Order, OrderStatus, Review, User,
} from '../types';

export const DB_VERSION = 4;

const DAY = 86_400_000;
const iso = (offsetDays: number, hour = 10, minute = 0) => {
  const d = new Date(Date.now() + offsetDays * DAY);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};
const dateOnly = (offsetDays: number) => iso(offsetDays).slice(0, 10);

const user = (u: Partial<User> & Pick<User, 'id' | 'name' | 'role' | 'email' | 'mobile' | 'businessName' | 'location'>): User => ({
  password: u.role === 'farmer' ? 'farmer123' : u.role === 'buyer' ? 'buyer123' : 'admin123',
  address: `${u.location.village}, Tal. ${u.location.taluka}, Dist. ${u.location.district}, Maharashtra`,
  verification: 'verified',
  createdAt: iso(-120),
  savedListingIds: [],
  recentlyViewedFarmerIds: [],
  documentName: u.role === 'admin' ? undefined : 'aadhaar_and_7-12_extract.pdf',
  ...u,
});

const users: User[] = [
  // ---- Farmers ----
  user({ id: 'f1', name: 'Sanket Dhumal', role: 'farmer', email: 'sanket@kisanconnect.in', mobile: '9876543210', businessName: 'Dhumal Agro Farms', location: { district: 'Chhatrapati Sambhajinagar', taluka: 'Paithan', village: 'Pachod' }, createdAt: iso(-160) }),
  user({ id: 'f2', name: 'Rajendra Patil', role: 'farmer', email: 'rajendra.patil@example.in', mobile: '9822011122', businessName: 'Patil Kanda & Draksha Farm', location: { district: 'Nashik', taluka: 'Niphad', village: 'Lasalgaon' }, createdAt: iso(-150) }),
  user({ id: 'f3', name: 'Sunita Jadhav', role: 'farmer', email: 'sunita.jadhav@example.in', mobile: '9890233344', businessName: 'Jadhav Vegetable Farm', location: { district: 'Pune', taluka: 'Junnar', village: 'Narayangaon' }, createdAt: iso(-140) }),
  user({ id: 'f4', name: 'Vitthal Shinde', role: 'farmer', email: 'vitthal.shinde@example.in', mobile: '9765044455', businessName: 'Shinde Pomegranate Orchard', location: { district: 'Solapur', taluka: 'Sangole', village: 'Mahud' }, createdAt: iso(-135) }),
  user({ id: 'f5', name: 'Ganesh Pawar', role: 'farmer', email: 'ganesh.pawar@example.in', mobile: '9423055566', businessName: 'Pawar Banana Plantation', location: { district: 'Jalgaon', taluka: 'Raver', village: 'Savda' }, createdAt: iso(-130) }),
  user({ id: 'f6', name: 'Prakash Deshmukh', role: 'farmer', email: 'prakash.deshmukh@example.in', mobile: '9370066677', businessName: 'Deshmukh Santra Bagh', location: { district: 'Nagpur', taluka: 'Katol', village: 'Metpanjra' }, createdAt: iso(-120) }),
  user({ id: 'f7', name: 'Anil Kale', role: 'farmer', email: 'anil.kale@example.in', mobile: '9604077788', businessName: 'Kale Krishi Farm', location: { district: 'Latur', taluka: 'Ausa', village: 'Killari' }, createdAt: iso(-110) }),
  user({ id: 'f8', name: 'Rekha More', role: 'farmer', email: 'rekha.more@example.in', mobile: '9561088899', businessName: 'More Haldi Utpadak', location: { district: 'Sangli', taluka: 'Miraj', village: 'Mhaisal' }, createdAt: iso(-100) }),
  user({ id: 'f9', name: 'Dattatray Gaikwad', role: 'farmer', email: 'dattatray.gaikwad@example.in', mobile: '9405099900', businessName: 'Gaikwad Hapus Orchard', location: { district: 'Ratnagiri', taluka: 'Ratnagiri', village: 'Pawas' }, createdAt: iso(-95) }),
  user({ id: 'f10', name: 'Balasaheb Kadam', role: 'farmer', email: 'balasaheb.kadam@example.in', mobile: '9850012345', businessName: 'Kadam Shetkari Farm', location: { district: 'Ahilyanagar', taluka: 'Rahuri', village: 'Deolali Pravara' }, createdAt: iso(-80) }),
  user({ id: 'f11', name: 'Shivaji Bhosale', role: 'farmer', email: 'shivaji.bhosale@example.in', mobile: '9922023456', businessName: 'Bhosale Cotton Farm', location: { district: 'Yavatmal', taluka: 'Pusad', village: 'Shembalpimpri' }, createdAt: iso(-70) }),
  user({ id: 'f12', name: 'Nilesh Wankhede', role: 'farmer', email: 'nilesh.wankhede@example.in', mobile: '9881034567', businessName: 'Wankhede Paddy Farm', location: { district: 'Chandrapur', taluka: 'Brahmapuri', village: 'Mendki' }, createdAt: iso(-60) }),
  user({ id: 'f13', name: 'Manohar Ghuge', role: 'farmer', email: 'manohar.ghuge@example.in', mobile: '9767045678', businessName: 'Ghuge Millet Farm', location: { district: 'Beed', taluka: 'Georai', village: 'Talwada' }, createdAt: iso(-6), verification: 'pending' }),
  user({ id: 'f14', name: 'Sarika Thakare', role: 'farmer', email: 'sarika.thakare@example.in', mobile: '9689056789', businessName: 'Thakare Orange Orchard', location: { district: 'Amravati', taluka: 'Warud', village: 'Benoda' }, createdAt: iso(-3), verification: 'pending' }),
  user({ id: 'f15', name: 'Yogesh Borse', role: 'farmer', email: 'yogesh.borse@example.in', mobile: '9545067890', businessName: 'Borse Chilli Farm', location: { district: 'Nandurbar', taluka: 'Shahada', village: 'Mhasawad' }, createdAt: iso(-2), verification: 'pending' }),
  // ---- Institutional buyers ----
  user({ id: 'b1', name: 'Amit Kulkarni', role: 'buyer', businessType: 'hotel', email: 'amit@hotelrama.in', mobile: '9123456780', businessName: 'Hotel Rama International', location: { district: 'Chhatrapati Sambhajinagar', taluka: 'Chhatrapati Sambhajinagar', village: 'CIDCO N-1' }, createdAt: iso(-155) }),
  user({ id: 'b2', name: 'Prashant Joshi', role: 'buyer', businessType: 'mess', email: 'prashant@shreesaimess.in', mobile: '9011223344', businessName: 'Shree Sai Students Mess', location: { district: 'Pune', taluka: 'Pune City', village: 'Kothrud' }, createdAt: iso(-145) }),
  user({ id: 'b3', name: 'Vaishali Deshpande', role: 'buyer', businessType: 'canteen', email: 'vaishali@geca-canteen.in', mobile: '9021334455', businessName: 'Engineering Campus Hostel Canteen', location: { district: 'Chhatrapati Sambhajinagar', taluka: 'Chhatrapati Sambhajinagar', village: 'Osmanpura' }, createdAt: iso(-125) }),
  user({ id: 'b4', name: 'Sameer Inamdar', role: 'buyer', businessType: 'catering', email: 'sameer@royalcaterers.in', mobile: '9031445566', businessName: 'Royal Wedding Caterers', location: { district: 'Nashik', taluka: 'Nashik', village: 'Gangapur Road' }, createdAt: iso(-115) }),
  user({ id: 'b5', name: 'Kiran Wagh', role: 'buyer', businessType: 'restaurant', email: 'kiran@vidarbhapalace.in', mobile: '9041556677', businessName: 'Vidarbha Palace Restaurant', location: { district: 'Nagpur', taluka: 'Nagpur Urban', village: 'Dharampeth' }, createdAt: iso(-90) }),
  user({ id: 'b6', name: 'Meera Apte', role: 'buyer', businessType: 'hospital', email: 'meera@sahyadrikitchen.in', mobile: '9051667788', businessName: 'Sahyadri Hospital Kitchen', location: { district: 'Pune', taluka: 'Haveli', village: 'Hadapsar' }, createdAt: iso(-4), verification: 'pending' }),
  user({ id: 'b7', name: 'Rohit Sawant', role: 'buyer', businessType: 'contractor', email: 'rohit@annapurnafoods.in', mobile: '9061778899', businessName: 'Annapurna Food Services', location: { district: 'Mumbai Suburban', taluka: 'Andheri', village: 'Marol' }, createdAt: iso(-1), verification: 'pending' }),
  user({ id: 'b8', name: 'Snehal Kshirsagar', role: 'buyer', businessType: 'hostel', email: 'snehal@vidyahostel.in', mobile: '9071889900', businessName: 'Vidya Girls Hostel', location: { district: 'Kolhapur', taluka: 'Karvir', village: 'Rajarampuri' }, createdAt: iso(-75) }),
  // ---- Admin ----
  user({ id: 'a1', name: 'Platform Administrator', role: 'admin', email: 'admin@kisanconnect.in', mobile: '9000000000', businessName: 'KisanConnect Operations', location: { district: 'Chhatrapati Sambhajinagar', taluka: 'Chhatrapati Sambhajinagar', village: 'Station Road' } }),
];

users.find((u) => u.id === 'b1')!.savedListingIds = ['l1', 'l4', 'l9'];
users.find((u) => u.id === 'b1')!.recentlyViewedFarmerIds = ['f1', 'f2', 'f4'];

let lid = 0;
const listing = (l: Omit<Listing, 'id' | 'images' | 'status' | 'views' | 'createdAt'> & Partial<Listing> & { ageDays: number }): Listing => {
  lid += 1;
  const { ageDays, ...rest } = l;
  return { id: `l${lid}`, images: [], status: 'active', views: 20 + ((lid * 37) % 180), createdAt: iso(-ageDays, 9 + (lid % 8)), ...rest };
};
const loc = (id: string) => users.find((u) => u.id === id)!.location;

const listings: Listing[] = [
  listing({ farmerId: 'f1', productKey: 'onion', category: 'vegetables', description: 'Red onion (Nashik Red variety) from drip-irrigated field. Harvesting starts tomorrow; well-cured bulbs, 45–60 mm size. Suitable for hotels and mess kitchens.', quantity: 5000, unit: 'kg', price: 20, grade: 'A', location: loc('f1'), availability: 'upcoming', harvestDate: dateOnly(1), cropStage: 'harvestReady', ageDays: 2 }),
  listing({ farmerId: 'f1', productKey: 'tomato', category: 'vegetables', description: 'Firm hybrid tomatoes, freshly picked and crated. Ideal for gravies and salads in bulk kitchens.', quantity: 2500, unit: 'kg', price: 14, grade: 'A', location: loc('f1'), availability: 'ready', dispatchDate: dateOnly(0), ageDays: 1 }),
  listing({ farmerId: 'f1', productKey: 'sweetLime', category: 'fruits', description: 'Mosambi from Paithan orchard, juicy and thin-skinned. Expected harvest in about three weeks.', quantity: 8, unit: 'ton', price: 32, grade: 'A', location: loc('f1'), availability: 'upcoming', harvestDate: dateOnly(21), cropStage: 'fruiting', ageDays: 5 }),
  listing({ farmerId: 'f2', productKey: 'onion', category: 'vegetables', description: 'Lasalgaon summer onion, dry and well-stored. Ready for immediate dispatch in 50 kg bags.', quantity: 12000, unit: 'kg', price: 18, grade: 'A', location: loc('f2'), availability: 'ready', dispatchDate: dateOnly(1), ageDays: 3 }),
  listing({ farmerId: 'f2', productKey: 'grapes', category: 'fruits', description: 'Thompson Seedless grapes, export-quality bunches. Harvest expected next week.', quantity: 6, unit: 'ton', price: 55, grade: 'A', location: loc('f2'), availability: 'upcoming', harvestDate: dateOnly(7), cropStage: 'maturing', ageDays: 4 }),
  listing({ farmerId: 'f3', productKey: 'tomato', category: 'vegetables', description: 'Narayangaon tomatoes, medium size, uniform colour. Packed in 25 kg crates.', quantity: 4000, unit: 'kg', price: 12, grade: 'B', location: loc('f3'), availability: 'ready', dispatchDate: dateOnly(0), ageDays: 2 }),
  listing({ farmerId: 'f3', productKey: 'cabbage', category: 'vegetables', description: 'Compact green cabbage heads, 1–1.5 kg each.', quantity: 3000, unit: 'kg', price: 9, grade: 'A', location: loc('f3'), availability: 'ready', dispatchDate: dateOnly(1), ageDays: 22 }),
  listing({ farmerId: 'f3', productKey: 'cauliflower', category: 'vegetables', description: 'White, tight curds. Harvesting in 10 days.', quantity: 2000, unit: 'kg', price: 16, grade: 'A', location: loc('f3'), availability: 'upcoming', harvestDate: dateOnly(10), cropStage: 'maturing', ageDays: 3 }),
  listing({ farmerId: 'f4', productKey: 'pomegranate', category: 'fruits', description: 'Bhagwa pomegranate, deep red arils. Sorted by size (250 g+).', quantity: 10, unit: 'ton', price: 85, grade: 'A', location: loc('f4'), availability: 'ready', dispatchDate: dateOnly(2), ageDays: 4 }),
  listing({ farmerId: 'f5', productKey: 'banana', category: 'fruits', description: 'Jalgaon G-9 banana, GI-tagged region. Harvest in two weeks; can supply weekly lots.', quantity: 20, unit: 'ton', price: 16, grade: 'A', location: loc('f5'), availability: 'upcoming', harvestDate: dateOnly(14), cropStage: 'fruiting', ageDays: 40 }),
  listing({ farmerId: 'f6', productKey: 'orange', category: 'fruits', description: 'Nagpur Santra (Ambia bahar). Sweet and juicy, ideal for juice counters.', quantity: 15, unit: 'ton', price: 38, grade: 'A', location: loc('f6'), availability: 'ready', dispatchDate: dateOnly(1), ageDays: 5 }),
  listing({ farmerId: 'f7', productKey: 'soybean', category: 'oilseeds', description: 'Clean soybean, moisture below 12%. Stored in warehouse, ready for lifting.', quantity: 120, unit: 'quintal', price: 4600, grade: 'A', location: loc('f7'), availability: 'ready', dispatchDate: dateOnly(2), ageDays: 35 }),
  listing({ farmerId: 'f7', productKey: 'turDal', category: 'pulses', description: 'Tur (arhar) from Latur belt. Crop in podding stage; expected harvest in about five weeks.', quantity: 60, unit: 'quintal', price: 7800, grade: 'A', location: loc('f7'), availability: 'upcoming', harvestDate: dateOnly(35), cropStage: 'flowering', ageDays: 9 }),
  listing({ farmerId: 'f8', productKey: 'turmeric', category: 'spices', description: 'Sangli turmeric (Selam variety), polished fingers, high curcumin.', quantity: 50, unit: 'quintal', price: 14500, grade: 'A', location: loc('f8'), availability: 'ready', dispatchDate: dateOnly(3), ageDays: 60 }),
  listing({ farmerId: 'f8', productKey: 'grapes', category: 'fruits', description: 'Sharad Seedless black grapes. Harvest in about 18 days.', quantity: 4, unit: 'ton', price: 62, grade: 'B', location: loc('f8'), availability: 'upcoming', harvestDate: dateOnly(18), cropStage: 'maturing', ageDays: 7 }),
  listing({ farmerId: 'f9', productKey: 'mango', category: 'fruits', description: 'Ratnagiri Hapus (Alphonso). Flowering done; pre-booking open for the season.', quantity: 5, unit: 'ton', price: 180, grade: 'A', location: loc('f9'), availability: 'upcoming', harvestDate: dateOnly(95), cropStage: 'flowering', ageDays: 11 }),
  listing({ farmerId: 'f10', productKey: 'wheat', category: 'grains', description: 'Lokwan wheat, cleaned and graded. Suitable for chapati flour in mess kitchens.', quantity: 80, unit: 'quintal', price: 2900, grade: 'A', location: loc('f10'), availability: 'ready', dispatchDate: dateOnly(1), ageDays: 45 }),
  listing({ farmerId: 'f10', productKey: 'onion', category: 'vegetables', description: 'Rahuri onion, medium bulbs. Harvest in 12 days.', quantity: 7000, unit: 'kg', price: 17, grade: 'B', location: loc('f10'), availability: 'upcoming', harvestDate: dateOnly(12), cropStage: 'maturing', ageDays: 6 }),
  listing({ farmerId: 'f11', productKey: 'cotton', category: 'cashCrops', description: 'Long-staple kapas, hand-picked, low trash content.', quantity: 90, unit: 'quintal', price: 7200, grade: 'A', location: loc('f11'), availability: 'ready', dispatchDate: dateOnly(4), ageDays: 75 }),
  listing({ farmerId: 'f12', productKey: 'rice', category: 'grains', description: 'Chinnor / HMT rice from Brahmapuri, aged 6 months. Ideal for hostel and hospital kitchens.', quantity: 100, unit: 'quintal', price: 4200, grade: 'A', location: loc('f12'), availability: 'ready', dispatchDate: dateOnly(2), ageDays: 100 }),
  listing({ farmerId: 'f10', productKey: 'potato', category: 'vegetables', description: 'Table potato, medium size, cold-store quality.', quantity: 6000, unit: 'kg', price: 15, grade: 'B', location: loc('f10'), availability: 'ready', dispatchDate: dateOnly(1), ageDays: 28 }),
  listing({ farmerId: 'f7', productKey: 'gram', category: 'pulses', description: 'Desi chana, bold grain. Crop standing; harvest in about seven weeks.', quantity: 40, unit: 'quintal', price: 5600, grade: 'A', location: loc('f7'), availability: 'upcoming', harvestDate: dateOnly(48), cropStage: 'vegetative', ageDays: 4 }),
  listing({ farmerId: 'f4', productKey: 'groundnut', category: 'oilseeds', description: 'Bold groundnut pods, sun-dried.', quantity: 30, unit: 'quintal', price: 6200, grade: 'B', location: loc('f4'), availability: 'ready', dispatchDate: dateOnly(2), ageDays: 130 }),
  listing({ farmerId: 'f6', productKey: 'greenChilli', category: 'vegetables', description: 'Spicy green chilli (G-4), freshly harvested.', quantity: 1500, unit: 'kg', price: 28, grade: 'A', location: loc('f6'), availability: 'ready', dispatchDate: dateOnly(0), ageDays: 1 }),
  listing({ farmerId: 'f13', productKey: 'bajra', category: 'grains', description: 'Clean bajra grain from Georai. Awaiting admin approval.', quantity: 45, unit: 'quintal', price: 2600, grade: 'B', location: loc('f13'), availability: 'ready', dispatchDate: dateOnly(3), ageDays: 1, status: 'pendingApproval' }),
  listing({ farmerId: 'f12', productKey: 'jowar', category: 'grains', description: 'White jowar (Maldandi type) — crop at grain-filling stage.', quantity: 35, unit: 'quintal', price: 3400, grade: 'A', location: loc('f12'), availability: 'upcoming', harvestDate: dateOnly(28), cropStage: 'maturing', ageDays: 2 }),
];

// ---- Conversations (enquiries + chat + negotiation) ----
const conversations: Conversation[] = [
  {
    id: 'c1', listingId: 'l1', farmerId: 'f1', buyerId: 'b1', enquiryStatus: 'accepted', negotiationStatus: 'open',
    createdAt: iso(-1, 10, 5), updatedAt: iso(0, 9, 40), unread: { f1: 1, b1: 0 },
    messages: [
      { id: 'm1', senderId: 'b1', kind: 'text', text: 'Namaste Sanket ji, we saw your upcoming onion harvest. We need 3,000 kg for Hotel Rama International.', createdAt: iso(-1, 10, 5) },
      { id: 'm2', senderId: 'f1', kind: 'text', text: 'Namaste! Yes, harvesting starts tomorrow. Grade A, 45–60 mm bulbs.', createdAt: iso(-1, 10, 22) },
      { id: 'm3', senderId: 'b1', kind: 'offer', text: '', createdAt: iso(-1, 10, 30), offer: { id: 'o1', byUserId: 'b1', price: 18, quantity: 3000, deliveryDate: dateOnly(3), status: 'countered' } },
      { id: 'm4', senderId: 'f1', kind: 'offer', text: '', createdAt: iso(-1, 11, 2), offer: { id: 'o2', byUserId: 'f1', price: 19, quantity: 3000, deliveryDate: dateOnly(2), status: 'pending' } },
      { id: 'm5', senderId: 'f1', kind: 'text', text: 'I can provide 3,000 kg at ₹19/kg, delivered the day after harvest.', createdAt: iso(-1, 11, 3) },
      { id: 'm6', senderId: 'b1', kind: 'text', text: 'Let me check with our purchase manager and confirm shortly.', createdAt: iso(0, 9, 40) },
    ],
  },
  {
    id: 'c2', listingId: 'l2', farmerId: 'f1', buyerId: 'b3', enquiryStatus: 'pending', negotiationStatus: 'open',
    createdAt: iso(0, 8, 15), updatedAt: iso(0, 8, 15), unread: { f1: 1, b3: 0 },
    messages: [
      { id: 'm7', senderId: 'b3', kind: 'text', text: 'Hello, our hostel canteen needs 800 kg tomatoes every week. Can you supply from Monday?', createdAt: iso(0, 8, 15) },
    ],
  },
  {
    id: 'c3', listingId: 'l4', farmerId: 'f2', buyerId: 'b1', enquiryStatus: 'accepted', negotiationStatus: 'dealConfirmed', agreedOfferId: 'o4', orderId: 'KC-2026-0101',
    createdAt: iso(-9, 11), updatedAt: iso(-8, 16), unread: { f2: 0, b1: 0 },
    messages: [
      { id: 'm8', senderId: 'b1', kind: 'text', text: 'Need 2,000 kg Lasalgaon onion for next week.', createdAt: iso(-9, 11) },
      { id: 'm9', senderId: 'b1', kind: 'offer', text: '', createdAt: iso(-9, 11, 10), offer: { id: 'o3', byUserId: 'b1', price: 16, quantity: 2000, deliveryDate: dateOnly(-4), status: 'countered' } },
      { id: 'm10', senderId: 'f2', kind: 'offer', text: '', createdAt: iso(-9, 13), offer: { id: 'o4', byUserId: 'f2', price: 17, quantity: 2000, deliveryDate: dateOnly(-4), status: 'accepted' } },
      { id: 'm11', senderId: 'b1', kind: 'text', text: 'Agreed. Let’s confirm.', createdAt: iso(-8, 15) },
      { id: 'm12', senderId: 'system', kind: 'system', text: 'dealConfirmed', createdAt: iso(-8, 16) },
    ],
  },
  {
    id: 'c4', listingId: 'l9', farmerId: 'f4', buyerId: 'b4', enquiryStatus: 'accepted', negotiationStatus: 'agreed', agreedOfferId: 'o6',
    createdAt: iso(-2, 12), updatedAt: iso(-1, 18), unread: { f4: 0, b4: 1 },
    messages: [
      { id: 'm13', senderId: 'b4', kind: 'text', text: 'We have a wedding season order. Need 1.5 ton Bhagwa pomegranate.', createdAt: iso(-2, 12) },
      { id: 'm14', senderId: 'b4', kind: 'offer', text: '', createdAt: iso(-2, 12, 5), offer: { id: 'o5', byUserId: 'b4', price: 78, quantity: 1.5, deliveryDate: dateOnly(5), status: 'countered' } },
      { id: 'm15', senderId: 'f4', kind: 'offer', text: '', createdAt: iso(-1, 9), offer: { id: 'o6', byUserId: 'f4', price: 82, quantity: 1.5, deliveryDate: dateOnly(5), status: 'accepted' } },
      { id: 'm16', senderId: 'b4', kind: 'text', text: 'Accepted ₹82/kg. Please confirm the deal from your side.', createdAt: iso(-1, 18) },
    ],
  },
  {
    id: 'c5', listingId: 'l11', farmerId: 'f6', buyerId: 'b5', enquiryStatus: 'accepted', negotiationStatus: 'open',
    createdAt: iso(-3, 14), updatedAt: iso(-3, 15), unread: { f6: 0, b5: 0 },
    messages: [
      { id: 'm17', senderId: 'b5', kind: 'text', text: 'Need 2 ton Santra for juice counter. Delivery in Dharampeth.', createdAt: iso(-3, 14) },
      { id: 'm18', senderId: 'f6', kind: 'text', text: 'Available. Price ₹38/kg, transport can be arranged at actual cost.', createdAt: iso(-3, 15) },
    ],
  },
];

// ---- Orders (historic orders spread across the last 6 months for analytics) ----
const statusPath: OrderStatus[] = ['confirmed', 'preparing', 'readyForDispatch', 'delivered'];
const mkHistory = (status: OrderStatus, created: number) => {
  if (status === 'cancelled') return [{ status: 'confirmed' as OrderStatus, at: iso(created) }, { status: 'cancelled' as OrderStatus, at: iso(created + 1) }];
  const idx = statusPath.indexOf(status);
  return statusPath.slice(0, idx + 1).map((s, i) => ({ status: s, at: iso(created + i) }));
};
let orderSeq = 100;
const order = (o: { listingId: string; buyerId: string; quantity: number; price: number; status: OrderStatus; ageDays: number; deliveryOffset: number; conversationId?: string }): Order => {
  orderSeq += 1;
  const l = listings.find((x) => x.id === o.listingId)!;
  return {
    id: `KC-2026-${String(orderSeq).padStart(4, '0')}`, listingId: l.id, farmerId: l.farmerId, buyerId: o.buyerId,
    productKey: l.productKey, quantity: o.quantity, unit: l.unit, price: o.price, total: Math.round(o.quantity * o.price * 100) / 100,
    deliveryDate: dateOnly(-o.ageDays + o.deliveryOffset), status: o.status, createdAt: iso(-o.ageDays), conversationId: o.conversationId,
    history: mkHistory(o.status, -o.ageDays),
  };
};

const orders: Order[] = [
  order({ listingId: 'l4', buyerId: 'b1', quantity: 2000, price: 17, status: 'delivered', ageDays: 8, deliveryOffset: 4, conversationId: 'c3' }),
  order({ listingId: 'l2', buyerId: 'b2', quantity: 1200, price: 13, status: 'readyForDispatch', ageDays: 2, deliveryOffset: 2 }),
  order({ listingId: 'l1', buyerId: 'b4', quantity: 1500, price: 20, status: 'confirmed', ageDays: 1, deliveryOffset: 4 }),
  order({ listingId: 'l3', buyerId: 'b5', quantity: 2, price: 31, status: 'preparing', ageDays: 3, deliveryOffset: 24 }),
  order({ listingId: 'l2', buyerId: 'b1', quantity: 900, price: 14, status: 'delivered', ageDays: 26, deliveryOffset: 2 }),
  order({ listingId: 'l17', buyerId: 'b2', quantity: 20, price: 2850, status: 'delivered', ageDays: 40, deliveryOffset: 3 }),
  order({ listingId: 'l20', buyerId: 'b3', quantity: 15, price: 4150, status: 'delivered', ageDays: 55, deliveryOffset: 4 }),
  order({ listingId: 'l11', buyerId: 'b5', quantity: 3, price: 36, status: 'delivered', ageDays: 70, deliveryOffset: 3 }),
  order({ listingId: 'l9', buyerId: 'b4', quantity: 2, price: 80, status: 'delivered', ageDays: 85, deliveryOffset: 3 }),
  order({ listingId: 'l14', buyerId: 'b4', quantity: 5, price: 14000, status: 'delivered', ageDays: 100, deliveryOffset: 5 }),
  order({ listingId: 'l6', buyerId: 'b8', quantity: 1000, price: 11, status: 'delivered', ageDays: 115, deliveryOffset: 2 }),
  order({ listingId: 'l12', buyerId: 'b3', quantity: 10, price: 4500, status: 'delivered', ageDays: 130, deliveryOffset: 4 }),
  order({ listingId: 'l7', buyerId: 'b2', quantity: 800, price: 9, status: 'cancelled', ageDays: 45, deliveryOffset: 3 }),
  order({ listingId: 'l21', buyerId: 'b8', quantity: 1500, price: 15, status: 'delivered', ageDays: 150, deliveryOffset: 3 }),
  order({ listingId: 'l1', buyerId: 'b3', quantity: 1000, price: 18, status: 'delivered', ageDays: 60, deliveryOffset: 3 }),
];

const reviews: Review[] = [
  { id: 'r1', orderId: 'KC-2026-0101', fromUserId: 'b1', toUserId: 'f2', rating: 5, comment: 'Excellent quality onions, delivered on time. Will order again.', createdAt: iso(-3) },
  { id: 'r2', orderId: 'KC-2026-0101', fromUserId: 'f2', toUserId: 'b1', rating: 5, comment: 'Prompt communication and fair negotiation.', createdAt: iso(-3) },
  { id: 'r3', orderId: 'KC-2026-0105', fromUserId: 'b1', toUserId: 'f1', rating: 4, comment: 'Good tomatoes, a few crates were slightly soft.', createdAt: iso(-22) },
  { id: 'r4', orderId: 'KC-2026-0115', fromUserId: 'b3', toUserId: 'f1', rating: 5, comment: 'Uniform onion size, very helpful farmer.', createdAt: iso(-56) },
  { id: 'r5', orderId: 'KC-2026-0109', fromUserId: 'b4', toUserId: 'f4', rating: 5, comment: 'Best pomegranates we have sourced for weddings.', createdAt: iso(-80) },
  { id: 'r6', orderId: 'KC-2026-0108', fromUserId: 'b5', toUserId: 'f6', rating: 4, comment: 'Sweet oranges, packing could be better.', createdAt: iso(-66) },
  { id: 'r7', orderId: 'KC-2026-0107', fromUserId: 'b3', toUserId: 'f12', rating: 5, comment: 'Good aged rice, consistent grain.', createdAt: iso(-50) },
  { id: 'r8', orderId: 'KC-2026-0106', fromUserId: 'b2', toUserId: 'f10', rating: 4, comment: 'Clean wheat, on-time delivery.', createdAt: iso(-36) },
  { id: 'r9', orderId: 'KC-2026-0105', fromUserId: 'f1', toUserId: 'b1', rating: 5, comment: 'Payment on time, clear requirements.', createdAt: iso(-22) },
];

const requirements: BulkRequirement[] = [
  { id: 'q1', buyerId: 'b1', productKey: 'onion', quantity: 5000, unit: 'kg', maxPrice: 19, deliveryDate: dateOnly(10), grade: 'A', district: 'Chhatrapati Sambhajinagar', taluka: 'Chhatrapati Sambhajinagar', businessName: 'Hotel Rama International', instructions: 'Weekly supply of 1,250 kg for 4 weeks preferred. Dry, cured bulbs only.', status: 'open', createdAt: iso(-2) },
  { id: 'q2', buyerId: 'b2', productKey: 'potato', quantity: 2000, unit: 'kg', maxPrice: 16, deliveryDate: dateOnly(6), grade: 'B', district: 'Pune', taluka: 'Pune City', businessName: 'Shree Sai Students Mess', instructions: 'Medium-size table potatoes. Delivery to Kothrud before 9 AM.', status: 'open', createdAt: iso(-1) },
  { id: 'q3', buyerId: 'b3', productKey: 'tomato', quantity: 800, unit: 'kg', maxPrice: 15, deliveryDate: dateOnly(4), grade: 'A', district: 'Chhatrapati Sambhajinagar', taluka: 'Chhatrapati Sambhajinagar', businessName: 'Engineering Campus Hostel Canteen', instructions: 'Recurring weekly requirement during semester.', status: 'open', createdAt: iso(-1) },
  { id: 'q4', buyerId: 'b4', productKey: 'grapes', quantity: 2, unit: 'ton', maxPrice: 60, deliveryDate: dateOnly(15), grade: 'A', district: 'Nashik', taluka: 'Nashik', businessName: 'Royal Wedding Caterers', instructions: 'For a wedding of 3,000 guests. Seedless only.', status: 'open', createdAt: iso(-3) },
  { id: 'q5', buyerId: 'b8', productKey: 'rice', quantity: 30, unit: 'quintal', maxPrice: 4300, deliveryDate: dateOnly(12), grade: 'A', district: 'Kolhapur', taluka: 'Karvir', businessName: 'Vidya Girls Hostel', instructions: 'Aged rice preferred, 25 kg bags.', status: 'open', createdAt: iso(-4) },
];

const notifications: AppNotification[] = [
  { id: 'n1', userId: 'f1', type: 'enquiry', params: { name: 'Vaishali Deshpande', product: 'tomato' }, link: '/messages/c2', read: false, createdAt: iso(0, 8, 15) },
  { id: 'n2', userId: 'f1', type: 'requirement', params: { product: 'onion', business: 'Hotel Rama International' }, link: '/requirements', read: false, createdAt: iso(-2) },
  { id: 'n3', userId: 'f1', type: 'listingApproved', params: { product: 'onion' }, link: '/farmer/listings', read: true, createdAt: iso(-2, 9) },
  { id: 'n4', userId: 'b1', type: 'counterOffer', params: { name: 'Sanket Dhumal', product: 'onion', price: 19 }, link: '/messages/c1', read: false, createdAt: iso(-1, 11, 2) },
  { id: 'n5', userId: 'b1', type: 'dealConfirmed', params: { orderId: 'KC-2026-0101' }, link: '/orders/KC-2026-0101', read: true, createdAt: iso(-8, 16) },
  { id: 'n6', userId: 'a1', type: 'verification', params: { name: 'Yogesh Borse', status: 'pending' }, link: '/admin?tab=verification', read: false, createdAt: iso(-2) },
  { id: 'n7', userId: 'b4', type: 'offerAccepted', params: { name: 'Vitthal Shinde', product: 'pomegranate' }, link: '/messages/c4', read: false, createdAt: iso(-1, 9) },
];

const complaints: Complaint[] = [
  { id: 'cp1', fromUserId: 'b2', againstUserId: 'f3', subject: 'Delayed delivery', message: 'Cabbage delivery arrived 6 hours late and affected our lunch service.', status: 'open', createdAt: iso(-5) },
  { id: 'cp2', fromUserId: 'f10', againstUserId: 'b2', subject: 'Order cancelled after packing', message: 'Buyer cancelled after the produce was packed and ready.', status: 'open', createdAt: iso(-4) },
  { id: 'cp3', fromUserId: 'b5', subject: 'App feedback', message: 'Please add weekly recurring orders.', status: 'resolved', createdAt: iso(-20) },
];

const reports: ListingReport[] = [
  { id: 'rp1', listingId: 'l16', byUserId: 'b2', reason: 'Price looks unrealistic for pre-booking.', status: 'open', createdAt: iso(-2) },
  { id: 'rp2', listingId: 'l23', byUserId: 'b5', reason: 'Photos missing; grade unclear.', status: 'open', createdAt: iso(-1) },
];

export const createSeedDatabase = (): Database => ({
  version: DB_VERSION,
  users: structuredClone(users),
  listings: structuredClone(listings),
  conversations: structuredClone(conversations),
  orders: structuredClone(orders),
  reviews: structuredClone(reviews),
  requirements: structuredClone(requirements),
  notifications: structuredClone(notifications),
  complaints: structuredClone(complaints),
  reports: structuredClone(reports),
  contacts: [],
});

export const DEMO_ACCOUNTS = [
  { role: 'farmer' as const, name: 'Sanket Dhumal', email: 'sanket@kisanconnect.in', password: 'farmer123' },
  { role: 'buyer' as const, name: 'Amit Kulkarni (Hotel Rama International)', email: 'amit@hotelrama.in', password: 'buyer123' },
  { role: 'admin' as const, name: 'Platform Administrator', email: 'admin@kisanconnect.in', password: 'admin123' },
];
