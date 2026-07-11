// Delhi CCTV Camera Locations
// Placed at major intersections, markets, metro stations, tourist spots,
// and high-surveillance areas across all Delhi zones.
// Note: These are representative locations at known high-surveillance points
// (actual camera placement is not publicly published for security reasons).

export interface CctvCamera {
  id: string;
  name: string;
  lat: number;
  lng: number;
  area: string;
  type: "intersection" | "market" | "metro" | "tourist" | "government" | "border" | "highway";
}

// Delhi bounding box (for reference)
// North: 28.88, South: 28.40, East: 77.35, West: 76.83

export const CCTV_CAMERAS: CctvCamera[] = [
  // ===== Central Delhi (Connaught Place, Parliament, India Gate) =====
  { id: "cctv-001", name: "CP Inner Circle Cam", lat: 28.6313, lng: 77.2197, area: "Connaught Place", type: "market" },
  { id: "cctv-002", name: "CP Outer Circle Cam", lat: 28.6340, lng: 77.2185, area: "Connaught Place", type: "market" },
  { id: "cctv-003", name: "Janpath Crossing Cam", lat: 28.6277, lng: 77.2160, area: "Janpath", type: "intersection" },
  { id: "cctv-004", name: "Parliament Street Cam", lat: 28.6224, lng: 77.2150, area: "Parliament Street", type: "government" },
  { id: "cctv-005", name: "India Gate Junction Cam", lat: 28.6129, lng: 77.2295, area: "India Gate", type: "tourist" },
  { id: "cctv-006", name: "Rashtrapati Bhavan Cam", lat: 28.6144, lng: 77.1996, area: "Rashtrapati Bhavan", type: "government" },
  { id: "cctv-007", name: "Sansad Marg Cam", lat: 28.6200, lng: 77.2100, area: "Sansad Marg", type: "government" },
  { id: "cctv-008", name: "Barakhamba Road Cam", lat: 28.6290, lng: 77.2240, area: "Barakhamba Road", type: "intersection" },
  { id: "cctv-009", name: "Mandi House Crossing", lat: 28.6280, lng: 77.2330, area: "Mandi House", type: "intersection" },
  { id: "cctv-010", name: "ITO Crossing Cam", lat: 28.6285, lng: 77.2410, area: "ITO", type: "intersection" },

  // ===== Old Delhi (Chandni Chowk, Jama Masjid, Red Fort) =====
  { id: "cctv-011", name: "Chandni Chowk Market Cam", lat: 28.6562, lng: 77.2300, area: "Chandni Chowk", type: "market" },
  { id: "cctv-012", name: "Jama Masjid Cam", lat: 28.6507, lng: 77.2334, area: "Jama Masjid", type: "tourist" },
  { id: "cctv-013", name: "Red Fort Entrance Cam", lat: 28.6562, lng: 77.2410, area: "Red Fort", type: "tourist" },
  { id: "cctv-014", name: "Delhi Junction Station Cam", lat: 28.6630, lng: 77.2190, area: "Old Delhi Station", type: "metro" },
  { id: "cctv-015", name: "Chawri Bazar Cam", lat: 28.6490, lng: 77.2270, area: "Chawri Bazar", type: "market" },

  // ===== Paharganj & Karol Bagh =====
  { id: "cctv-016", name: "Paharganj Main Bazar Cam", lat: 28.6455, lng: 77.2165, area: "Paharganj", type: "market" },
  { id: "cctv-017", name: "New Delhi Station Cam", lat: 28.6430, lng: 77.2197, area: "New Delhi Station", type: "metro" },
  { id: "cctv-018", name: "Karol Bagh Market Cam", lat: 28.6510, lng: 77.1905, area: "Karol Bagh", type: "market" },
  { id: "cctv-019", name: "Ajmal Khan Road Cam", lat: 28.6480, lng: 77.1885, area: "Karol Bagh", type: "market" },
  { id: "cctv-020", name: "Rajendra Place Crossing", lat: 28.6410, lng: 77.1790, area: "Rajendra Place", type: "intersection" },

  // ===== South Delhi (Lajpat Nagar, Saket, Greater Kailash) =====
  { id: "cctv-021", name: "Lajpat Nagar Market Cam", lat: 28.5678, lng: 77.2430, area: "Lajpat Nagar", type: "market" },
  { id: "cctv-022", name: "Moolchand Crossing Cam", lat: 28.5650, lng: 77.2350, area: "Moolchand", type: "intersection" },
  { id: "cctv-023", name: "Saket District Centre Cam", lat: 28.5245, lng: 77.2165, area: "Saket", type: "market" },
  { id: "cctv-024", name: "Select Citywalk Mall Cam", lat: 28.5210, lng: 77.2170, area: "Saket", type: "market" },
  { id: "cctv-025", name: "Greater Kailash M Block Cam", lat: 28.5420, lng: 77.2375, area: "Greater Kailash", type: "market" },
  { id: "cctv-026", name: "Kalkaji Mandir Cam", lat: 28.5425, lng: 77.2575, area: "Kalkaji", type: "tourist" },
  { id: "cctv-027", name: "Nehru Place Cam", lat: 28.5500, lng: 77.2500, area: "Nehru Place", type: "market" },
  { id: "cctv-028", name: "AIIMS Crossing Cam", lat: 28.5672, lng: 77.2100, area: "AIIMS", type: "intersection" },
  { id: "cctv-029", name: "Safdarjung Crossing Cam", lat: 28.5705, lng: 77.2050, area: "Safdarjung", type: "intersection" },
  { id: "cctv-030", name: "Bhikaji Cama Place Cam", lat: 28.5660, lng: 77.1880, area: "Bhikaji Cama", type: "intersection" },

  // ===== South West Delhi (Vasant Kunj, Vasant Vihar, IGI Airport) =====
  { id: "cctv-031", name: "IGI Airport T3 Cam", lat: 28.5562, lng: 77.1000, area: "IGI Airport", type: "border" },
  { id: "cctv-032", name: "Vasant Kunj Mall Road Cam", lat: 28.5240, lng: 77.1580, area: "Vasant Kunj", type: "market" },
  { id: "cctv-033", name: "Vasant Vihar Market Cam", lat: 28.5575, lng: 77.1585, area: "Vasant Vihar", type: "market" },
  { id: "cctv-034", name: "Mahipalpur Crossing Cam", lat: 28.5490, lng: 77.1280, area: "Mahipalpur", type: "intersection" },
  { id: "cctv-035", name: "Rao Tula Ram Marg Cam", lat: 28.5700, lng: 77.1700, area: "RTR Marg", type: "highway" },

  // ===== West Delhi (Dwarka, Rajouri Garden, Janakpuri) =====
  { id: "cctv-036", name: "Dwarka Sector 12 Market Cam", lat: 28.5875, lng: 77.0425, area: "Dwarka", type: "market" },
  { id: "cctv-037", name: "Dwarka Sector 10 Crossing", lat: 28.5870, lng: 77.0720, area: "Dwarka", type: "intersection" },
  { id: "cctv-038", name: "Rajouri Garden Market Cam", lat: 28.6425, lng: 77.1225, area: "Rajouri Garden", type: "market" },
  { id: "cctv-039", name: "Janakpuri District Centre Cam", lat: 28.6275, lng: 77.0875, area: "Janakpuri", type: "market" },
  { id: "cctv-040", name: "Janakpuri East Crossing", lat: 28.6330, lng: 77.0850, area: "Janakpuri", type: "intersection" },
  { id: "cctv-041", name: "Tagore Garden Crossing", lat: 28.6380, lng: 77.1120, area: "Tagore Garden", type: "intersection" },
  { id: "cctv-042", name: "Uttam Nagar Main Market Cam", lat: 28.6225, lng: 77.0625, area: "Uttam Nagar", type: "market" },
  { id: "cctv-043", name: "Punjabi Bagh Crossing", lat: 28.6750, lng: 77.1310, area: "Punjabi Bagh", type: "intersection" },

  // ===== North West Delhi (Rohini, Pitampura, Jahangirpuri) =====
  { id: "cctv-044", name: "Rohini Sector 7 Market Cam", lat: 28.7025, lng: 77.1225, area: "Rohini", type: "market" },
  { id: "cctv-045", name: "Rohini East Metro Cam", lat: 28.6950, lng: 77.1250, area: "Rohini", type: "metro" },
  { id: "cctv-046", name: "Pitampura TV Tower Cam", lat: 28.6925, lng: 77.1325, area: "Pitampura", type: "intersection" },
  { id: "cctv-047", name: "Jahangirpuri Crossing Cam", lat: 28.7220, lng: 77.1620, area: "Jahangirpuri", type: "intersection" },
  { id: "cctv-048", name: "Netaji Subhash Place Cam", lat: 28.6900, lng: 77.1500, area: "NSP", type: "market" },
  { id: "cctv-049", name: "Model Town Crossing", lat: 28.7080, lng: 77.1930, area: "Model Town", type: "intersection" },
  { id: "cctv-050", name: "Bawana Border Cam", lat: 28.7800, lng: 77.0400, area: "Bawana", type: "border" },

  // ===== North Delhi (Civil Lines, Mukherjee Nagar, ISBT) =====
  { id: "cctv-051", name: "ISBT Kashmere Gate Cam", lat: 28.6675, lng: 77.2280, area: "Kashmere Gate", type: "metro" },
  { id: "cctv-052", name: "Kashmere Gate Crossing", lat: 28.6660, lng: 77.2290, area: "Kashmere Gate", type: "intersection" },
  { id: "cctv-053", name: "Mukherjee Nagar Cam", lat: 28.7110, lng: 77.2100, area: "Mukherjee Nagar", type: "market" },
  { id: "cctv-054", name: "Civil Lines Cam", lat: 28.6800, lng: 77.2230, area: "Civil Lines", type: "intersection" },
  { id: "cctv-055", name: "Majnu Ka Tilla Cam", lat: 28.7000, lng: 77.2300, area: "Majnu Ka Tilla", type: "border" },

  // ===== East Delhi (Shahdara, Anand Vihar, Preet Vihar) =====
  { id: "cctv-056", name: "Shahdara Market Cam", lat: 28.6720, lng: 77.2820, area: "Shahdara", type: "market" },
  { id: "cctv-057", name: "Anand Vihar ISBT Cam", lat: 28.6465, lng: 77.3170, area: "Anand Vihar", type: "border" },
  { id: "cctv-058", name: "Anand Vihar Metro Cam", lat: 28.6470, lng: 77.3160, area: "Anand Vihar", type: "metro" },
  { id: "cctv-059", name: "Preet Vihar Crossing Cam", lat: 28.6400, lng: 77.2970, area: "Preet Vihar", type: "intersection" },
  { id: "cctv-060", name: "Vikas Marg Cam", lat: 28.6350, lng: 77.2950, area: "Vikas Marg", type: "highway" },
  { id: "cctv-061", name: "Laxmi Nagar Market Cam", lat: 28.6320, lng: 77.2820, area: "Laxmi Nagar", type: "market" },
  { id: "cctv-062", name: "Krishna Nagar Cam", lat: 28.6580, lng: 77.2780, area: "Krishna Nagar", type: "market" },
  { id: "cctv-063", name: "Patparganj Cam", lat: 28.6230, lng: 77.2870, area: "Patparganj", type: "intersection" },
  { id: "cctv-064", name: "Dilshad Garden Cam", lat: 28.6820, lng: 77.3120, area: "Dilshad Garden", type: "market" },

  // ===== South East Delhi (Noida border, Sarita Vihar, Okhla) =====
  { id: "cctv-065", name: "Sarita Vihar Crossing Cam", lat: 28.5300, lng: 77.3050, area: "Sarita Vihar", type: "intersection" },
  { id: "cctv-066", name: "Okhla Phase 1 Cam", lat: 28.5300, lng: 77.2700, area: "Okhla", type: "intersection" },
  { id: "cctv-067", name: "Mathura Road Highway Cam", lat: 28.5500, lng: 77.2700, area: "Mathura Road", type: "highway" },
  { id: "cctv-068", name: "Badarpur Border Cam", lat: 28.5020, lng: 77.3020, area: "Badarpur", type: "border" },
  { id: "cctv-069", name: "Apollo Reach Cam", lat: 28.5250, lng: 77.2850, area: "Sarita Vihar", type: "intersection" },

  // ===== Far South Delhi (Mehrauli, Aya Nagar, Vasant Kunj) =====
  { id: "cctv-070", name: "Mehrauli Market Cam", lat: 28.5278, lng: 77.1850, area: "Mehrauli", type: "market" },
  { id: "cctv-071", name: "Qutub Minar Cam", lat: 28.5245, lng: 77.1855, area: "Qutub Minar", type: "tourist" },
  { id: "cctv-072", name: "Chhatarpur Metro Cam", lat: 28.5050, lng: 77.1830, area: "Chhatarpur", type: "metro" },
  { id: "cctv-073", name: "Aya Nagar Crossing", lat: 28.4700, lng: 77.1500, area: "Aya Nagar", type: "intersection" },
  { id: "cctv-074", name: "Arjangarh Metro Cam", lat: 28.4900, lng: 77.1650, area: "Arjangarh", type: "metro" },

  // ===== Major Highway Junctions (Ring Road, Outer Ring Road) =====
  { id: "cctv-075", name: "Dhaula Kuan Crossing Cam", lat: 28.5800, lng: 77.1600, area: "Dhaula Kuan", type: "highway" },
  { id: "cctv-076", name: "Raja Garden Crossing Cam", lat: 28.6430, lng: 77.1230, area: "Raja Garden", type: "highway" },
  { id: "cctv-077", name: "Naraina Ring Road Cam", lat: 28.6200, lng: 77.1400, area: "Naraina", type: "highway" },
  { id: "cctv-078", name: "Mayapuri Crossing Cam", lat: 28.6300, lng: 77.1350, area: "Mayapuri", type: "intersection" },
  { id: "cctv-079", name: "Defence Colony Flyover Cam", lat: 28.5720, lng: 77.2270, area: "Defence Colony", type: "highway" },
  { id: "cctv-080", name: "Ashram Crossing Cam", lat: 28.5630, lng: 77.2540, area: "Ashram", type: "intersection" },

  // ===== Narela / Bawana Industrial (North) =====
  { id: "cctv-081", name: "Narela Industrial Cam", lat: 28.8500, lng: 77.0900, area: "Narela", type: "border" },
  { id: "cctv-082", name: "Bawana Industrial Cam", lat: 28.8000, lng: 77.0500, area: "Bawana", type: "border" },

  // ===== Key Metro Station Surroundings (high footfall) =====
  { id: "cctv-083", name: "Rajiv Chowk Metro Cam", lat: 28.6328, lng: 77.2197, area: "Rajiv Chowk", type: "metro" },
  { id: "cctv-084", name: "Central Secretariat Metro Cam", lat: 28.6147, lng: 77.2119, area: "Central Secretariat", type: "metro" },
  { id: "cctv-085", name: "Huda City Centre Metro Cam", lat: 28.4590, lng: 77.0720, area: "Huda City Centre", type: "metro" },
  { id: "cctv-086", name: "Noida City Centre Metro Cam", lat: 28.5740, lng: 77.3560, area: "Noida City Centre", type: "metro" },
  { id: "cctv-087", name: "Vaishali Metro Cam", lat: 28.6490, lng: 77.3320, area: "Vaishali", type: "metro" },
  { id: "cctv-088", name: "Botanical Garden Metro Cam", lat: 28.5630, lng: 77.3250, area: "Botanical Garden", type: "metro" },

  // ===== Ghazipur / Mayur Vihar (East) =====
  { id: "cctv-089", name: "Ghazipur Landfill Cam", lat: 28.6200, lng: 77.3300, area: "Ghazipur", type: "border" },
  { id: "cctv-090", name: "Mayur Vihar Phase 1 Cam", lat: 28.6100, lng: 77.2950, area: "Mayur Vihar", type: "intersection" },
  { id: "cctv-091", name: "Mayur Vihar Phase 3 Cam", lat: 28.6300, lng: 77.3300, area: "Mayur Vihar", type: "intersection" },
  { id: "cctv-092", name: "Akshardham Cam", lat: 28.6120, lng: 77.2770, area: "Akshardham", type: "tourist" },

  // ===== R K Puram / Moti Bagh (South Central) =====
  { id: "cctv-093", name: "R K Puram Sector 7 Cam", lat: 28.5630, lng: 77.1670, area: "R K Puram", type: "market" },
  { id: "cctv-094", name: "Moti Bagh Crossing", lat: 28.5680, lng: 77.1770, area: "Moti Bagh", type: "intersection" },
  { id: "cctv-095", name: "Dhaula Kuan Ring Road Cam", lat: 28.5760, lng: 77.1660, area: "Dhaula Kuan", type: "highway" },

  // ===== Pragati Maidan / Supreme Court Area =====
  { id: "cctv-096", name: "Pragati Maidan Gate Cam", lat: 28.6110, lng: 77.2370, area: "Pragati Maidan", type: "tourist" },
  { id: "cctv-097", name: "Supreme Court Cam", lat: 28.6150, lng: 77.2400, area: "Supreme Court", type: "government" },
  { id: "cctv-098", name: "Tilak Bridge Cam", lat: 28.6240, lng: 77.2380, area: "Tilak Bridge", type: "intersection" },

  // ===== Connaught Place周边 Additional =====
  { id: "cctv-099", name: "Baba Kharak Singh Marg Cam", lat: 28.6350, lng: 77.2090, area: "BKS Marg", type: "intersection" },
  { id: "cctv-100", name: "Bangla Sahib Road Cam", lat: 28.6260, lng: 77.2090, area: "Bangla Sahib", type: "tourist" },
];

// CCTV type labels and icons for display
export const CCTV_TYPE_INFO: Record<CctvCamera["type"], { label: string; icon: string; color: string }> = {
  intersection: { label: "Traffic Intersection", icon: "🚦", color: "#5E5CE6" },
  market: { label: "Market Area", icon: "📹", color: "#AF52DE" },
  metro: { label: "Metro Station", icon: "🚇", color: "#FF9500" },
  tourist: { label: "Tourist Spot", icon: "📸", color: "#FF3B30" },
  government: { label: "Government Zone", icon: "🏛️", color: "#34C759" },
  border: { label: "Border/Highway", icon: "🛂", color: "#FFCC00" },
  highway: { label: "Highway Junction", icon: "🛣️", color: "#5856D6" },
};

// Delhi bounding box for reference
export const DELHI_BOUNDS = {
  north: 28.88,
  south: 28.40,
  east: 77.35,
  west: 76.83,
};
