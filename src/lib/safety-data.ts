// Comprehensive Delhi Risk Zones Data
// Covers all 11 districts of Delhi with detailed neighborhood-level data
// Risk scores based on: crime statistics, lighting, footfall, area type, time factors

export interface RiskZone {
  name: string;
  riskScore: number; // 0-100 (higher = more risky)
  type: string; // commercial, residential, industrial, tourist, transit, border, heritage, slum, institutional
  lat: number;
  lng: number;
  radius?: number; // meters
  district: string; // Delhi district
  nightRisk?: number; // additional risk multiplier at night (1.0-2.0)
}

// Delhi's 11 districts: Central, East, New Delhi, North, North East, North West, Shahdara, South, South East, South West, West

export const RISK_ZONES: RiskZone[] = [
  // ===== CENTRAL DELHI =====
  { name: "Connaught Place Inner Circle", riskScore: 25, type: "commercial", lat: 28.6313, lng: 77.2197, district: "Central", nightRisk: 1.3 },
  { name: "Connaught Place Outer Circle", riskScore: 30, type: "commercial", lat: 28.6340, lng: 77.2185, district: "Central", nightRisk: 1.4 },
  { name: "Paharganj Main Bazar", riskScore: 75, type: "tourist", lat: 28.6455, lng: 77.2165, district: "Central", nightRisk: 1.8 },
  { name: "Chandni Chowk Market", riskScore: 65, type: "heritage", lat: 28.6562, lng: 77.2300, district: "Central", nightRisk: 1.6 },
  { name: "Jama Masjid Area", riskScore: 62, type: "heritage", lat: 28.6507, lng: 77.2334, district: "Central", nightRisk: 1.7 },
  { name: "Daryaganj", riskScore: 58, type: "commercial", lat: 28.6420, lng: 77.2410, district: "Central", nightRisk: 1.6 },
  { name: "Karol Bagh Market", riskScore: 55, type: "commercial", lat: 28.6510, lng: 77.1905, district: "Central", nightRisk: 1.5 },
  { name: "Rajendra Place", riskScore: 40, type: "commercial", lat: 28.6410, lng: 77.1790, district: "Central", nightRisk: 1.3 },
  { name: "Patel Chowk", riskScore: 28, type: "commercial", lat: 28.6250, lng: 77.2150, district: "Central", nightRisk: 1.2 },
  { name: "ITO Crossing", riskScore: 42, type: "transit", lat: 28.6285, lng: 77.2410, district: "Central", nightRisk: 1.4 },
  { name: "Mandi House", riskScore: 35, type: "transit", lat: 28.6280, lng: 77.2330, district: "Central", nightRisk: 1.3 },
  { name: "Pragati Maidan", riskScore: 30, type: "institutional", lat: 28.6110, lng: 77.2370, district: "Central", nightRisk: 1.2 },
  { name: "Barakhamba Road", riskScore: 45, type: "commercial", lat: 28.6290, lng: 77.2240, district: "Central", nightRisk: 1.4 },

  // ===== NEW DELHI =====
  { name: "India Gate", riskScore: 20, type: "tourist", lat: 28.6129, lng: 77.2295, district: "New Delhi", nightRisk: 1.1 },
  { name: "Rashtrapati Bhavan", riskScore: 15, type: "institutional", lat: 28.6144, lng: 77.1996, district: "New Delhi", nightRisk: 1.0 },
  { name: "Parliament Street", riskScore: 22, type: "institutional", lat: 28.6224, lng: 77.2150, district: "New Delhi", nightRisk: 1.1 },
  { name: "Sansad Marg", riskScore: 25, type: "institutional", lat: 28.6200, lng: 77.2100, district: "New Delhi", nightRisk: 1.1 },
  { name: "Janpath", riskScore: 30, type: "commercial", lat: 28.6277, lng: 77.2160, district: "New Delhi", nightRisk: 1.3 },
  { name: "Bangla Sahib Road", riskScore: 28, type: "tourist", lat: 28.6260, lng: 77.2090, district: "New Delhi", nightRisk: 1.2 },
  { name: "Tilak Bridge", riskScore: 38, type: "transit", lat: 28.6240, lng: 77.2380, district: "New Delhi", nightRisk: 1.3 },
  { name: "Supreme Court Area", riskScore: 18, type: "institutional", lat: 28.6150, lng: 77.2400, district: "New Delhi", nightRisk: 1.0 },

  // ===== NORTH DELHI =====
  { name: "Kashmere Gate ISBT", riskScore: 68, type: "transit", lat: 28.6675, lng: 77.2280, district: "North", nightRisk: 1.9 },
  { name: "Civil Lines", riskScore: 35, type: "residential", lat: 28.6800, lng: 77.2230, district: "North", nightRisk: 1.3 },
  { name: "Mukherjee Nagar", riskScore: 45, type: "residential", lat: 28.7110, lng: 77.2100, district: "North", nightRisk: 1.4 },
  { name: "Model Town", riskScore: 38, type: "residential", lat: 28.7080, lng: 77.1930, district: "North", nightRisk: 1.3 },
  { name: "Majnu Ka Tilla", riskScore: 55, type: "tourist", lat: 28.7000, lng: 77.2300, district: "North", nightRisk: 1.6 },
  { name: "Burari", riskScore: 52, type: "residential", lat: 28.7520, lng: 77.2020, district: "North", nightRisk: 1.5 },
  { name: "Adarsh Nagar", riskScore: 42, type: "residential", lat: 28.7250, lng: 77.1850, district: "North", nightRisk: 1.4 },
  { name: "Azadpur Mandi", riskScore: 60, type: "commercial", lat: 28.7180, lng: 77.1920, district: "North", nightRisk: 1.7 },
  { name: "Sadar Bazar", riskScore: 65, type: "commercial", lat: 28.6660, lng: 77.2150, district: "North", nightRisk: 1.8 },

  // ===== NORTH WEST DELHI =====
  { name: "Rohini Sector 7", riskScore: 42, type: "residential", lat: 28.7025, lng: 77.1225, district: "North West", nightRisk: 1.4 },
  { name: "Rohini Sector 24", riskScore: 55, type: "residential", lat: 28.7320, lng: 77.0850, district: "North West", nightRisk: 1.5 },
  { name: "Pitampura", riskScore: 38, type: "residential", lat: 28.6925, lng: 77.1325, district: "North West", nightRisk: 1.3 },
  { name: "Jahangirpuri", riskScore: 68, type: "residential", lat: 28.7220, lng: 77.1620, district: "North West", nightRisk: 1.8 },
  { name: "Bawana Industrial", riskScore: 72, type: "industrial", lat: 28.7800, lng: 77.0400, district: "North West", nightRisk: 2.0 },
  { name: "Narela Industrial Zone", riskScore: 70, type: "industrial", lat: 28.8500, lng: 77.0900, district: "North West", nightRisk: 2.0 },
  { name: "Netaji Subhash Place", riskScore: 45, type: "commercial", lat: 28.6900, lng: 77.1500, district: "North West", nightRisk: 1.4 },
  { name: "Rani Bagh", riskScore: 40, type: "residential", lat: 28.6960, lng: 77.1480, district: "North West", nightRisk: 1.3 },
  { name: "Sultanpuri", riskScore: 58, type: "residential", lat: 28.6920, lng: 77.0650, district: "North West", nightRisk: 1.6 },
  { name: "Mangolpuri", riskScore: 60, type: "residential", lat: 28.6950, lng: 77.0600, district: "North West", nightRisk: 1.7 },

  // ===== WEST DELHI =====
  { name: "Dwarka Sector 10", riskScore: 35, type: "residential", lat: 28.5870, lng: 77.0720, district: "West", nightRisk: 1.3 },
  { name: "Dwarka Sector 12", riskScore: 32, type: "residential", lat: 28.5875, lng: 77.0425, district: "West", nightRisk: 1.2 },
  { name: "Dwarka Sector 21", riskScore: 45, type: "residential", lat: 28.5700, lng: 77.0700, district: "West", nightRisk: 1.4 },
  { name: "Janakpuri District Centre", riskScore: 40, type: "commercial", lat: 28.6275, lng: 77.0875, district: "West", nightRisk: 1.3 },
  { name: "Rajouri Garden Market", riskScore: 48, type: "commercial", lat: 28.6425, lng: 77.1225, district: "West", nightRisk: 1.5 },
  { name: "Tagore Garden", riskScore: 42, type: "residential", lat: 28.6380, lng: 77.1120, district: "West", nightRisk: 1.3 },
  { name: "Uttam Nagar Main", riskScore: 58, type: "residential", lat: 28.6225, lng: 77.0625, district: "West", nightRisk: 1.6 },
  { name: "Punjabi Bagh", riskScore: 40, type: "residential", lat: 28.6750, lng: 77.1310, district: "West", nightRisk: 1.3 },
  { name: "Mayapuri Industrial", riskScore: 55, type: "industrial", lat: 28.6300, lng: 77.1350, district: "West", nightRisk: 1.6 },
  { name: "Naraina", riskScore: 48, type: "industrial", lat: 28.6200, lng: 77.1400, district: "West", nightRisk: 1.4 },
  { name: "Vishnu Garden", riskScore: 50, type: "residential", lat: 28.6580, lng: 77.1180, district: "West", nightRisk: 1.4 },
  { name: "Tilak Nagar", riskScore: 52, type: "residential", lat: 28.6410, lng: 77.0950, district: "West", nightRisk: 1.5 },

  // ===== SOUTH WEST DELHI =====
  { name: "Vasant Kunj", riskScore: 20, type: "residential", lat: 28.5240, lng: 77.1580, district: "South West", nightRisk: 1.2 },
  { name: "Vasant Vihar", riskScore: 22, type: "residential", lat: 28.5575, lng: 77.1585, district: "South West", nightRisk: 1.2 },
  { name: "Dwarka Mor", riskScore: 55, type: "transit", lat: 28.5920, lng: 77.0320, district: "South West", nightRisk: 1.6 },
  { name: "Najafgarh", riskScore: 50, type: "residential", lat: 28.6100, lng: 76.9800, district: "South West", nightRisk: 1.5 },
  { name: "Mahipalpur", riskScore: 45, type: "commercial", lat: 28.5490, lng: 77.1280, district: "South West", nightRisk: 1.4 },
  { name: "IGI Airport Area", riskScore: 15, type: "institutional", lat: 28.5562, lng: 77.1000, district: "South West", nightRisk: 1.0 },
  { name: "Palam", riskScore: 48, type: "residential", lat: 28.5890, lng: 77.0780, district: "South West", nightRisk: 1.4 },
  { name: "Sagarpur", riskScore: 45, type: "residential", lat: 28.6010, lng: 77.0650, district: "South West", nightRisk: 1.3 },
  { name: "Dabri", riskScore: 50, type: "residential", lat: 28.6200, lng: 77.0550, district: "South West", nightRisk: 1.4 },

  // ===== SOUTH DELHI =====
  { name: "Lajpat Nagar Market", riskScore: 40, type: "commercial", lat: 28.5678, lng: 77.2430, district: "South", nightRisk: 1.4 },
  { name: "Moolchand Crossing", riskScore: 42, type: "transit", lat: 28.5650, lng: 77.2350, district: "South", nightRisk: 1.4 },
  { name: "Saket District Centre", riskScore: 25, type: "commercial", lat: 28.5245, lng: 77.2165, district: "South", nightRisk: 1.2 },
  { name: "Greater Kailash M Block", riskScore: 22, type: "commercial", lat: 28.5420, lng: 77.2375, district: "South", nightRisk: 1.1 },
  { name: "Kalkaji Mandir Area", riskScore: 50, type: "tourist", lat: 28.5425, lng: 77.2575, district: "South", nightRisk: 1.5 },
  { name: "Nehru Place", riskScore: 45, type: "commercial", lat: 28.5500, lng: 77.2500, district: "South", nightRisk: 1.4 },
  { name: "AIIMS Crossing", riskScore: 38, type: "transit", lat: 28.5672, lng: 77.2100, district: "South", nightRisk: 1.3 },
  { name: "Safdarjung Crossing", riskScore: 40, type: "transit", lat: 28.5705, lng: 77.2050, district: "South", nightRisk: 1.3 },
  { name: "Bhikaji Cama Place", riskScore: 38, type: "commercial", lat: 28.5660, lng: 77.1880, district: "South", nightRisk: 1.3 },
  { name: "Defence Colony", riskScore: 25, type: "residential", lat: 28.5720, lng: 77.2270, district: "South", nightRisk: 1.2 },
  { name: "Ashram Crossing", riskScore: 48, type: "transit", lat: 28.5630, lng: 77.2540, district: "South", nightRisk: 1.5 },
  { name: "New Friends Colony", riskScore: 28, type: "residential", lat: 28.5580, lng: 77.2700, district: "South", nightRisk: 1.2 },
  { name: "Zakir Nagar", riskScore: 55, type: "residential", lat: 28.5630, lng: 77.2800, district: "South", nightRisk: 1.5 },
  { name: "Jamia Nagar", riskScore: 52, type: "residential", lat: 28.5660, lng: 77.2800, district: "South", nightRisk: 1.5 },

  // ===== SOUTH EAST DELHI =====
  { name: "Sarita Vihar", riskScore: 42, type: "residential", lat: 28.5300, lng: 77.3050, district: "South East", nightRisk: 1.4 },
  { name: "Okhla Phase 1", riskScore: 55, type: "industrial", lat: 28.5300, lng: 77.2700, district: "South East", nightRisk: 1.6 },
  { name: "Okhla Phase 2", riskScore: 52, type: "industrial", lat: 28.5250, lng: 77.2650, district: "South East", nightRisk: 1.5 },
  { name: "Badarpur Border", riskScore: 75, type: "border", lat: 28.5020, lng: 77.3020, district: "South East", nightRisk: 2.0 },
  { name: "Mathura Road Highway", riskScore: 50, type: "highway", lat: 28.5500, lng: 77.2700, district: "South East", nightRisk: 1.5 },
  { name: "Apollo Reach", riskScore: 38, type: "transit", lat: 28.5250, lng: 77.2850, district: "South East", nightRisk: 1.3 },
  { name: "Jasola", riskScore: 40, type: "residential", lat: 28.5400, lng: 77.2900, district: "South East", nightRisk: 1.3 },
  { name: "Kalindi Kunj", riskScore: 58, type: "transit", lat: 28.5350, lng: 77.3250, district: "South East", nightRisk: 1.7 },

  // ===== EAST DELHI =====
  { name: "Shahdara Market", riskScore: 60, type: "commercial", lat: 28.6720, lng: 77.2820, district: "East", nightRisk: 1.7 },
  { name: "Anand Vihar ISBT", riskScore: 65, type: "transit", lat: 28.6465, lng: 77.3170, district: "East", nightRisk: 1.9 },
  { name: "Preet Vihar", riskScore: 38, type: "residential", lat: 28.6400, lng: 77.2970, district: "East", nightRisk: 1.3 },
  { name: "Vikas Marg", riskScore: 45, type: "highway", lat: 28.6350, lng: 77.2950, district: "East", nightRisk: 1.4 },
  { name: "Laxmi Nagar Market", riskScore: 50, type: "commercial", lat: 28.6320, lng: 77.2820, district: "East", nightRisk: 1.5 },
  { name: "Krishna Nagar", riskScore: 52, type: "residential", lat: 28.6580, lng: 77.2780, district: "East", nightRisk: 1.5 },
  { name: "Patparganj", riskScore: 42, type: "residential", lat: 28.6230, lng: 77.2870, district: "East", nightRisk: 1.3 },
  { name: "Dilshad Garden", riskScore: 48, type: "residential", lat: 28.6820, lng: 77.3120, district: "East", nightRisk: 1.4 },
  { name: "Mayur Vihar Phase 1", riskScore: 40, type: "residential", lat: 28.6100, lng: 77.2950, district: "East", nightRisk: 1.3 },
  { name: "Mayur Vihar Phase 3", riskScore: 42, type: "residential", lat: 28.6300, lng: 77.3300, district: "East", nightRisk: 1.3 },
  { name: "Akshardham", riskScore: 22, type: "tourist", lat: 28.6120, lng: 77.2770, district: "East", nightRisk: 1.1 },
  { name: "Ghazipur", riskScore: 62, type: "commercial", lat: 28.6200, lng: 77.3300, district: "East", nightRisk: 1.7 },
  { name: "Kondli", riskScore: 55, type: "residential", lat: 28.6150, lng: 77.3350, district: "East", nightRisk: 1.5 },

  // ===== NORTH EAST DELHI =====
  { name: "Seelampur Chowk", riskScore: 68, type: "commercial", lat: 28.6700, lng: 77.2700, district: "North East", nightRisk: 1.9 },
  { name: "Welcome", riskScore: 65, type: "transit", lat: 28.6740, lng: 77.2750, district: "North East", nightRisk: 1.8 },
  { name: "Jaffrabad", riskScore: 70, type: "residential", lat: 28.6820, lng: 77.2750, district: "North East", nightRisk: 2.0 },
  { name: "Mustafabad", riskScore: 72, type: "residential", lat: 28.7220, lng: 77.2700, district: "North East", nightRisk: 2.0 },
  { name: "Karawal Nagar", riskScore: 75, type: "residential", lat: 28.7320, lng: 77.2700, district: "North East", nightRisk: 2.0 },
  { name: "Yamuna Vihar", riskScore: 60, type: "residential", lat: 28.7150, lng: 77.2600, district: "North East", nightRisk: 1.7 },
  { name: "Gokulpuri", riskScore: 62, type: "residential", lat: 28.7180, lng: 77.2500, district: "North East", nightRisk: 1.7 },
  { name: "Bhajanpura", riskScore: 58, type: "residential", lat: 28.7000, lng: 77.2650, district: "North East", nightRisk: 1.6 },
  { name: "Wazirabad", riskScore: 65, type: "residential", lat: 28.7100, lng: 77.2400, district: "North East", nightRisk: 1.8 },

  // ===== SHAHDARA =====
  { name: "Shahdara Central", riskScore: 55, type: "commercial", lat: 28.6730, lng: 77.2830, district: "Shahdara", nightRisk: 1.6 },
  { name: "Vivek Vihar", riskScore: 42, type: "residential", lat: 28.6710, lng: 77.3150, district: "Shahdara", nightRisk: 1.3 },
  { name: "Rampura", riskScore: 60, type: "residential", lat: 28.6650, lng: 77.2850, district: "Shahdara", nightRisk: 1.6 },
  { name: "Mandoli", riskScore: 65, type: "residential", lat: 28.6900, lng: 77.3100, district: "Shahdara", nightRisk: 1.8 },

  // ===== OUTER RING ROAD & HIGHWAYS =====
  { name: "Dhaula Kuan Crossing", riskScore: 45, type: "highway", lat: 28.5800, lng: 77.1600, district: "South West", nightRisk: 1.4 },
  { name: "Raja Garden Flyover", riskScore: 42, type: "highway", lat: 28.6430, lng: 77.1230, district: "West", nightRisk: 1.3 },
  { name: "Defence Colony Flyover", riskScore: 40, type: "highway", lat: 28.5720, lng: 77.2270, district: "South", nightRisk: 1.3 },
  { name: "Naraina Ring Road", riskScore: 48, type: "highway", lat: 28.6200, lng: 77.1400, district: "West", nightRisk: 1.4 },
  { name: "Sarai Kale Khan", riskScore: 50, type: "transit", lat: 28.6000, lng: 77.2500, district: "Central", nightRisk: 1.5 },
  { name: "Akshardham Flyover", riskScore: 35, type: "highway", lat: 28.6150, lng: 77.2800, district: "East", nightRisk: 1.2 },
  { name: "Singhu Border", riskScore: 70, type: "border", lat: 28.8330, lng: 77.1300, district: "North West", nightRisk: 2.0 },
  { name: "Apsara Border", riskScore: 65, type: "border", lat: 28.6800, lng: 77.3200, district: "Shahdara", nightRisk: 1.8 },

  // ===== FAR SOUTH DELHI =====
  { name: "Mehrauli Market", riskScore: 45, type: "commercial", lat: 28.5278, lng: 77.1850, district: "South", nightRisk: 1.4 },
  { name: "Qutub Minar Area", riskScore: 22, type: "tourist", lat: 28.5245, lng: 77.1855, district: "South", nightRisk: 1.1 },
  { name: "Chhatarpur", riskScore: 40, type: "residential", lat: 28.5050, lng: 77.1830, district: "South", nightRisk: 1.3 },
  { name: "Aya Nagar", riskScore: 50, type: "residential", lat: 28.4700, lng: 77.1500, district: "South", nightRisk: 1.5 },
  { name: "Arjangarh", riskScore: 42, type: "residential", lat: 28.4900, lng: 77.1650, district: "South", nightRisk: 1.3 },
  { name: "Ghitorni", riskScore: 38, type: "residential", lat: 28.5100, lng: 77.1700, district: "South", nightRisk: 1.3 },
  { name: "Sultanpur", riskScore: 35, type: "residential", lat: 28.5150, lng: 77.1750, district: "South", nightRisk: 1.2 },
  { name: "Fatehpur Beri", riskScore: 45, type: "residential", lat: 28.5000, lng: 77.1900, district: "South", nightRisk: 1.4 },

  // ===== ADDITIONAL HIGH-RISK SLUM/INFORMAL AREAS =====
  { name: "Yamuna Pushta", riskScore: 72, type: "slum", lat: 28.6400, lng: 77.2500, district: "Central", nightRisk: 2.0 },
  { name: "Sanjay Colony Bawana", riskScore: 75, type: "slum", lat: 28.8000, lng: 77.0500, district: "North West", nightRisk: 2.0 },
  { name: "Bhalswa", riskScore: 70, type: "slum", lat: 28.7400, lng: 77.1700, district: "North West", nightRisk: 2.0 },
  { name: "Kathputli Colony", riskScore: 68, type: "slum", lat: 28.6700, lng: 77.1500, district: "West", nightRisk: 1.9 },

  // ===== UNIVERSITY/STUDENT AREAS =====
  { name: "Delhi University North Campus", riskScore: 30, type: "institutional", lat: 28.6573, lng: 77.1588, district: "North", nightRisk: 1.2 },
  { name: "DU Vijay Nagar", riskScore: 38, type: "residential", lat: 28.7020, lng: 77.1800, district: "North", nightRisk: 1.3 },
  { name: "GTB Nagar", riskScore: 35, type: "residential", lat: 28.7010, lng: 77.2000, district: "North", nightRisk: 1.2 },
  { name: "Hudson Lane", riskScore: 40, type: "commercial", lat: 28.6680, lng: 77.1650, district: "North", nightRisk: 1.4 },
  { name: "Kamla Nagar Market", riskScore: 42, type: "commercial", lat: 28.6810, lng: 77.2050, district: "North", nightRisk: 1.4 },

  // ===== ADDITIONAL TRANSIT HUBS =====
  { name: "New Delhi Railway Station", riskScore: 65, type: "transit", lat: 28.6430, lng: 77.2197, district: "Central", nightRisk: 1.9 },
  { name: "Old Delhi Railway Station", riskScore: 68, type: "transit", lat: 28.6630, lng: 77.2190, district: "Central", nightRisk: 1.9 },
  { name: "Anand Vihar Terminal", riskScore: 60, type: "transit", lat: 28.6460, lng: 77.3160, district: "East", nightRisk: 1.7 },
  { name: "Hazrat Nizamuddin Station", riskScore: 55, type: "transit", lat: 28.5880, lng: 77.2530, district: "South East", nightRisk: 1.6 },
  { name: "Sarai Rohilla Station", riskScore: 50, type: "transit", lat: 28.6660, lng: 77.1830, district: "Central", nightRisk: 1.5 },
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

// District list for reference
export const DELHI_DISTRICTS = [
  "Central",
  "East",
  "New Delhi",
  "North",
  "North East",
  "North West",
  "Shahdara",
  "South",
  "South East",
  "South West",
  "West",
];

// Delhi bounding box
export const DELHI_BOUNDS = {
  north: 28.88,
  south: 28.40,
  east: 77.35,
  west: 76.83,
};
