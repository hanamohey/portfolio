// Every project on the site. Case studies open inside the site; the rest open on Behance.
// kind: app = web app, mobile = mobile app, site = website or store
const CASES = [
  { id: 'sigma-crm', name: 'SIGMA CRM', color: '#4F7A1E', kind: ['app'], what: 'Sales CRM', line: 'One place for a sales team to answer, call and follow up every lead.' },
  { id: 'sigma-clinic', name: 'SIGMA Clinic', color: '#C9E0DD', kind: ['app'], what: 'Clinic management', line: 'One patient record shared by the receptionist, the doctor and the admin.' },
  { id: 'sigma-inventory', name: 'SIGMA Inventory', color: '#F6B93B', kind: ['app'], what: 'Stock management', line: 'Stock that knows its batch, its expiry date and who counted it.' },
  { id: 'red-sea', name: 'Visit Red Sea', color: '#11434B', kind: ['site', 'mobile'], what: 'Travel booking', line: 'Guests book the villa, the boat that gets them there and the dive in one place.' },
  { id: 'vefund', name: 'VeFund', color: '#1420E8', kind: ['app'], what: 'Fintech for startups', line: 'The whole funding round, from valuation to term sheet, in one workspace.' },
  { id: 'verifybuy', name: 'VerifyBuy', color: '#DFFF66', kind: ['site', 'mobile'], what: 'Car inspection', line: 'A used car, inspected before you pay for it.' },
  { id: 'intella', name: 'Intella VX and MX', color: '#7A2A8C', kind: ['app'], what: 'Arabic transcription', line: 'Arabic voice and video, turned into text a team can correct, translate and share.' },
  { id: 'masafa', name: 'Masafa', color: '#55BD4B', kind: ['site', 'app'], what: 'Construction marketplace', line: 'Leftover building stock and scrap, sold at a fixed price or in live auctions.' },
  { id: 'milling-cloud', name: 'Milling Cloud', color: '#3D4B8A', kind: ['app'], what: 'Dental lab platform', line: 'Dentists order crowns and veneers, and labs make them.' },
  { id: 'tabeeb', name: 'Tabeeb', color: '#27595C', kind: ['app'], what: 'Medical insurance', line: 'One calm workspace for the whole life of a medical policy.' },
  { id: 'credit-history', name: 'Credit History', color: '#E0762B', kind: ['mobile', 'app'], what: 'Design challenge', line: 'Cardholders see what they borrowed and what they still owe.' },
  { id: 'alkan', name: 'Alkan', color: '#1B3560', kind: ['mobile'], what: 'Insurance app', line: 'One app to insure your home, car, health and yourself.' },
  { id: 'zetta', name: 'Zetta', color: '#6423E8', kind: ['app'], what: 'Device management', line: 'Every company laptop, phone and tablet, on one record.' },
  { id: 'modeeri', name: 'Modeeri', color: '#0B7BFF', kind: ['mobile', 'app'], what: 'Checklists for shift teams', line: 'What got done, where, and by whom, for hotels, stores and restaurants.' },
  { id: 'baytaverse', name: 'Baytaverse', color: '#143D28', kind: ['site'], what: 'B2B marketplace', line: 'One marketplace for every animal business in the UAE.' },
  { id: 'nakhdemak', name: 'Nakhdemak', color: '#5AA1A3', kind: ['mobile'], what: 'Delivery app', line: 'Move it, ship it, or buy it from another city.' },
  { id: 'sigma-fit', name: 'Sigma Fit', color: '#8C1733', kind: ['site'], what: 'Activewear store', line: 'Shoppers choose by what the fabric does as well as how it looks.' },
  { id: 'zerocarb', name: 'ZeroCarb LYFE', color: '#F7A531', kind: ['site'], what: 'Food store', line: 'Selling a pizza crust made from chicken.' }
];

const BEHANCE = [
  { id: 'schehrazade', name: 'Schehrazade', kind: ['mobile'], what: 'Reading and listening app', year: 2025, path: '238878615/Schehrazade-Application' },
  { id: 'mycash', name: 'MyCash', kind: ['site'], what: 'Sales and payments website', year: 2024, path: '215730691/MyCash-website' },
  { id: 'community', name: 'LiveIT', kind: ['mobile'], what: 'Community app for residents', year: 2024, path: '215724435/Community-App' },
  { id: 'survey', name: 'Intella Survey', kind: ['mobile'], what: 'Survey app', year: 2022, path: '147508839/Survey-app' },
  { id: 'auth', name: 'Authentication process', kind: ['site'], what: 'Sign-up and sign-in screens', year: 2022, path: '146945601/Authentication-Process' },
  { id: 'school', name: 'School website', kind: ['site'], what: 'Education website', year: 2022, path: '146945251/School-Website' },
  { id: 'nagahomme', name: 'NagaHomme', kind: ['site'], what: 'Menswear website', year: 2022, path: '146940067/NagaHomme-Website' },
  { id: 'bobana', name: 'Bobana', kind: ['site'], what: 'Skincare website', year: 2022, path: '146934881/Bobana-Website' },
  { id: 'gohr', name: 'GoHR', kind: ['app'], what: 'HR management system', year: 2022, path: '137708369/GoHr' },
  { id: 'landing', name: 'Bynar Systems', kind: ['site'], what: 'Landing page', year: 2022, path: '137702113/Website-Landing-Page' },
  { id: 'dokanak', name: 'Dokanak', kind: ['mobile'], what: 'Shoe store app', year: 2022, path: '134808827/Dokanak' },
  { id: 'furniture', name: 'Furniture online shopping', kind: ['site'], what: 'Furniture store', year: 2021, path: '131201817/Furniture-online-shopping' },
  { id: 'architecture', name: 'Architecture company', kind: ['site'], what: 'Website design options', year: 2021, path: '123011069/architecture-company-different-designs' },
  { id: 'joya', name: 'Joya', kind: ['mobile'], what: 'Pyjama store app', year: 2021, path: '122808371/Joya-Pyjama-Store' }
];
