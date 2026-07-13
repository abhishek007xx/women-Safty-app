// Delhi Risk Zones data (from Supabase seed)
// Used for safety score calculation and crime heatmap display

export interface RiskZone {
  name: string;
  riskScore: number;
  type: string;
  lat: number;
  lng: number;
  radius?: number;
}

export const RISK_ZONES: RiskZone[] = [
  { name: "Connaught Place Central", riskScore: 25, type: "commercial", lat: 28.632, lng: 77.214 },
  { name: "Paharganj Tourist District", riskScore: 72, type: "tourist", lat: 28.6445, lng: 77.2165 },
  { name: "Karol Bagh Market", riskScore: 55, type: "commercial", lat: 28.646, lng: 77.19 },
  { name: "Chandni Chowk Old Delhi", riskScore: 68, type: "heritage", lat: 28.657, lng: 77.23 },
  { name: "Jama Masjid Surroundings", riskScore: 65, type: "heritage", lat: 28.6485, lng: 77.2335 },
  { name: "Lajpat Nagar Central", riskScore: 35, type: "commercial", lat: 28.567, lng: 77.2385 },
  { name: "Saket District Centre", riskScore: 22, type: "commercial", lat: 28.5255, lng: 77.2145 },
  { name: "Malviya Nagar", riskScore: 30, type: "residential", lat: 28.537, lng: 77.212 },
  { name: "Vasant Kunj Sector A", riskScore: 15, type: "residential", lat: 28.5425, lng: 77.1525 },
  { name: "Dwarka Sector 10", riskScore: 28, type: "residential", lat: 28.5875, lng: 77.0725 },
  { name: "Rohini Sector 7", riskScore: 42, type: "residential", lat: 28.7025, lng: 77.1225 },
  { name: "Shahdara Main Market", riskScore: 58, type: "commercial", lat: 28.6725, lng: 77.2825 },
  { name: "Badarpur Border", riskScore: 75, type: "border", lat: 28.5025, lng: 77.3025 },
  { name: "Okhla Industrial Area", riskScore: 60, type: "industrial", lat: 28.5525, lng: 77.2725 },
  { name: "Kalkaji Temple Area", riskScore: 48, type: "heritage", lat: 28.5425, lng: 77.2575 },
  { name: "Greater Kailash Enclave", riskScore: 18, type: "residential", lat: 28.5425, lng: 77.2375 },
  { name: "Pitampura District", riskScore: 32, type: "residential", lat: 28.6925, lng: 77.1325 },
  { name: "Janakpuri District Centre", riskScore: 38, type: "commercial", lat: 28.6275, lng: 77.0875 },
  { name: "Rajouri Garden Market", riskScore: 45, type: "commercial", lat: 28.6425, lng: 77.1225 },
  { name: "Narela Industrial Zone", riskScore: 70, type: "industrial", lat: 28.805, lng: 77.085 },
  { name: "Dilshad Garden", riskScore: 50, type: "residential", lat: 28.6825, lng: 77.3125 },
  { name: "Anand Vihar ISBT", riskScore: 62, type: "transit", lat: 28.6525, lng: 77.3175 },
  { name: "Seelampur Chowk", riskScore: 65, type: "commercial", lat: 28.6725, lng: 77.2725 },
  { name: "Uttam Nagar East", riskScore: 55, type: "residential", lat: 28.6225, lng: 77.0625 },
  { name: "Jahangirpuri", riskScore: 68, type: "residential", lat: 28.7225, lng: 77.1625 },
];

// Safe places from Supabase seed (police, hospitals, metro)
export interface SafePlaceData {
  name: string;
  type: "police" | "hospital" | "metro";
  lat: number;
  lng: number;
}

export const SAFE_PLACES: SafePlaceData[] = [
  // Police Stations (20)
  { name: "Connaught Place PS", type: "police", lat: 28.6324, lng: 77.2183 },
  { name: "Parliament Street PS", type: "police", lat: 28.6224, lng: 77.215 },
  { name: "Lajpat Nagar PS", type: "police", lat: 28.5678, lng: 77.243 },
  { name: "Saket PS", type: "police", lat: 28.5245, lng: 77.2165 },
  { name: "Malviya Nagar PS", type: "police", lat: 28.5372, lng: 77.2105 },
  { name: "Vasant Kunj PS", type: "police", lat: 28.542, lng: 77.152 },
  { name: "Dwarka Sector 11 PS", type: "police", lat: 28.587, lng: 77.072 },
  { name: "Rohini Sector 8 PS", type: "police", lat: 28.702, lng: 77.122 },
  { name: "Shahdara PS", type: "police", lat: 28.672, lng: 77.282 },
  { name: "Badarpur PS", type: "police", lat: 28.502, lng: 77.302 },
  { name: "Okhla PS", type: "police", lat: 28.552, lng: 77.272 },
  { name: "Kalkaji PS", type: "police", lat: 28.5425, lng: 77.2575 },
  { name: "Greater Kailash PS", type: "police", lat: 28.542, lng: 77.2375 },
  { name: "Pitampura PS", type: "police", lat: 28.692, lng: 77.132 },
  { name: "Janakpuri PS", type: "police", lat: 28.6275, lng: 77.0875 },
  { name: "Rajouri Garden PS", type: "police", lat: 28.6425, lng: 77.1225 },
  { name: "Narela PS", type: "police", lat: 28.805, lng: 77.085 },
  { name: "Dilshad Garden PS", type: "police", lat: 28.6825, lng: 77.3125 },
  { name: "Anand Vihar PS", type: "police", lat: 28.6525, lng: 77.3175 },
  { name: "Uttam Nagar PS", type: "police", lat: 28.6225, lng: 77.0625 },
  // Hospitals (15)
  { name: "AIIMS", type: "hospital", lat: 28.5672, lng: 77.21 },
  { name: "Safdarjung Hospital", type: "hospital", lat: 28.5705, lng: 77.205 },
  { name: "Apollo Sarita Vihar", type: "hospital", lat: 28.525, lng: 77.285 },
  { name: "Max Saket", type: "hospital", lat: 28.5255, lng: 77.218 },
  { name: "Fortis Vasant Kunj", type: "hospital", lat: 28.54, lng: 77.158 },
  { name: "Deen Dayal Upadhyay Hospital", type: "hospital", lat: 28.645, lng: 77.115 },
  { name: "Lok Nayak Hospital", type: "hospital", lat: 28.638, lng: 77.238 },
  { name: "G B Pant Hospital", type: "hospital", lat: 28.6355, lng: 77.2355 },
  { name: "Rajiv Gandhi Cancer Rohini", type: "hospital", lat: 28.705, lng: 77.125 },
  { name: "Batra Tughlakabad", type: "hospital", lat: 28.515, lng: 77.265 },
  { name: "Holy Family Okhla", type: "hospital", lat: 28.56, lng: 77.26 },
  { name: "St Stephen's Hospital", type: "hospital", lat: 28.668, lng: 77.228 },
  { name: "BLK Max Rajendra Place", type: "hospital", lat: 28.642, lng: 77.178 },
  { name: "Sir Ganga Ram Hospital", type: "hospital", lat: 28.6385, lng: 77.1905 },
  { name: "Moolchand Lajpat Nagar", type: "hospital", lat: 28.565, lng: 77.235 },
  // Metro Stations (25)
  { name: "Rajiv Chowk Metro", type: "metro", lat: 28.6328, lng: 77.2197 },
  { name: "Kashmere Gate Metro", type: "metro", lat: 28.6675, lng: 77.228 },
  { name: "Central Secretariat Metro", type: "metro", lat: 28.6147, lng: 77.2119 },
  { name: "Chandni Chowk Metro", type: "metro", lat: 28.6578, lng: 77.228 },
  { name: "Lajpat Nagar Metro", type: "metro", lat: 28.5695, lng: 77.243 },
  { name: "Saket Metro", type: "metro", lat: 28.522, lng: 77.2185 },
  { name: "Malviya Nagar Metro", type: "metro", lat: 28.5285, lng: 77.2065 },
  { name: "Vasant Vihar Metro", type: "metro", lat: 28.5575, lng: 77.1585 },
  { name: "Dwarka Sector 12 Metro", type: "metro", lat: 28.5875, lng: 77.0425 },
  { name: "Rohini East Metro", type: "metro", lat: 28.695, lng: 77.125 },
  { name: "Shahdara Metro", type: "metro", lat: 28.673, lng: 77.29 },
  { name: "Badarpur Metro", type: "metro", lat: 28.493, lng: 77.303 },
  { name: "Okhla NSIC Metro", type: "metro", lat: 28.548, lng: 77.263 },
  { name: "Kalkaji Mandir Metro", type: "metro", lat: 28.55, lng: 77.258 },
  { name: "Greater Kailash Metro", type: "metro", lat: 28.541, lng: 77.239 },
  { name: "Pitampura Metro", type: "metro", lat: 28.703, lng: 77.132 },
  { name: "Janakpuri East Metro", type: "metro", lat: 28.633, lng: 77.085 },
  { name: "Rajouri Garden Metro", type: "metro", lat: 28.643, lng: 77.123 },
  { name: "Dilshad Garden Metro", type: "metro", lat: 28.684, lng: 77.32 },
  { name: "Anand Vihar Metro", type: "metro", lat: 28.647, lng: 77.316 },
  { name: "Uttam Nagar East Metro", type: "metro", lat: 28.624, lng: 77.058 },
  { name: "Jahangirpuri Metro", type: "metro", lat: 28.722, lng: 77.162 },
  { name: "Nehru Place Metro", type: "metro", lat: 28.55, lng: 77.25 },
  { name: "Huda City Centre Metro", type: "metro", lat: 28.459, lng: 77.072 },
  { name: "Noida City Centre Metro", type: "metro", lat: 28.574, lng: 77.356 },
];

export const PLACE_ICONS: Record<SafePlaceData["type"], string> = {
  police: "🚔",
  hospital: "🏥",
  metro: "🚇",
};

export const PLACE_COLORS: Record<SafePlaceData["type"], string> = {
  police: "#5E5CE6",
  hospital: "#FF3B30",
  metro: "#FF9500",
};
