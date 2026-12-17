// Maharashtra administrative dataset: all 36 districts and their talukas (tehsils),
// plus approximate tile positions for the schematic district activity map.
// Taluka lists follow the Maharashtra Revenue Department taluka list (359 entries; Mumbai City has no
// sub-division and is listed as a single unit). Renamed districts use their current official names
// (Ahilyanagar, Chhatrapati Sambhajinagar, Dharashiv).

export interface DistrictInfo {
  name: string;
  division: 'Konkan' | 'Pune' | 'Nashik' | 'Chhatrapati Sambhajinagar' | 'Amravati' | 'Nagpur';
  talukas: string[];
  tile: { col: number; row: number };
}

export const DISTRICTS: DistrictInfo[] = [
  { name: 'Ahilyanagar', division: 'Nashik', tile: { col: 1, row: 2 }, talukas: ['Ahilyanagar', 'Akole', 'Jamkhed', 'Karjat', 'Kopargaon', 'Nevasa', 'Parner', 'Pathardi', 'Rahata', 'Rahuri', 'Sangamner', 'Shevgaon', 'Shrigonda', 'Shrirampur'] },
  { name: 'Akola', division: 'Amravati', tile: { col: 5, row: 0 }, talukas: ['Akola', 'Akot', 'Balapur', 'Barshitakli', 'Murtijapur', 'Patur', 'Telhara'] },
  { name: 'Amravati', division: 'Amravati', tile: { col: 6, row: 0 }, talukas: ['Achalpur', 'Amravati', 'Anjangaon Surji', 'Bhatkuli', 'Chandur Bazar', 'Chandur Railway', 'Chikhaldara', 'Daryapur', 'Dhamangaon Railway', 'Dharni', 'Morshi', 'Nandgaon Khandeshwar', 'Teosa', 'Warud'] },
  { name: 'Beed', division: 'Chhatrapati Sambhajinagar', tile: { col: 2, row: 2 }, talukas: ['Ambajogai', 'Ashti', 'Beed', 'Dharur', 'Georai', 'Kaij', 'Majalgaon', 'Parli', 'Patoda', 'Shirur Kasar', 'Wadwani'] },
  { name: 'Bhandara', division: 'Nagpur', tile: { col: 8, row: 0 }, talukas: ['Bhandara', 'Lakhandur', 'Lakhani', 'Mohadi', 'Pauni', 'Sakoli', 'Tumsar'] },
  { name: 'Buldhana', division: 'Amravati', tile: { col: 4, row: 0 }, talukas: ['Buldhana', 'Chikhli', 'Deulgaon Raja', 'Jalgaon Jamod', 'Khamgaon', 'Lonar', 'Malkapur', 'Mehkar', 'Motala', 'Nandura', 'Sangrampur', 'Shegaon', 'Sindkhed Raja'] },
  { name: 'Chandrapur', division: 'Nagpur', tile: { col: 7, row: 1 }, talukas: ['Ballarpur', 'Bhadravati', 'Brahmapuri', 'Chandrapur', 'Chimur', 'Gondpipri', 'Jiwati', 'Korpana', 'Mul', 'Nagbhid', 'Pombhurna', 'Rajura', 'Saoli', 'Sindewahi', 'Warora'] },
  { name: 'Chhatrapati Sambhajinagar', division: 'Chhatrapati Sambhajinagar', tile: { col: 2, row: 1 }, talukas: ['Chhatrapati Sambhajinagar', 'Gangapur', 'Kannad', 'Khuldabad', 'Paithan', 'Phulambri', 'Sillod', 'Soegaon', 'Vaijapur'] },
  { name: 'Dharashiv', division: 'Chhatrapati Sambhajinagar', tile: { col: 4, row: 3 }, talukas: ['Bhum', 'Dharashiv', 'Kalamb', 'Lohara', 'Paranda', 'Tuljapur', 'Umarga', 'Washi'] },
  { name: 'Dhule', division: 'Nashik', tile: { col: 2, row: 0 }, talukas: ['Dhule', 'Sakri', 'Shindkheda', 'Shirpur'] },
  { name: 'Gadchiroli', division: 'Nagpur', tile: { col: 8, row: 1 }, talukas: ['Aheri', 'Armori', 'Bhamragad', 'Chamorshi', 'Desaiganj (Wadsa)', 'Dhanora', 'Etapalli', 'Gadchiroli', 'Korchi', 'Kurkheda', 'Mulchera', 'Sironcha'] },
  { name: 'Gondia', division: 'Nagpur', tile: { col: 9, row: 0 }, talukas: ['Amgaon', 'Arjuni Morgaon', 'Deori', 'Gondia', 'Goregaon', 'Sadak Arjuni', 'Salekasa', 'Tirora'] },
  { name: 'Hingoli', division: 'Chhatrapati Sambhajinagar', tile: { col: 4, row: 2 }, talukas: ['Aundha Nagnath', 'Basmat', 'Hingoli', 'Kalamnuri', 'Sengaon'] },
  { name: 'Jalgaon', division: 'Nashik', tile: { col: 3, row: 0 }, talukas: ['Amalner', 'Bhadgaon', 'Bhusawal', 'Bodwad', 'Chalisgaon', 'Chopda', 'Dharangaon', 'Erandol', 'Jalgaon', 'Jamner', 'Muktainagar', 'Pachora', 'Parola', 'Raver', 'Yawal'] },
  { name: 'Jalna', division: 'Chhatrapati Sambhajinagar', tile: { col: 3, row: 1 }, talukas: ['Ambad', 'Badnapur', 'Bhokardan', 'Ghansawangi', 'Jafrabad', 'Jalna', 'Mantha', 'Partur'] },
  { name: 'Kolhapur', division: 'Pune', tile: { col: 2, row: 5 }, talukas: ['Ajara', 'Bhudargad', 'Chandgad', 'Gadhinglaj', 'Gaganbawada', 'Hatkanangale', 'Kagal', 'Karvir', 'Panhala', 'Radhanagari', 'Shahuwadi', 'Shirol'] },
  { name: 'Latur', division: 'Chhatrapati Sambhajinagar', tile: { col: 5, row: 3 }, talukas: ['Ahmadpur', 'Ausa', 'Chakur', 'Deoni', 'Jalkot', 'Latur', 'Nilanga', 'Renapur', 'Shirur Anantpal', 'Udgir'] },
  { name: 'Mumbai City', division: 'Konkan', tile: { col: 0, row: 4 }, talukas: ['Mumbai City'] },
  { name: 'Mumbai Suburban', division: 'Konkan', tile: { col: 0, row: 3 }, talukas: ['Andheri', 'Borivali', 'Kurla'] },
  { name: 'Nagpur', division: 'Nagpur', tile: { col: 7, row: 0 }, talukas: ['Bhiwapur', 'Hingna', 'Kalmeshwar', 'Kamptee', 'Katol', 'Kuhi', 'Mauda', 'Nagpur Rural', 'Nagpur Urban', 'Narkhed', 'Parseoni', 'Ramtek', 'Savner', 'Umred'] },
  { name: 'Nanded', division: 'Chhatrapati Sambhajinagar', tile: { col: 5, row: 2 }, talukas: ['Ardhapur', 'Bhokar', 'Biloli', 'Deglur', 'Dharmabad', 'Hadgaon', 'Himayatnagar', 'Kandhar', 'Kinwat', 'Loha', 'Mahur', 'Mudkhed', 'Mukhed', 'Naigaon', 'Nanded', 'Umri'] },
  { name: 'Nandurbar', division: 'Nashik', tile: { col: 1, row: 0 }, talukas: ['Akkalkuwa', 'Akrani (Dhadgaon)', 'Nandurbar', 'Navapur', 'Shahada', 'Taloda'] },
  { name: 'Nashik', division: 'Nashik', tile: { col: 1, row: 1 }, talukas: ['Baglan (Satana)', 'Chandwad', 'Deola', 'Dindori', 'Igatpuri', 'Kalwan', 'Malegaon', 'Nandgaon', 'Nashik', 'Niphad', 'Peth', 'Sinnar', 'Surgana', 'Trimbakeshwar', 'Yeola'] },
  { name: 'Palghar', division: 'Konkan', tile: { col: 0, row: 1 }, talukas: ['Dahanu', 'Jawhar', 'Mokhada', 'Palghar', 'Talasari', 'Vasai', 'Vikramgad', 'Wada'] },
  { name: 'Parbhani', division: 'Chhatrapati Sambhajinagar', tile: { col: 3, row: 2 }, talukas: ['Gangakhed', 'Jintur', 'Manwat', 'Palam', 'Parbhani', 'Pathri', 'Purna', 'Sailu', 'Sonpeth'] },
  { name: 'Pune', division: 'Pune', tile: { col: 2, row: 3 }, talukas: ['Ambegaon', 'Baramati', 'Bhor', 'Daund', 'Haveli', 'Indapur', 'Junnar', 'Khed', 'Maval', 'Mulshi', 'Pune City', 'Purandar', 'Shirur', 'Velhe (Rajgad)'] },
  { name: 'Raigad', division: 'Konkan', tile: { col: 1, row: 3 }, talukas: ['Alibag', 'Karjat', 'Khalapur', 'Mahad', 'Mangaon', 'Mhasala', 'Murud', 'Panvel', 'Pen', 'Poladpur', 'Roha', 'Shrivardhan', 'Sudhagad (Pali)', 'Tala', 'Uran'] },
  { name: 'Ratnagiri', division: 'Konkan', tile: { col: 1, row: 4 }, talukas: ['Chiplun', 'Dapoli', 'Guhagar', 'Khed', 'Lanja', 'Mandangad', 'Rajapur', 'Ratnagiri', 'Sangameshwar'] },
  { name: 'Sangli', division: 'Pune', tile: { col: 3, row: 4 }, talukas: ['Atpadi', 'Jat', 'Kadegaon', 'Kavathe Mahankal', 'Khanapur (Vita)', 'Miraj', 'Palus', 'Shirala', 'Tasgaon', 'Walwa (Islampur)'] },
  { name: 'Satara', division: 'Pune', tile: { col: 2, row: 4 }, talukas: ['Jaoli', 'Karad', 'Khandala', 'Khatav', 'Koregaon', 'Mahabaleshwar', 'Man', 'Patan', 'Phaltan', 'Satara', 'Wai'] },
  { name: 'Sindhudurg', division: 'Konkan', tile: { col: 1, row: 5 }, talukas: ['Devgad', 'Dodamarg', 'Kankavli', 'Kudal', 'Malvan', 'Sawantwadi', 'Vaibhavwadi', 'Vengurla'] },
  { name: 'Solapur', division: 'Pune', tile: { col: 3, row: 3 }, talukas: ['Akkalkot', 'Barshi', 'Karmala', 'Madha', 'Malshiras', 'Mangalvedhe', 'Mohol', 'Pandharpur', 'Sangole', 'Solapur North', 'Solapur South'] },
  { name: 'Thane', division: 'Konkan', tile: { col: 0, row: 2 }, talukas: ['Ambarnath', 'Bhiwandi', 'Kalyan', 'Murbad', 'Shahapur', 'Thane', 'Ulhasnagar'] },
  { name: 'Wardha', division: 'Nagpur', tile: { col: 6, row: 1 }, talukas: ['Arvi', 'Ashti', 'Deoli', 'Hinganghat', 'Karanja', 'Samudrapur', 'Seloo', 'Wardha'] },
  { name: 'Washim', division: 'Amravati', tile: { col: 4, row: 1 }, talukas: ['Karanja', 'Malegaon', 'Mangrulpir', 'Manora', 'Risod', 'Washim'] },
  { name: 'Yavatmal', division: 'Amravati', tile: { col: 5, row: 1 }, talukas: ['Arni', 'Babhulgaon', 'Darwha', 'Digras', 'Ghatanji', 'Kalamb', 'Kelapur (Pandharkawada)', 'Mahagaon', 'Maregaon', 'Ner', 'Pusad', 'Ralegaon', 'Umarkhed', 'Wani', 'Yavatmal', 'Zari Jamani'] },
];

export const DISTRICT_NAMES = DISTRICTS.map((d) => d.name);

export const getTalukas = (district: string): string[] =>
  DISTRICTS.find((d) => d.name === district)?.talukas ?? [];

export const TOTAL_TALUKAS = DISTRICTS.reduce((s, d) => s + d.talukas.length, 0);
