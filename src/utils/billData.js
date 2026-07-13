export const NETWORKS = [
  { id: "mtn", label: "MTN", color: "#FFCC00", textColor: "#1F2937" },
  { id: "airtel", label: "Airtel", color: "#ED1C24", textColor: "#FFFFFF" },
  { id: "glo", label: "Glo", color: "#16A34A", textColor: "#FFFFFF" },
  { id: "9mobile", label: "9mobile", color: "#0E7C7B", textColor: "#FFFFFF" },
];

export const AIRTIME_QUICK_AMOUNTS = [50, 100, 200, 500, 1000, 2000];

export const DATA_BUNDLES = [
  { id: "100mb", size: "100MB", price: 100, validity: "1 day" },
  { id: "500mb", size: "500MB", price: 200, validity: "1 day" },
  { id: "1gb", size: "1GB", price: 300, validity: "1 day" },
  { id: "2gb", size: "2GB", price: 500, validity: "3 days" },
  { id: "5gb", size: "5GB", price: 1500, validity: "30 days" },
  { id: "10gb", size: "10GB", price: 2500, validity: "30 days" },
  { id: "20gb", size: "20GB", price: 4000, validity: "30 days" },
];

export const DISCOS = ["IKEDC", "EKEDC", "AEDC", "JED", "KEDCO", "BEDC", "PHED"];

export const CABLE_PROVIDERS = ["DSTV", "GOtv", "Startimes"];

export const CABLE_PACKAGES = {
  DSTV: [
    { id: "dstv-padi", name: "Padi", price: 2500 },
    { id: "dstv-compact", name: "Compact", price: 10500 },
    { id: "dstv-premium", name: "Premium", price: 21000 },
  ],
  GOtv: [
    { id: "gotv-smallie", name: "Smallie", price: 1575 },
    { id: "gotv-max", name: "Max", price: 4850 },
    { id: "gotv-supa", name: "Supa", price: 6400 },
  ],
  Startimes: [
    { id: "startimes-nova", name: "Nova", price: 1200 },
    { id: "startimes-basic", name: "Basic", price: 2100 },
    { id: "startimes-classic", name: "Classic", price: 2900 },
  ],
};

export const INTERNET_PROVIDERS = ["Spectranet", "Smile", "Swift"];

export const INTERNET_PACKAGES = {
  Spectranet: [
    { id: "spec-10gb", name: "10GB", price: 3000, validity: "30 days" },
    { id: "spec-20gb", name: "20GB", price: 5500, validity: "30 days" },
    { id: "spec-40gb", name: "40GB", price: 10000, validity: "30 days" },
  ],
  Smile: [
    { id: "smile-10gb", name: "10GB", price: 3200, validity: "30 days" },
    { id: "smile-25gb", name: "25GB", price: 6500, validity: "30 days" },
    { id: "smile-50gb", name: "50GB", price: 11500, validity: "30 days" },
  ],
  Swift: [
    { id: "swift-15gb", name: "15GB", price: 4000, validity: "30 days" },
    { id: "swift-30gb", name: "30GB", price: 7500, validity: "30 days" },
    { id: "swift-60gb", name: "60GB", price: 13000, validity: "30 days" },
  ],
};

export const WATER_PROVIDERS = [
  "Lagos Water Corporation",
  "Abuja Water Board",
  "Rivers State Water",
  "Kano State Water",
  "Ogun State Water Corporation",
];

export const BETTING_PROVIDERS = ["Bet9ja", "SportyBet", "1xBet", "BetKing", "NairaBet"];

export function generateElectricityToken() {
  const groups = [];
  for (let i = 0; i < 5; i++) {
    groups.push(String(Math.floor(1000 + Math.random() * 9000)));
  }
  return groups.join("-");
}
