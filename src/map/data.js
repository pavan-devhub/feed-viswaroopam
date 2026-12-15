// Map screen: farmer data, crop status and number helpers.
// Taken from FEED_India_Farmer_Map_GoogleMaps.html. The demo farmers are generated the same
// way (same seed), so the 662 sample farmers, villages, acres and dates are unchanged.

/* ---------- helpers ---------- */
export const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
export const fmtN = (n) => Number(n).toLocaleString('en-IN');
export const fmtAc = (n) =>
  (Math.round(n * 100) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const DAY = 86400000;
const sod = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
export const TODAY = sod(new Date());
const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const fmtDate = (d) =>
  d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
export const fmtShort = (d) => d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
export const fmtMonth = (d) => d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
export const uniq = (a) => [...new Set(a)].sort((x, y) => x.localeCompare(y));
export const plural = (n, one, many) => (n === 1 ? one : many || one + 's');
function parseDate(s) {
  s = String(s || '').trim();
  let m;
  const mk = (y, mo, d) => {
    const x = new Date(y, mo - 1, d);
    return x.getFullYear() === y && x.getMonth() === mo - 1 && x.getDate() === d ? x : null;
  };
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return mk(+m[1], +m[2], +m[3]);
  if ((m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) return mk(+m[3], +m[2], +m[1]);
  return null;
}

/* ---------- crop status & colours ---------- */
// color: rings, bars and badges; ink: the same colour, dark enough for small text.
export const STATUS = {
  planned: { label: 'Sowing planned', short: 'Sowing Planned', color: '#9A6B3F', ink: '#7A4F2A' },
  growing: { label: 'Growing', short: 'Growing', color: '#16A34A', ink: '#15803D' },
  due: { label: 'Harvest in 30 days', short: 'Harvest Soon', color: '#E0A100', ink: '#8A6100' },
  harvested: { label: 'Harvested', short: 'Harvested', color: '#F28C28', ink: '#B45309' },
};
export const LAND = {
  small: { label: 'Small · under 5 acres', color: '#22A06B' },
  medium: { label: 'Medium · 5–15 acres', color: '#2B7FD4' },
  large: { label: 'Large · above 15 acres', color: '#E8891A' },
};
export const landKey = (f) => (f.acres < 5 ? 'small' : f.acres <= 15 ? 'medium' : 'large');
// The crop's status on a given day (normally today; the month picker can choose another day).
function cropStatus(f, today = TODAY) {
  const toStart = Math.round((f.start - today) / DAY),
    toHarvest = Math.round((f.harvest - today) / DAY);
  const total = Math.max(1, Math.round((f.harvest - f.start) / DAY));
  let key, note, pct;
  if (toStart > 0) {
    key = 'planned';
    pct = 0;
    note = `Sowing starts in ${toStart} ${plural(toStart, 'day')}`;
  } else if (toHarvest < 0) {
    key = 'harvested';
    pct = 100;
    note = `Harvested ${-toHarvest} ${plural(-toHarvest, 'day')} ago`;
  } else {
    pct = Math.min(100, Math.round(((total - toHarvest) / total) * 100));
    key = toHarvest <= 30 ? 'due' : 'growing';
    note =
      toHarvest === 0
        ? 'Harvest expected today'
        : `${toHarvest} ${plural(toHarvest, 'day')} to harvest · ${pct}% of crop cycle done`;
  }
  // age: days since sowing (below 0 = not sown yet)
  return { key, pct, note, age: -toStart, ...STATUS[key] };
}

/* =====================================================================
   DEMO DATA: sample farmers only (fictional names, approximate village
   positions). A real system would load verified FEED records from the server.
   ===================================================================== */
const CROPS = {
  'Paddy (Kharif)': { d: 125, w: ['2026-06-15', '2026-07-31'] },
  'Paddy (Rabi)': { d: 120, w: ['2026-11-25', '2027-01-05'] },
  'Basmati Paddy': { d: 140, w: ['2026-06-15', '2026-07-15'] },
  'Maize (Rabi)': { d: 110, w: ['2026-10-15', '2026-11-30'] },
  Cotton: { d: 170, w: ['2026-06-10', '2026-07-15'] },
  Chilli: { d: 180, w: ['2026-08-01', '2026-09-20'] },
  Turmeric: { d: 255, w: ['2026-05-25', '2026-06-30'] },
  'Black gram': { d: 85, w: ['2026-11-10', '2026-12-20'] },
  'Groundnut (Rabi)': { d: 110, w: ['2026-11-01', '2026-12-15'] },
  Sugarcane: { d: 360, w: ['2026-01-10', '2026-03-15'] },
  Banana: { d: 330, w: ['2026-02-01', '2026-04-30'] },
  Soybean: { d: 100, w: ['2026-06-15', '2026-07-10'] },
  Wheat: { d: 135, w: ['2026-10-25', '2026-12-05'] },
  Mustard: { d: 120, w: ['2026-10-01', '2026-11-05'] },
  'Bengal gram': { d: 105, w: ['2026-10-15', '2026-11-25'] },
  Potato: { d: 100, w: ['2026-10-20', '2026-11-30'] },
  'Onion (Rabi)': { d: 125, w: ['2026-11-01', '2026-12-31'] },
  Tomato: { d: 110, w: ['2026-09-01', '2026-11-30'] },
  Grapes: { d: 130, w: ['2026-09-15', '2026-10-31'] },
  Ragi: { d: 115, w: ['2026-07-01', '2026-08-10'] },
  Bajra: { d: 85, w: ['2026-06-25', '2026-07-20'] },
  'Jowar (Rabi)': { d: 115, w: ['2026-09-25', '2026-10-25'] },
  Tobacco: { d: 150, w: ['2026-10-01', '2026-11-10'] },
  Vegetables: { d: 90, w: ['2026-10-01', '2026-12-31'] },
};
// prettier-ignore
const NAMES = {
  ap:{o:'sf',s:['Kolli','Gadde','Vallabhaneni','Kakani','Yarlagadda','Bonthu','Mandava','Chalasani','Alapati','Kondapalli','Pasupuleti','Mekala','Jasti','Uppala','Katta','Tummala','Bandi','Nalluri'],f:['Venkata Rao','Srinivasa Rao','Ramesh','Nageswara Rao','Satyanarayana','Koteswara Rao','Prasad','Ravi Kumar','Anjaneyulu','Suresh Babu','Sambasiva Rao','Mallikarjuna Rao','Lakshmi','Padmavathi','Sujatha','Durga Bhavani','Vijaya Lakshmi','Rama Devi','Annapurna','Kalyani']},
  tg:{o:'sf',s:['Gundeti','Bairi','Kasarla','Erra','Thota','Pothu','Dasari','Bollam','Mamidi','Gajula','Bandari','Kodari'],f:['Mallesham','Yadagiri','Narsimha','Raju','Srinu','Komuraiah','Sailu','Ramulu','Bhoomaiah','Raji Reddy','Laxmi','Swaroopa','Renuka','Yadamma','Saritha','Mamatha']},
  ka:{o:'fs',s:['Patil','Gowda','Kulkarni','Naik','Biradar','Hiremath','Kadam','Desai'],f:['Basavaraj','Mahadev','Shivappa','Mallikarjun','Siddappa','Ningappa','Manjunath','Shankar','Kavitha','Shobha','Savitha','Gangamma']},
  tn:{o:'sf',s:['K.','M.','S.','P.','R.','V.','A.','T.'],f:['Murugan','Senthil Kumar','Palanisamy','Ramasamy','Selvam','Karthikeyan','Selvi','Kavitha','Arumugam','Subramani','Velusamy','Pandiyan','Valli']},
  kl:{o:'sf',s:['P.','K.','M.','C.','V.'],f:['Rajan','Suresh','Unnikrishnan','Gopalan','Sreedharan','Mohanan','Ambika','Sreeja','Bindu','Krishnankutty']},
  mh:{o:'fs',s:['Pawar','Jadhav','Shinde','Kale','Gaikwad','More','Bhosale','Deshmukh','Thorat'],f:['Sunil','Rajesh','Dnyaneshwar','Sachin','Balasaheb','Vaishali','Sunita','Prakash','Ganesh','Santosh','Manisha']},
  gj:{o:'fs',s:['Patel','Parmar','Solanki','Chauhan','Vaghela','Thakor'],f:['Bharat','Kiran','Mahesh','Jayesh','Hasmukh','Geeta','Hetal','Nilesh','Pravin','Kokila']},
  rj:{o:'fs',s:['Choudhary','Meena','Sharma','Yadav','Gurjar','Saini','Jat'],f:['Ramesh','Gopal','Mahendra','Shankar','Kailash','Kamla','Santosh','Om Prakash','Bhagirath','Sushila']},
  mp:{o:'fs',s:['Patidar','Choudhary','Patel','Yadav','Malviya','Rathore','Mukati'],f:['Mahesh','Rajendra','Dinesh','Mukesh','Ramprasad','Shanti','Lalita','Kamal','Bhagwan Singh']},
  up:{o:'fs',s:['Yadav','Singh','Verma','Maurya','Rawat','Pal','Kushwaha','Shukla'],f:['Ram Kumar','Rajendra','Shyam Lal','Suresh','Sunita','Ramesh Chandra','Anil','Vinod','Kusum','Sita Ram']},
  pb:{o:'fs',s:['Gill','Sidhu','Dhillon','Grewal','Sandhu','Brar'],f:['Gurpreet Singh','Harjit Singh','Baldev Singh','Jasvir Kaur','Sukhwinder Singh','Kuldeep Singh','Paramjit Kaur','Manjit Singh','Amarjit Singh']},
  hr:{o:'fs',s:['Malik','Dahiya','Sangwan','Kadian','Rana','Saini','Chauhan'],f:['Satbir','Rajbir','Dharampal','Jagdish','Krishan','Sunita','Kamlesh','Raj Kumar','Suresh']},
  wb:{o:'fs',s:['Ghosh','Mondal','Das','Pal','Roy','Bag','Hazra','Saha'],f:['Subrata','Tapan','Biswajit','Swapan','Nirmal','Gopal','Mita','Rina','Sima','Asit']},
  od:{o:'fs',s:['Behera','Sahoo','Das','Mohanty','Swain','Jena','Nayak','Rout'],f:['Bijay','Pradeep','Ranjan','Sanjay','Bhagaban','Sabita','Sasmita','Prafulla','Debendra']},
  br:{o:'fs',s:['Yadav','Kumar','Singh','Mahto','Prasad','Rai','Paswan'],f:['Ram Babu','Sanjay','Umesh','Shiv Shankar','Rina Devi','Sunaina Devi','Arvind','Lalan','Birendra']},
  as:{o:'fs',s:['Kalita','Das','Deka','Baishya','Medhi','Talukdar','Nath'],f:['Dipak','Pranab','Bhupen','Hemanta','Rina','Junali','Ratul','Mridul','Nilima']},
  cg:{o:'fs',s:['Sahu','Verma','Patel','Yadav','Dhruw','Nishad','Sinha'],f:['Ramesh','Santosh','Dukalu','Ghanshyam','Kunti','Bhuneshwar','Tikaram','Rajkumar','Sarita']},
  jh:{o:'fs',s:['Oraon','Munda','Mahto','Lohra','Tirkey','Sahu'],f:['Budhu','Somra','Etwa','Birsa','Sunita','Phulmani','Ramesh','Bandhan','Mangra']},
  hp:{o:'fs',s:['Thakur','Katoch','Rana','Chaudhary','Sharma','Guleria'],f:['Rakesh','Sunil','Kamla','Pushpa','Om Prakash','Jagdish','Rajinder','Kusum','Pradeep']},
  uk:{o:'fs',s:['Negi','Rawat','Bisht','Chauhan','Panwar','Thapa'],f:['Rakesh','Sunil','Kamla','Pushpa','Gopal','Jagdish','Mohan','Kusum','Pradeep']},
  jk:{o:'fs',s:['Sharma','Manhas','Choudhary','Gupta','Jamwal','Bhagat'],f:['Ashok','Kuldeep','Rajesh','Sham Lal','Vijay','Kamlesh','Neelam','Bodh Raj']},
  ga:{o:'fs',s:['Naik','Gaonkar','Parab','Gawas','Desai','Shetye'],f:['Prakash','Savita','Ganesh','Rohidas','Sunita','Dattaram','Vinayak','Shubhangi']}
};
// st=state, sc=state code, d=district, dc=district code, n=farmers, nm=name style, af=acre factor, cr=crops, v=[village, lat, lng]
// prettier-ignore
const REGIONS = [
  {st:'Andhra Pradesh',sc:'AP',d:'Krishna',dc:'KRI',n:58,nm:'ap',af:1,cr:['Paddy (Kharif)','Paddy (Rabi)','Black gram','Maize (Rabi)','Sugarcane','Banana'],v:[['Kankipadu',16.4352,80.7672],['Gudivada',16.4350,80.9956],['Pamarru',16.3233,80.9619],['Vuyyuru',16.3667,80.8433],['Avanigadda',16.0219,80.9170],['Pedana',16.2553,81.1447],['Gannavaram',16.5401,80.8023],['Challapalli',16.1167,80.9333]]},
  {st:'Andhra Pradesh',sc:'AP',d:'Guntur',dc:'GNT',n:52,nm:'ap',af:1,cr:['Chilli','Cotton','Turmeric','Paddy (Kharif)','Maize (Rabi)','Black gram'],v:[['Tenali',16.2430,80.6400],['Mangalagiri',16.4307,80.5580],['Ponnur',16.0667,80.5500],['Duggirala',16.3283,80.6270],['Tadikonda',16.4160,80.4510],['Chebrolu',16.1958,80.5250]]},
  {st:'Andhra Pradesh',sc:'AP',d:'East Godavari',dc:'EGD',n:44,nm:'ap',af:1,cr:['Paddy (Kharif)','Paddy (Rabi)','Banana','Sugarcane','Vegetables'],v:[['Kovvur',17.0167,81.7300],['Nidadavolu',16.9050,81.6719],['Kadiyam',16.9167,81.8333],['Anaparthi',16.9333,81.9500],['Rajanagaram',17.0833,81.9000]]},
  {st:'Andhra Pradesh',sc:'AP',d:'West Godavari',dc:'WGD',n:46,nm:'ap',af:1,cr:['Paddy (Kharif)','Paddy (Rabi)','Maize (Rabi)','Vegetables','Black gram'],v:[['Bhimavaram',16.5449,81.5212],['Tanuku',16.7566,81.6810],['Palakollu',16.5167,81.7333],['Akividu',16.5833,81.3833],['Narsapur',16.4333,81.7000],['Penugonda',16.6540,81.7440]]},
  {st:'Telangana',sc:'TG',d:'Warangal',dc:'WGL',n:36,nm:'tg',af:1,cr:['Cotton','Chilli','Paddy (Kharif)','Maize (Rabi)'],v:[['Narsampet',17.9280,79.8920],['Wardhannapet',17.7750,79.5780],['Nekkonda',17.8080,79.7940],['Parvathagiri',17.7450,79.7050]]},
  {st:'Telangana',sc:'TG',d:'Nizamabad',dc:'NZB',n:38,nm:'tg',af:1,cr:['Turmeric','Paddy (Kharif)','Maize (Rabi)','Soybean'],v:[['Armoor',18.7900,78.2870],['Bodhan',18.6630,77.8880],['Bheemgal',18.7030,78.4530],['Balkonda',18.8670,78.3500],['Dichpally',18.6050,78.2240]]},
  {st:'Telangana',sc:'TG',d:'Nalgonda',dc:'NLG',n:32,nm:'tg',af:1,cr:['Paddy (Kharif)','Paddy (Rabi)','Cotton','Groundnut (Rabi)'],v:[['Miryalaguda',16.8720,79.5620],['Nakrekal',17.1650,79.4280],['Devarakonda',16.6900,78.9200],['Haliya',16.7900,79.3400]]},
  {st:'Karnataka',sc:'KA',d:'Belagavi',dc:'BGM',n:22,nm:'ka',af:1.2,cr:['Sugarcane','Soybean','Maize (Rabi)','Jowar (Rabi)'],v:[['Gokak',16.1670,74.8330],['Athani',16.7270,75.0640],['Chikkodi',16.4280,74.5860],['Bailhongal',15.8140,74.8570],['Saundatti',15.7650,75.1180]]},
  {st:'Karnataka',sc:'KA',d:'Mysuru',dc:'MYS',n:16,nm:'ka',af:.9,cr:['Paddy (Kharif)','Ragi','Sugarcane','Tobacco'],v:[['Nanjangud',12.1200,76.6800],['Hunsur',12.3100,76.2900],['T. Narasipura',12.2120,76.9030],['K.R. Nagar',12.4370,76.3850],['Periyapatna',12.3360,76.1000]]},
  {st:'Tamil Nadu',sc:'TN',d:'Coimbatore',dc:'CBE',n:16,nm:'tn',af:1,cr:['Maize (Rabi)','Banana','Tomato','Vegetables'],v:[['Pollachi',10.6580,77.0080],['Mettupalayam',11.2990,76.9340],['Annur',11.2320,77.1050],['Sulur',11.0240,77.1250],['Kinathukadavu',10.8240,77.0180]]},
  {st:'Tamil Nadu',sc:'TN',d:'Thanjavur',dc:'TNJ',n:20,nm:'tn',af:.9,cr:['Paddy (Kharif)','Paddy (Rabi)','Black gram'],v:[['Pattukkottai',10.4230,79.3190],['Orathanadu',10.6290,79.2520],['Papanasam',10.9270,79.2710],['Thiruvaiyaru',10.8810,79.1030],['Kumbakonam',10.9600,79.3850]]},
  {st:'Kerala',sc:'KL',d:'Palakkad',dc:'PKD',n:12,nm:'kl',af:.5,cr:['Paddy (Kharif)','Paddy (Rabi)','Banana','Vegetables'],v:[['Ottapalam',10.7700,76.3770],['Chittur',10.7000,76.7460],['Alathur',10.6480,76.5380],['Nemmara',10.5930,76.6000],['Kollengode',10.6130,76.6900]]},
  {st:'Maharashtra',sc:'MH',d:'Nashik',dc:'NSK',n:22,nm:'mh',af:1,cr:['Grapes','Onion (Rabi)','Tomato','Soybean'],v:[['Niphad',20.0800,74.1100],['Sinnar',19.8450,74.0000],['Dindori',20.2030,73.8330],['Yeola',20.0420,74.4890],['Pimpalgaon Baswant',20.1670,73.9870]]},
  {st:'Maharashtra',sc:'MH',d:'Pune',dc:'PUN',n:18,nm:'mh',af:1.1,cr:['Sugarcane','Onion (Rabi)','Jowar (Rabi)','Wheat'],v:[['Baramati',18.1510,74.5770],['Indapur',18.1160,75.0230],['Junnar',19.2080,73.8750],['Shirur',18.8270,74.3730],['Daund',18.4640,74.5830]]},
  {st:'Gujarat',sc:'GJ',d:'Anand',dc:'AND',n:14,nm:'gj',af:1,cr:['Tobacco','Wheat','Banana','Bajra'],v:[['Borsad',22.4080,72.8980],['Petlad',22.4760,72.8000],['Khambhat',22.3180,72.6190],['Umreth',22.6990,73.1150],['Sojitra',22.5380,72.7190]]},
  {st:'Rajasthan',sc:'RJ',d:'Jaipur',dc:'JPR',n:18,nm:'rj',af:1.7,cr:['Mustard','Wheat','Bajra','Bengal gram'],v:[['Chomu',27.1650,75.7220],['Phagi',26.5700,75.5400],['Bassi',26.8400,76.0500],['Chaksu',26.6050,75.9480],['Shahpura',27.3900,75.9600]]},
  {st:'Madhya Pradesh',sc:'MP',d:'Indore',dc:'IDR',n:16,nm:'mp',af:1.4,cr:['Soybean','Wheat','Bengal gram','Potato'],v:[['Mhow',22.5540,75.7560],['Depalpur',22.8510,75.5420],['Sanwer',22.9750,75.8270],['Hatod',22.7900,75.7400],['Betma',22.6850,75.6180]]},
  {st:'Uttar Pradesh',sc:'UP',d:'Lucknow',dc:'LKO',n:22,nm:'up',af:.8,cr:['Wheat','Paddy (Kharif)','Potato','Mustard'],v:[['Malihabad',26.9220,80.7110],['Mohanlalganj',26.6870,80.9830],['Bakshi Ka Talab',26.9830,80.9330],['Gosainganj',26.7660,81.1160],['Kakori',26.8680,80.8000]]},
  {st:'Punjab',sc:'PB',d:'Ludhiana',dc:'LDH',n:18,nm:'pb',af:1.8,cr:['Wheat','Paddy (Kharif)','Potato'],v:[['Khanna',30.7050,76.2220],['Jagraon',30.7870,75.4730],['Samrala',30.8360,76.1930],['Raikot',30.6500,75.6000],['Doraha',30.8000,76.0200]]},
  {st:'Haryana',sc:'HR',d:'Karnal',dc:'KNL',n:16,nm:'hr',af:1.6,cr:['Wheat','Basmati Paddy','Sugarcane'],v:[['Gharaunda',29.5370,76.9710],['Nilokheri',29.8370,76.9310],['Assandh',29.5210,76.6040],['Indri',29.8790,77.0580],['Taraori',29.8000,76.9200]]},
  {st:'West Bengal',sc:'WB',d:'Purba Bardhaman',dc:'PBR',n:18,nm:'wb',af:.7,cr:['Paddy (Kharif)','Potato','Mustard','Paddy (Rabi)'],v:[['Kalna',23.2200,88.3600],['Katwa',23.6500,88.1300],['Memari',23.1800,88.1000],['Guskara',23.4900,87.7400]]},
  {st:'Odisha',sc:'OD',d:'Cuttack',dc:'CTC',n:14,nm:'od',af:.8,cr:['Paddy (Kharif)','Vegetables','Groundnut (Rabi)','Black gram'],v:[['Banki',20.3700,85.5300],['Athagarh',20.5200,85.6300],['Salepur',20.4800,86.1200]]},
  {st:'Bihar',sc:'BR',d:'Patna',dc:'PTN',n:18,nm:'br',af:.7,cr:['Wheat','Maize (Rabi)','Paddy (Kharif)','Vegetables'],v:[['Danapur',25.6300,85.0500],['Masaurhi',25.3500,85.0300],['Bakhtiyarpur',25.4600,85.5300],['Barh',25.4800,85.7100],['Bihta',25.5600,84.8700]]},
  {st:'Assam',sc:'AS',d:'Kamrup',dc:'KMR',n:12,nm:'as',af:.7,cr:['Paddy (Kharif)','Mustard','Vegetables'],v:[['Rangia',26.4500,91.6200],['Boko',25.9700,91.2300],['Hajo',26.2500,91.5300],['Chaygaon',26.0500,91.3800]]},
  {st:'Chhattisgarh',sc:'CG',d:'Raipur',dc:'RPR',n:14,nm:'cg',af:1,cr:['Paddy (Kharif)','Bengal gram','Wheat'],v:[['Arang',21.2000,81.9700],['Abhanpur',21.0500,81.7500],['Tilda',21.5500,81.7900]]},
  {st:'Jharkhand',sc:'JH',d:'Ranchi',dc:'RNC',n:12,nm:'jh',af:.7,cr:['Paddy (Kharif)','Vegetables','Potato'],v:[['Bundu',23.1700,85.5900],['Kanke',23.4300,85.3200],['Ormanjhi',23.4700,85.4700],['Mandar',23.4500,85.0800]]},
  {st:'Himachal Pradesh',sc:'HP',d:'Kangra',dc:'KGR',n:10,nm:'hp',af:.5,cr:['Wheat','Paddy (Kharif)','Vegetables'],v:[['Palampur',32.1100,76.5360],['Nurpur',32.3000,75.8800],['Dehra',31.8800,76.2200],['Jawalamukhi',31.8760,76.3200]]},
  {st:'Uttarakhand',sc:'UK',d:'Dehradun',dc:'DDN',n:10,nm:'uk',af:.6,cr:['Basmati Paddy','Wheat','Vegetables'],v:[['Vikasnagar',30.4700,77.7700],['Doiwala',30.1800,78.1200],['Sahaspur',30.3900,77.8000]]},
  {st:'Jammu and Kashmir',sc:'JK',d:'Jammu',dc:'JMU',n:10,nm:'jk',af:.7,cr:['Basmati Paddy','Wheat','Mustard'],v:[['R.S. Pura',32.6100,74.7300],['Akhnoor',32.8700,74.7400],['Bishnah',32.6100,74.8600],['Marh',32.7200,74.7000]]},
  {st:'Goa',sc:'GA',d:'North Goa',dc:'NGA',n:8,nm:'ga',af:.6,cr:['Paddy (Kharif)','Vegetables'],v:[['Bicholim',15.5900,73.9500],['Pernem',15.7200,73.8000],['Sanquelim',15.5600,74.0100],['Mapusa',15.5920,73.8090]]}
];
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function generateDemo() {
  const rnd = mulberry32(20261214),
    pick = (a) => a[Math.floor(rnd() * a.length)],
    out = [];
  REGIONS.forEach((r) => {
    const nm = NAMES[r.nm];
    for (let i = 0; i < r.n; i++) {
      const v = r.v[Math.floor(Math.pow(rnd(), 1.3) * r.v.length)];
      const ang = rnd() * Math.PI * 2,
        km = 0.6 + rnd() * 2.2;
      const lat = v[1] + (Math.sin(ang) * km) / 111,
        lng = v[2] + (Math.cos(ang) * km) / (111 * Math.cos((v[1] * Math.PI) / 180));
      const crop = pick(r.cr),
        c = CROPS[crop];
      const ws = parseDate(c.w[0]).getTime(),
        we = parseDate(c.w[1]).getTime();
      const start = sod(new Date(ws + rnd() * (we - ws)));
      const harvest = addDays(start, c.d + Math.round(rnd() * 14 - 7));
      const x = rnd();
      let ac = x < 0.62 ? 0.5 + rnd() * 4.5 : x < 0.92 ? 5 + rnd() * 10 : 15 + rnd() * 20;
      ac = Math.min(60, Math.max(0.25, Math.round(ac * r.af * 4) / 4));
      const name = nm.o === 'sf' ? pick(nm.s) + ' ' + pick(nm.f) : pick(nm.f) + ' ' + pick(nm.s);
      out.push({
        id: `FEED-${r.sc}-${r.dc}-${String(i + 1).padStart(4, '0')}`,
        name,
        village: v[0],
        mandal: '',
        district: r.d,
        state: r.st,
        lat: +lat.toFixed(5),
        lng: +lng.toFixed(5),
        acres: ac,
        crop,
        start,
        harvest,
      });
    }
  });
  return out;
}

/* ---------- prepared list (status + search text) ---------- */
// The farmers are made once; their crop status is worked out once per date asked for.
let BASE = null;
const BY_DATE = new Map();
export function farmers(asOf = TODAY) {
  if (!BASE)
    BASE = generateDemo().map((f) => {
      f._q = [f.name, f.id, f.village, f.mandal || '', f.district, f.state, f.crop]
        .join(' ')
        .toLowerCase();
      return f;
    });
  const k = asOf.getTime();
  if (!BY_DATE.has(k))
    BY_DATE.set(
      k,
      BASE.map((f) => ({ ...f, _s: cropStatus(f, asOf) })),
    );
  return BY_DATE.get(k);
}

// Months the month picker offers: two before this month and five after. This month means
// today; the others mean the 15th of that month.
export function monthChoices() {
  const out = [];
  for (let i = -2; i <= 5; i++) {
    const d = new Date(TODAY.getFullYear(), TODAY.getMonth() + i, 15);
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    out.push({ key, label: fmtMonth(d), date: i === 0 ? TODAY : d, today: i === 0 });
  }
  return out;
}

export function groupBy(list, keyFn) {
  const m = new Map();
  list.forEach((f) => {
    const k = keyFn(f);
    let g = m.get(k);
    if (!g) {
      g = { key: k, items: [], acres: 0, sumLat: 0, sumLng: 0, maxLat: -90 };
      m.set(k, g);
    }
    g.items.push(f);
    g.acres += f.acres;
    g.sumLat += f.lat;
    g.sumLng += f.lng;
    if (f.lat > g.maxLat) g.maxLat = f.lat;
  });
  return [...m.values()].map((g) => ({
    ...g,
    count: g.items.length,
    lat: g.sumLat / g.items.length,
    lng: g.sumLng / g.items.length,
  }));
}

// prettier-ignore
export const STATE_CODES = {'Andhra Pradesh':'AP','Arunachal Pradesh':'AR','Assam':'AS','Bihar':'BR','Chhattisgarh':'CG','Goa':'GA','Gujarat':'GJ','Haryana':'HR',
  'Himachal Pradesh':'HP','Jharkhand':'JH','Karnataka':'KA','Kerala':'KL','Madhya Pradesh':'MP','Maharashtra':'MH','Manipur':'MN','Meghalaya':'ML','Mizoram':'MZ',
  'Nagaland':'NL','Odisha':'OD','Punjab':'PB','Rajasthan':'RJ','Sikkim':'SK','Tamil Nadu':'TN','Telangana':'TG','Tripura':'TR','Uttar Pradesh':'UP',
  'Uttarakhand':'UK','West Bengal':'WB','Andaman and Nicobar Islands':'AN','Chandigarh':'CH','Dadra and Nagar Haveli and Daman and Diu':'DH','Delhi':'DL',
  'Jammu and Kashmir':'JK','Ladakh':'LA','Lakshadweep':'LD','Puducherry':'PY'};
