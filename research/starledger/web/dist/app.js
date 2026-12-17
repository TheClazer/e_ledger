(() => {
  // data/plants.json
  var plants_default = [{ registration: "INSOE0001GJ", gz_sl: 1, name: "ArcelorMittal Nippon Steel India", district: "Hazira, Surat", state: "GJ", baseline_output_t: 7683382, baseline_gei_tco2e_per_t: 2.2701, target_2026_27_tco2e_per_t: 2.1695, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0002AP", gz_sl: 2, name: "Rashtriya Ispat Nigam", district: "Visakhapatnam", state: "AP", baseline_output_t: 4411374, baseline_gei_tco2e_per_t: 2.9781, target_2026_27_tco2e_per_t: 2.805, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0003OD", gz_sl: 3, name: "Rourkela Steel Plant", district: "Sundargarh", state: "OD", baseline_output_t: 4161241, baseline_gei_tco2e_per_t: 2.9509, target_2026_27_tco2e_per_t: 2.7809, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0004JH", gz_sl: 4, name: "SAIL Bokaro Steel Plant", district: "Bokaro", state: "JH", baseline_output_t: 4309143, baseline_gei_tco2e_per_t: 3.2056, target_2026_27_tco2e_per_t: 3.005, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0005CG", gz_sl: 5, name: "Bhilai Steel Plant", district: "Durg", state: "CG", baseline_output_t: 5675148, baseline_gei_tco2e_per_t: 3.1487, target_2026_27_tco2e_per_t: 2.9551, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0006JH", gz_sl: 6, name: "Tata Steel", district: "Jamshedpur", state: "JH", baseline_output_t: 10703390, baseline_gei_tco2e_per_t: 2.363, target_2026_27_tco2e_per_t: 2.254, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0007WB", gz_sl: 7, name: "Durgapur Steel Plant", district: "Paschim Bardhaman", state: "WB", baseline_output_t: 2304920, baseline_gei_tco2e_per_t: 3.1452, target_2026_27_tco2e_per_t: 2.9521, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0008KA", gz_sl: 8, name: "JSW Steel (Vijayanagar)", district: "Ballari", state: "KA", baseline_output_t: 11739649, baseline_gei_tco2e_per_t: 2.6178, target_2026_27_tco2e_per_t: 2.484, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0009CG", gz_sl: 9, name: "Jindal Steel and Power", district: "Raigarh", state: "CG", baseline_output_t: 3252666, baseline_gei_tco2e_per_t: 3.2231, target_2026_27_tco2e_per_t: 3.0203, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0010WB", gz_sl: 10, name: "SAIL-IISCO Steel Plant", district: "Paschim Bardhaman", state: "WB", baseline_output_t: 2528925, baseline_gei_tco2e_per_t: 3.2, target_2026_27_tco2e_per_t: 3, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0011MH", gz_sl: 11, name: "JSW Steel (Geetapuram)", district: "Raigad", state: "MH", baseline_output_t: 8904781, baseline_gei_tco2e_per_t: 2.7222, target_2026_27_tco2e_per_t: 2.5775, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0012OD", gz_sl: 12, name: "JSW Sambalpur Steel", district: "Sambalpur", state: "OD", baseline_output_t: 3179861, baseline_gei_tco2e_per_t: 3.6421, target_2026_27_tco2e_per_t: 3.3831, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0013OD", gz_sl: 13, name: "Tata Steel (Meramandali)", district: "Dhenkanal", state: "OD", baseline_output_t: 5158574, baseline_gei_tco2e_per_t: 2.8399, target_2026_27_tco2e_per_t: 2.6824, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0014TN", gz_sl: 14, name: "JSW Steel (Salem)", district: "Salem", state: "TN", baseline_output_t: 1111813, baseline_gei_tco2e_per_t: 2.7456, target_2026_27_tco2e_per_t: 2.5984, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0015OD", gz_sl: 15, name: "Jindal Steel & Power", district: "Angul", state: "OD", baseline_output_t: 4390777, baseline_gei_tco2e_per_t: 3.1376, target_2026_27_tco2e_per_t: 2.9454, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0016OD", gz_sl: 16, name: "Tata Steel (Kalinganagar)", district: "Jajpur", state: "OD", baseline_output_t: 3464728, baseline_gei_tco2e_per_t: 2.4891, target_2026_27_tco2e_per_t: 2.3681, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0017AP", gz_sl: 17, name: "Arjas Steel", district: "Anantapur", state: "AP", baseline_output_t: 293008, baseline_gei_tco2e_per_t: 3.6598, target_2026_27_tco2e_per_t: 3.3983, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0018JH", gz_sl: 18, name: "ESL Steel", district: "Bokaro", state: "JH", baseline_output_t: 1195848, baseline_gei_tco2e_per_t: 3.3736, target_2026_27_tco2e_per_t: 3.1514, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0019OD", gz_sl: 19, name: "Tata Steel Long Products", district: "Keonjhar", state: "OD", baseline_output_t: 457938, baseline_gei_tco2e_per_t: 2.0905, target_2026_27_tco2e_per_t: 1.9889, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0021GA", gz_sl: 20, name: "Shraddha Ispat", district: "Sanguem", state: "GA", baseline_output_t: 67250, baseline_gei_tco2e_per_t: 2.4373, target_2026_27_tco2e_per_t: 2.2993, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0022GA", gz_sl: 21, name: "Ambey Metallic", district: "Sattari", state: "GA", baseline_output_t: 38182, baseline_gei_tco2e_per_t: 2.2369, target_2026_27_tco2e_per_t: 2.1206, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0023MH", gz_sl: 22, name: "JSW Steel (Salav)", district: "Raigad", state: "MH", baseline_output_t: 780890, baseline_gei_tco2e_per_t: 0.9234, target_2026_27_tco2e_per_t: 0.8719, role: "intermediate_dri", inputs: "natural gas + pellets", known_supplier_regs: null, evidence: "JSW Salav: DRI/HBI only (JSW AR 2023-24); DRI is an intermediate, not finished steel" }, { registration: "INSOE0024MH", gz_sl: 23, name: "Lloyds Metals and Energy", district: "Chandrapur", state: "MH", baseline_output_t: 235104, baseline_gei_tco2e_per_t: 2.5742, target_2026_27_tco2e_per_t: 2.4202, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0025OD", gz_sl: 24, name: "MGM Minerals", district: "Dhenkanal", state: "OD", baseline_output_t: 118971, baseline_gei_tco2e_per_t: 1.9515, target_2026_27_tco2e_per_t: 1.863, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0026OD", gz_sl: 25, name: "Rungta Mines", district: "Keonjhar", state: "OD", baseline_output_t: 234661, baseline_gei_tco2e_per_t: 2.1566, target_2026_27_tco2e_per_t: 2.0485, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0027OD", gz_sl: 26, name: "B.R. Sponge & Power", district: "Sundargarh", state: "OD", baseline_output_t: 46883, baseline_gei_tco2e_per_t: 3.121, target_2026_27_tco2e_per_t: 2.8947, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0028OD", gz_sl: 27, name: "Sponge Udyog", district: "Sundargarh", state: "OD", baseline_output_t: 48917, baseline_gei_tco2e_per_t: 2.9442, target_2026_27_tco2e_per_t: 2.7428, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0029OD", gz_sl: 28, name: "Times Steel and Power", district: "Sundargarh", state: "OD", baseline_output_t: 92430, baseline_gei_tco2e_per_t: 2.7324, target_2026_27_tco2e_per_t: 2.559, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0030KA", gz_sl: 29, name: "Bhadrashree Steel & Power", district: "Koppal", state: "KA", baseline_output_t: 57101, baseline_gei_tco2e_per_t: 2.3651, target_2026_27_tco2e_per_t: 2.2352, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0031JH", gz_sl: 30, name: "Aloke Steels Industries", district: "Ramgarh", state: "JH", baseline_output_t: 103442, baseline_gei_tco2e_per_t: 2.213, target_2026_27_tco2e_per_t: 2.0992, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0032WB", gz_sl: 31, name: "Rashmi Ispat", district: "Jhargram", state: "WB", baseline_output_t: 123433, baseline_gei_tco2e_per_t: 2.3118, target_2026_27_tco2e_per_t: 2.1876, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0033KA", gz_sl: 32, name: "Dhruvdesh Metasteel", district: "Koppal", state: "KA", baseline_output_t: 75281, baseline_gei_tco2e_per_t: 2.119, target_2026_27_tco2e_per_t: 2.0147, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0034KA", gz_sl: 33, name: "Jairaj Ispat", district: "Ballari", state: "KA", baseline_output_t: 81625, baseline_gei_tco2e_per_t: 2.1595, target_2026_27_tco2e_per_t: 2.0512, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0035TN", gz_sl: 34, name: "Akshara Industries", district: "Tiruvallur", state: "TN", baseline_output_t: 66973, baseline_gei_tco2e_per_t: 2.9698, target_2026_27_tco2e_per_t: 2.7649, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0036KA", gz_sl: 35, name: "JSW Projects", district: "Ballari", state: "KA", baseline_output_t: 76259, baseline_gei_tco2e_per_t: 2.1625, target_2026_27_tco2e_per_t: 2.0539, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0037JH", gz_sl: 36, name: "Atibir Industries", district: "Giridih", state: "JH", baseline_output_t: 37676, baseline_gei_tco2e_per_t: 2.5651, target_2026_27_tco2e_per_t: 2.4122, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0038KA", gz_sl: 37, name: "Janki Corporation", district: "Ballari", state: "KA", baseline_output_t: 315202, baseline_gei_tco2e_per_t: 2.3245, target_2026_27_tco2e_per_t: 2.199, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0039CG", gz_sl: 38, name: "Shiavaly Ispat and Power", district: "Raipur", state: "CG", baseline_output_t: 89461, baseline_gei_tco2e_per_t: 2.2765, target_2026_27_tco2e_per_t: 2.1561, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0040KA", gz_sl: 39, name: "Baba Akhila Sai Jyothi Industries", district: "Koppal", state: "KA", baseline_output_t: 94070, baseline_gei_tco2e_per_t: 1.972, target_2026_27_tco2e_per_t: 1.8817, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0041JH", gz_sl: 40, name: "Sai Sponge (India)", district: "West Singhbhum", state: "JH", baseline_output_t: 62641, baseline_gei_tco2e_per_t: 2.7848, target_2026_27_tco2e_per_t: 2.6046, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0042CG", gz_sl: 41, name: "Ghankun Steels", district: "Raipur", state: "CG", baseline_output_t: 73246, baseline_gei_tco2e_per_t: 2.1793, target_2026_27_tco2e_per_t: 2.0689, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0043OD", gz_sl: 42, name: "Adhunik Metaliks", district: "Sundargarh", state: "OD", baseline_output_t: 113070, baseline_gei_tco2e_per_t: 2.461, target_2026_27_tco2e_per_t: 2.3203, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0044WB", gz_sl: 43, name: "Rishabh Sponge", district: "Bankura", state: "WB", baseline_output_t: 83543, baseline_gei_tco2e_per_t: 2.9534, target_2026_27_tco2e_per_t: 2.7507, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0045TS", gz_sl: 44, name: "Jeevaka Industries", district: "Sangareddy", state: "TS", baseline_output_t: 99162, baseline_gei_tco2e_per_t: 2.0753, target_2026_27_tco2e_per_t: 1.9752, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0046KA", gz_sl: 45, name: "Scan Steels", district: "Ballari", state: "KA", baseline_output_t: 55163, baseline_gei_tco2e_per_t: 3.2001, target_2026_27_tco2e_per_t: 2.9622, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0047OD", gz_sl: 46, name: "Vishal Metallics", district: "Sundargarh", state: "OD", baseline_output_t: 56794, baseline_gei_tco2e_per_t: 2.5947, target_2026_27_tco2e_per_t: 2.4383, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0048KA", gz_sl: 47, name: "Shree Venkateshwara Sponge & Power", district: "Ballari", state: "KA", baseline_output_t: 42080, baseline_gei_tco2e_per_t: 2.1556, target_2026_27_tco2e_per_t: 2.0477, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0049KA", gz_sl: 48, name: "Thanush Ispat", district: "Koppal", state: "KA", baseline_output_t: 226733, baseline_gei_tco2e_per_t: 2.3629, target_2026_27_tco2e_per_t: 2.2332, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0050KA", gz_sl: 49, name: "Hindustan Calcined Metals", district: "Ballari", state: "KA", baseline_output_t: 59604, baseline_gei_tco2e_per_t: 2.1147, target_2026_27_tco2e_per_t: 2.0108, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0051AP", gz_sl: 50, name: "SLV Steels & Alloys", district: "Anantapuramu", state: "AP", baseline_output_t: 46948, baseline_gei_tco2e_per_t: 3.148, target_2026_27_tco2e_per_t: 2.9178, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0052KA", gz_sl: 51, name: "Tunics Sponge", district: "Ballari", state: "KA", baseline_output_t: 65830, baseline_gei_tco2e_per_t: 2.3562, target_2026_27_tco2e_per_t: 2.2272, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0053KA", gz_sl: 52, name: "Mahamanav Ispat", district: "Ballari", state: "KA", baseline_output_t: 65817, baseline_gei_tco2e_per_t: 2.1356, target_2026_27_tco2e_per_t: 2.0296, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0054OD", gz_sl: 53, name: "Kaushal Ferro Metals", district: "Sundargarh", state: "OD", baseline_output_t: 53369, baseline_gei_tco2e_per_t: 2.1807, target_2026_27_tco2e_per_t: 2.0702, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0055KA", gz_sl: 54, name: "Agarwal Sponge & Energy", district: "Ballari", state: "KA", baseline_output_t: 104528, baseline_gei_tco2e_per_t: 2.669, target_2026_27_tco2e_per_t: 2.5035, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0056KA", gz_sl: 55, name: "Popuri Steels", district: "Ballari", state: "KA", baseline_output_t: 40730, baseline_gei_tco2e_per_t: 2.8027, target_2026_27_tco2e_per_t: 2.6203, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0057KA", gz_sl: 56, name: "Suvan Steels / Bellagal Steels", district: "Ballari", state: "KA", baseline_output_t: 62036, baseline_gei_tco2e_per_t: 2.5543, target_2026_27_tco2e_per_t: 2.4028, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0058AP", gz_sl: 57, name: "BIOP Steels and Power", district: "Anantapur", state: "AP", baseline_output_t: 47255, baseline_gei_tco2e_per_t: 2.6145, target_2026_27_tco2e_per_t: 2.4557, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0059KA", gz_sl: 58, name: "Vanya Steel", district: "Koppal", state: "KA", baseline_output_t: 166737, baseline_gei_tco2e_per_t: 2.1796, target_2026_27_tco2e_per_t: 2.0693, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0060KA", gz_sl: 59, name: "Rayen Steels", district: "Ballari", state: "KA", baseline_output_t: 74805, baseline_gei_tco2e_per_t: 2.2525, target_2026_27_tco2e_per_t: 2.1346, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0061KA", gz_sl: 60, name: "Padmavati Ferrous", district: "Ballari", state: "KA", baseline_output_t: 167965, baseline_gei_tco2e_per_t: 2.5955, target_2026_27_tco2e_per_t: 2.439, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0062OD", gz_sl: 61, name: "Crackers India Alloys", district: "Keonjhar", state: "OD", baseline_output_t: 59949, baseline_gei_tco2e_per_t: 2.4602, target_2026_27_tco2e_per_t: 2.3196, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0063CG", gz_sl: 62, name: "Agrawal Sponge", district: "Raipur", state: "CG", baseline_output_t: 59242, baseline_gei_tco2e_per_t: 2.5024, target_2026_27_tco2e_per_t: 2.3569, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0064CG", gz_sl: 63, name: "Scania Steels and Power", district: "Raigarh", state: "CG", baseline_output_t: 101064, baseline_gei_tco2e_per_t: 2.0665, target_2026_27_tco2e_per_t: 1.9673, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0065OD", gz_sl: 64, name: "Kashvi International", district: "Keonjhar", state: "OD", baseline_output_t: 95910, baseline_gei_tco2e_per_t: 2.1566, target_2026_27_tco2e_per_t: 2.0486, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0066OD", gz_sl: 65, name: "Pooja Sponge", district: "Sundargarh", state: "OD", baseline_output_t: 48788, baseline_gei_tco2e_per_t: 2.1485, target_2026_27_tco2e_per_t: 2.0412, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0067JH", gz_sl: 66, name: "Narsimha Iron and Steel", district: "Hazaribagh", state: "JH", baseline_output_t: 63026, baseline_gei_tco2e_per_t: 2.3311, target_2026_27_tco2e_per_t: 2.2049, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0068JH", gz_sl: 67, name: "Santpuria Alloys", district: "Giridih", state: "JH", baseline_output_t: 60171, baseline_gei_tco2e_per_t: 2.8326, target_2026_27_tco2e_per_t: 2.6462, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0069WB", gz_sl: 68, name: "GM Iron & Steel", district: "Bankura", state: "WB", baseline_output_t: 54150, baseline_gei_tco2e_per_t: 2.8103, target_2026_27_tco2e_per_t: 2.6268, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0070OD", gz_sl: 69, name: "Pawanjay Sponge Iron", district: "Sundargarh", state: "OD", baseline_output_t: 56226, baseline_gei_tco2e_per_t: 2.3272, target_2026_27_tco2e_per_t: 2.2014, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0071OD", gz_sl: 70, name: "Shree Hari Sponge", district: "Sundargarh", state: "OD", baseline_output_t: 59650, baseline_gei_tco2e_per_t: 1.9649, target_2026_27_tco2e_per_t: 1.8752, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0072OD", gz_sl: 71, name: "L.N. Metallics", district: "Jharsuguda", state: "OD", baseline_output_t: 53294, baseline_gei_tco2e_per_t: 2.2116, target_2026_27_tco2e_per_t: 2.098, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0073WB", gz_sl: 72, name: "Amiya Steel", district: "Bankura", state: "WB", baseline_output_t: 59985, baseline_gei_tco2e_per_t: 3.1378, target_2026_27_tco2e_per_t: 2.9091, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0074JH", gz_sl: 73, name: "Smridhi Sponge", district: "Saraikela-Kharsawan", state: "JH", baseline_output_t: 45955, baseline_gei_tco2e_per_t: 2.0356, target_2026_27_tco2e_per_t: 1.9393, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0075OD", gz_sl: 74, name: "KJ Ispat", district: "Jajpur", state: "OD", baseline_output_t: 64764, baseline_gei_tco2e_per_t: 2.0347, target_2026_27_tco2e_per_t: 1.9385, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0076OD", gz_sl: 75, name: "Khederia Ispat", district: "Sundargarh", state: "OD", baseline_output_t: 36130, baseline_gei_tco2e_per_t: 2.6423, target_2026_27_tco2e_per_t: 2.4801, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0077OD", gz_sl: 76, name: "Jai Hanuman Udyog", district: "Jharsuguda", state: "OD", baseline_output_t: 45132, baseline_gei_tco2e_per_t: 2.4957, target_2026_27_tco2e_per_t: 2.351, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0078OD", gz_sl: 77, name: "Govindam Projects", district: "Sundargarh", state: "OD", baseline_output_t: 46546, baseline_gei_tco2e_per_t: 3.0274, target_2026_27_tco2e_per_t: 2.8145, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0079OD", gz_sl: 78, name: "Shiv Metalicks", district: "Sundargarh", state: "OD", baseline_output_t: 48037, baseline_gei_tco2e_per_t: 2.5262, target_2026_27_tco2e_per_t: 2.378, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0080WB", gz_sl: 79, name: "MB Sponge & Power", district: "Paschim Bardhaman", state: "WB", baseline_output_t: 61867, baseline_gei_tco2e_per_t: 2.7171, target_2026_27_tco2e_per_t: 2.5456, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0081OD", gz_sl: 80, name: "Aryan Ispat and Power", district: "Sambalpur", state: "OD", baseline_output_t: 145071, baseline_gei_tco2e_per_t: 2.5237, target_2026_27_tco2e_per_t: 2.3758, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0082CG", gz_sl: 81, name: "Satya Power & Ispat", district: "Bilaspur", state: "CG", baseline_output_t: 64500, baseline_gei_tco2e_per_t: 2.953, target_2026_27_tco2e_per_t: 2.7504, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0083JH", gz_sl: 82, name: "Shri Venkatesh Iron & Alloys", district: "Ramgarh", state: "JH", baseline_output_t: 90416, baseline_gei_tco2e_per_t: 2.115, target_2026_27_tco2e_per_t: 2.0111, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0084WB", gz_sl: 83, name: "Rajshri Iron Industries", district: "Paschim Bardhaman", state: "WB", baseline_output_t: 71980, baseline_gei_tco2e_per_t: 2.9073, target_2026_27_tco2e_per_t: 2.711, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0085OD", gz_sl: 84, name: "Panchawati Steels", district: "Keonjhar", state: "OD", baseline_output_t: 108058, baseline_gei_tco2e_per_t: 2.8937, target_2026_27_tco2e_per_t: 2.6992, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0086OD", gz_sl: 85, name: "Jay Iron & Steels", district: "Sundargarh", state: "OD", baseline_output_t: 51462, baseline_gei_tco2e_per_t: 2.5051, target_2026_27_tco2e_per_t: 2.3593, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0087OD", gz_sl: 86, name: "Prabhu Sponge", district: "Sundargarh", state: "OD", baseline_output_t: 43851, baseline_gei_tco2e_per_t: 3.0573, target_2026_27_tco2e_per_t: 2.8401, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0088OD", gz_sl: 87, name: "Thakur Prasad Sao & Sons", district: "Sundargarh", state: "OD", baseline_output_t: 26985, baseline_gei_tco2e_per_t: 2.2677, target_2026_27_tco2e_per_t: 2.1482, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0089WB", gz_sl: 88, name: "MB Ispat Corporation", district: "Bankura", state: "WB", baseline_output_t: 52364, baseline_gei_tco2e_per_t: 2.9845, target_2026_27_tco2e_per_t: 2.7775, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0090OD", gz_sl: 89, name: "Agrasen Sponge", district: "Sundargarh", state: "OD", baseline_output_t: 38571, baseline_gei_tco2e_per_t: 3.5205, target_2026_27_tco2e_per_t: 3.2326, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0091KA", gz_sl: 90, name: "Goa Minerals", district: "Dharwad", state: "KA", baseline_output_t: 53546, baseline_gei_tco2e_per_t: 2.4588, target_2026_27_tco2e_per_t: 2.3183, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0092KA", gz_sl: 91, name: "Kamini Iron & Steel", district: "Koppal", state: "KA", baseline_output_t: 83646, baseline_gei_tco2e_per_t: 2.3476, target_2026_27_tco2e_per_t: 2.2196, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0093KA", gz_sl: 92, name: "Supra Steels & Power", district: "Ballari", state: "KA", baseline_output_t: 42822, baseline_gei_tco2e_per_t: 2.3763, target_2026_27_tco2e_per_t: 2.2451, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0094JH", gz_sl: 93, name: "Anindita Steels", district: "Hazaribagh", state: "JH", baseline_output_t: 110072, baseline_gei_tco2e_per_t: 2.8148, target_2026_27_tco2e_per_t: 2.6308, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0095JH", gz_sl: 94, name: "Sidhi Vinayak Metcom", district: "Saraikela-Kharsawan", state: "JH", baseline_output_t: 41827, baseline_gei_tco2e_per_t: 2.8131, target_2026_27_tco2e_per_t: 2.6293, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0096MH", gz_sl: 95, name: "Gopani Iron & Power (I)", district: "Chandrapur", state: "MH", baseline_output_t: 104236, baseline_gei_tco2e_per_t: 2.8517, target_2026_27_tco2e_per_t: 2.6805, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0097CG", gz_sl: 96, name: "Rashmi Sponge Iron and Power", district: "Raipur", state: "CG", baseline_output_t: 88574, baseline_gei_tco2e_per_t: 2.0297, target_2026_27_tco2e_per_t: 1.943, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0098CG", gz_sl: 97, name: "API Ispat & Powertec", district: "Raipur", state: "CG", baseline_output_t: 288496, baseline_gei_tco2e_per_t: 2.6186, target_2026_27_tco2e_per_t: 2.4743, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0099GJ", gz_sl: 98, name: "Welspun Corp", district: "Kutch", state: "GJ", baseline_output_t: 189798, baseline_gei_tco2e_per_t: 2.2384, target_2026_27_tco2e_per_t: 2.1329, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0100KA", gz_sl: 99, name: "BMM Ispat", district: "Ballari", state: "KA", baseline_output_t: 699970, baseline_gei_tco2e_per_t: 2.3793, target_2026_27_tco2e_per_t: 2.2601, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0101CG", gz_sl: 100, name: "Anjani Steel", district: "Raigarh", state: "CG", baseline_output_t: 133133, baseline_gei_tco2e_per_t: 2.8621, target_2026_27_tco2e_per_t: 2.6896, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0102CG", gz_sl: 101, name: "Topworth Steel and Power", district: "Durg", state: "CG", baseline_output_t: 169668, baseline_gei_tco2e_per_t: 2.5718, target_2026_27_tco2e_per_t: 2.4325, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0103CG", gz_sl: 102, name: "Crest Steel & Power", district: "Rajnandgaon", state: "CG", baseline_output_t: 233504, baseline_gei_tco2e_per_t: 2.1335, target_2026_27_tco2e_per_t: 2.0377, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0104GA", gz_sl: 103, name: "Goa Sponge and Power", district: "South Goa", state: "GA", baseline_output_t: 139e3, baseline_gei_tco2e_per_t: 2.4302, target_2026_27_tco2e_per_t: 2.3059, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0105GJ", gz_sl: 104, name: "Gallantt Metal", district: "Kutch", state: "GJ", baseline_output_t: 378963, baseline_gei_tco2e_per_t: 2.7882, target_2026_27_tco2e_per_t: 2.6245, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0106CG", gz_sl: 105, name: "Jai Balaji Industries", district: "Durg", state: "CG", baseline_output_t: 75564, baseline_gei_tco2e_per_t: 3.1742, target_2026_27_tco2e_per_t: 2.9621, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0107TN", gz_sl: 106, name: "Sree Rengaraj Ispat Industries", district: "Erode", state: "TN", baseline_output_t: 69347, baseline_gei_tco2e_per_t: 2.175, target_2026_27_tco2e_per_t: 2.0754, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0108CG", gz_sl: 107, name: "Vaswani Industries", district: "Raipur", state: "CG", baseline_output_t: 74004, baseline_gei_tco2e_per_t: 3.706, target_2026_27_tco2e_per_t: 3.4168, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0109KA", gz_sl: 108, name: "Minera Steel and Power", district: "Ballari", state: "KA", baseline_output_t: 219163, baseline_gei_tco2e_per_t: 2.0875, target_2026_27_tco2e_per_t: 1.9958, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0110OD", gz_sl: 109, name: "Patnaik Steels and Alloys", district: "Keonjhar", state: "OD", baseline_output_t: 100145, baseline_gei_tco2e_per_t: 2.8506, target_2026_27_tco2e_per_t: 2.6795, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0111OD", gz_sl: 110, name: "Shree Ganesh Metaliks", district: "Sundargarh", state: "OD", baseline_output_t: 141678, baseline_gei_tco2e_per_t: 2.8227, target_2026_27_tco2e_per_t: 2.6549, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0112OD", gz_sl: 111, name: "Maithan Ispat", district: "Jajpur", state: "OD", baseline_output_t: 169425, baseline_gei_tco2e_per_t: 2.8927, target_2026_27_tco2e_per_t: 2.7165, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0113OD", gz_sl: 112, name: "Kamaljeet Singh Ahluwalia Steel and Power", district: "Keonjhar", state: "OD", baseline_output_t: 184159, baseline_gei_tco2e_per_t: 2.8593, target_2026_27_tco2e_per_t: 2.6872, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0114WB", gz_sl: 113, name: "Shyam Sel and Power (Mangalpur)", district: "Paschim Bardhaman", state: "WB", baseline_output_t: 1414290, baseline_gei_tco2e_per_t: 2.6056, target_2026_27_tco2e_per_t: 2.4627, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0115JH", gz_sl: 114, name: "Jharkhand Ispat", district: "Ramgarh", state: "JH", baseline_output_t: 101033, baseline_gei_tco2e_per_t: 2.3049, target_2026_27_tco2e_per_t: 2.1931, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0116WB", gz_sl: 115, name: "Haldia Steels (Unit-II)", district: "Paschim Bardhaman", state: "WB", baseline_output_t: 105480, baseline_gei_tco2e_per_t: 2.7366, target_2026_27_tco2e_per_t: 2.5789, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0117CG", gz_sl: 116, name: "Devi Iron and Power", district: "Raipur", state: "CG", baseline_output_t: 91006, baseline_gei_tco2e_per_t: 2.4121, target_2026_27_tco2e_per_t: 2.2896, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0118OD", gz_sl: 117, name: "Surendra Mining Industries", district: "Sundargarh", state: "OD", baseline_output_t: 51922, baseline_gei_tco2e_per_t: 2.4177, target_2026_27_tco2e_per_t: 2.2947, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0119OD", gz_sl: 118, name: "Jai Balaji Jyoti Steels", district: "Sundargarh", state: "OD", baseline_output_t: 72503, baseline_gei_tco2e_per_t: 3.5042, target_2026_27_tco2e_per_t: 3.2457, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0120CG", gz_sl: 119, name: "N. R. Ispat and Power", district: "Raigarh", state: "CG", baseline_output_t: 63280, baseline_gei_tco2e_per_t: 3.3926, target_2026_27_tco2e_per_t: 3.1503, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0121CG", gz_sl: 120, name: "MAA Shakambari Steel", district: "Raigarh", state: "CG", baseline_output_t: 58045, baseline_gei_tco2e_per_t: 2.154, target_2026_27_tco2e_per_t: 2.0564, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0122CG", gz_sl: 121, name: "Sunil Sponge", district: "Raipur", state: "CG", baseline_output_t: 54565, baseline_gei_tco2e_per_t: 2.7027, target_2026_27_tco2e_per_t: 2.5489, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0123CG", gz_sl: 122, name: "Raipur Power and Steel", district: "Durg", state: "CG", baseline_output_t: 116710, baseline_gei_tco2e_per_t: 4.2036, target_2026_27_tco2e_per_t: 3.8316, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0124KA", gz_sl: 123, name: "Hothur Ispat", district: "Bellary", state: "KA", baseline_output_t: 51401, baseline_gei_tco2e_per_t: 2.1235, target_2026_27_tco2e_per_t: 2.0286, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0125JH", gz_sl: 124, name: "Brahmaputra Metaliks", district: "Ramgarh", state: "JH", baseline_output_t: 112917, baseline_gei_tco2e_per_t: 2.5818, target_2026_27_tco2e_per_t: 2.4414, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0126OD", gz_sl: 125, name: "Narbheram Power & Steel", district: "Dhenkanal", state: "OD", baseline_output_t: 84586, baseline_gei_tco2e_per_t: 2.2416, target_2026_27_tco2e_per_t: 2.1358, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0127CG", gz_sl: 126, name: "Nova Iron & Steel", district: "Bilaspur", state: "CG", baseline_output_t: 205466, baseline_gei_tco2e_per_t: 1.988, target_2026_27_tco2e_per_t: 1.9048, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0128CG", gz_sl: 127, name: "Ind Synergy", district: "Raigarh", state: "CG", baseline_output_t: 260384, baseline_gei_tco2e_per_t: 3.2187, target_2026_27_tco2e_per_t: 3.0006, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0129OD", gz_sl: 128, name: "Sree Metaliks", district: "Keonjhar", state: "OD", baseline_output_t: 165372, baseline_gei_tco2e_per_t: 3.036, target_2026_27_tco2e_per_t: 2.842, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0130CG", gz_sl: 129, name: "Mangal Sponge & Steel", district: "Bilaspur", state: "CG", baseline_output_t: 115565, baseline_gei_tco2e_per_t: 2.902, target_2026_27_tco2e_per_t: 2.7247, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0131CG", gz_sl: 130, name: "Niros Ispat", district: "Durg", state: "CG", baseline_output_t: 163218, baseline_gei_tco2e_per_t: 2.2321, target_2026_27_tco2e_per_t: 2.1272, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0132CG", gz_sl: 131, name: "Gopal Sponge & Power", district: "Raipur", state: "CG", baseline_output_t: 63092, baseline_gei_tco2e_per_t: 2.3535, target_2026_27_tco2e_per_t: 2.2369, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0133AP", gz_sl: 132, name: "Apple Industries", district: "Anantapur", state: "AP", baseline_output_t: 112778, baseline_gei_tco2e_per_t: 2.5195, target_2026_27_tco2e_per_t: 2.3859, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0134WB", gz_sl: 133, name: "Satyam Smelters", district: "Paschim Bardhaman", state: "WB", baseline_output_t: 84193, baseline_gei_tco2e_per_t: 2.6323, target_2026_27_tco2e_per_t: 2.4864, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0135JH", gz_sl: 134, name: "Chintpurni Steel", district: "Hazaribagh", state: "JH", baseline_output_t: 153865, baseline_gei_tco2e_per_t: 2.406, target_2026_27_tco2e_per_t: 2.2841, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0136GJ", gz_sl: 135, name: "Unit M", district: "Kutch", state: "GJ", baseline_output_t: 165723, baseline_gei_tco2e_per_t: 1.8678, target_2026_27_tco2e_per_t: 1.7944, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0137WB", gz_sl: 136, name: "Mark Steels", district: "Purulia", state: "WB", baseline_output_t: 61395, baseline_gei_tco2e_per_t: 2.7565, target_2026_27_tco2e_per_t: 2.5965, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0138OD", gz_sl: 137, name: "Bhaskar Steel & Ferro Alloy", district: "Sundargarh", state: "OD", baseline_output_t: 104238, baseline_gei_tco2e_per_t: 2.2537, target_2026_27_tco2e_per_t: 2.1467, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0139CG", gz_sl: 138, name: "P.D. Industries", district: "Raipur", state: "CG", baseline_output_t: 44123, baseline_gei_tco2e_per_t: 2.4643, target_2026_27_tco2e_per_t: 2.3364, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0140OD", gz_sl: 139, name: "Seven Star Steels", district: "Jharsuguda", state: "OD", baseline_output_t: 37387, baseline_gei_tco2e_per_t: 3.6314, target_2026_27_tco2e_per_t: 3.3538, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0141CG", gz_sl: 140, name: "Maa Kali Alloy Udyog", district: "Raigarh", state: "CG", baseline_output_t: 48773, baseline_gei_tco2e_per_t: 4.4401, target_2026_27_tco2e_per_t: 4.0251, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0142WB", gz_sl: 141, name: "Unit S (Industries)", district: "Durgapur", state: "WB", baseline_output_t: 262305, baseline_gei_tco2e_per_t: 2.052, target_2026_27_tco2e_per_t: 1.9633, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0143GJ", gz_sl: 142, name: "Nilkanth Concast", district: "Kutch", state: "GJ", baseline_output_t: 99266, baseline_gei_tco2e_per_t: 2.4604, target_2026_27_tco2e_per_t: 2.333, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0144JH", gz_sl: 143, name: "MAA Chhinnmastika Cement & Ispat", district: "Ramgarh", state: "JH", baseline_output_t: 83672, baseline_gei_tco2e_per_t: 2.0149, target_2026_27_tco2e_per_t: 1.9294, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0145CG", gz_sl: 144, name: "S.K. Sarawagi & Co", district: "Raipur", state: "CG", baseline_output_t: 65502, baseline_gei_tco2e_per_t: 2.6382, target_2026_27_tco2e_per_t: 2.4989, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0146CG", gz_sl: 145, name: "JSW Ispat Special Products", district: "Raipur", state: "CG", baseline_output_t: 287544, baseline_gei_tco2e_per_t: 2.7371, target_2026_27_tco2e_per_t: 2.5871, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0147CG", gz_sl: 146, name: "Nalwa Steel and Power", district: "Raigarh", state: "CG", baseline_output_t: 307906, baseline_gei_tco2e_per_t: 2.8268, target_2026_27_tco2e_per_t: 2.6668, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0148CG", gz_sl: 147, name: "Singhal Enterprises", district: "Raigarh", state: "CG", baseline_output_t: 496456, baseline_gei_tco2e_per_t: 3.4233, target_2026_27_tco2e_per_t: 3.1887, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0149CG", gz_sl: 148, name: "Godawari Power & Ispat", district: "Raipur", state: "CG", baseline_output_t: 752738, baseline_gei_tco2e_per_t: 2.6305, target_2026_27_tco2e_per_t: 2.492, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0150CG", gz_sl: 149, name: "Unit B", district: "Raipur", state: "CG", baseline_output_t: 321162, baseline_gei_tco2e_per_t: 2.189, target_2026_27_tco2e_per_t: 2.0931, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0151CG", gz_sl: 150, name: "Vandana Global", district: "Raipur", state: "CG", baseline_output_t: 268181, baseline_gei_tco2e_per_t: 3.4029, target_2026_27_tco2e_per_t: 3.1711, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0152CG", gz_sl: 151, name: "MSP Steel & Power", district: "Raigarh", state: "CG", baseline_output_t: 635474, baseline_gei_tco2e_per_t: 2.5009, target_2026_27_tco2e_per_t: 2.3757, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0153OD", gz_sl: 152, name: "VISA Steel", district: "Jajpur", state: "OD", baseline_output_t: 418868, baseline_gei_tco2e_per_t: 2.7249, target_2026_27_tco2e_per_t: 2.5763, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0154OD", gz_sl: 153, name: "SMC Power Generation", district: "Jharsuguda", state: "OD", baseline_output_t: 209548, baseline_gei_tco2e_per_t: 2.9203, target_2026_27_tco2e_per_t: 2.7496, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0155CG", gz_sl: 154, name: "Mahendra Sponge & Power", district: "Raipur", state: "CG", baseline_output_t: 86160, baseline_gei_tco2e_per_t: 2.4102, target_2026_27_tco2e_per_t: 2.2939, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0156OD", gz_sl: 155, name: "Aarti Steels", district: "Cuttack", state: "OD", baseline_output_t: 302196, baseline_gei_tco2e_per_t: 2.9748, target_2026_27_tco2e_per_t: 2.7977, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0157CG", gz_sl: 156, name: "SKS Ispat and Power", district: "Raipur", state: "CG", baseline_output_t: 334879, baseline_gei_tco2e_per_t: 2.9012, target_2026_27_tco2e_per_t: 2.7327, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0158CG", gz_sl: 157, name: "HI-Tech Power and Steel", district: "Raipur", state: "CG", baseline_output_t: 130888, baseline_gei_tco2e_per_t: 2.3418, target_2026_27_tco2e_per_t: 2.232, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0159KA", gz_sl: 158, name: "Sunvik Steels", district: "Tumakuru", state: "KA", baseline_output_t: 253625, baseline_gei_tco2e_per_t: 1.7603, target_2026_27_tco2e_per_t: 1.6983, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0160OD", gz_sl: 159, name: "Shri Jagannath Steels & Power", district: "Keonjhar", state: "OD", baseline_output_t: 180757, baseline_gei_tco2e_per_t: 3.1639, target_2026_27_tco2e_per_t: 2.9635, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0161CG", gz_sl: 160, name: "Drolia Electrosteels", district: "Raipur", state: "CG", baseline_output_t: 138354, baseline_gei_tco2e_per_t: 2.0176, target_2026_27_tco2e_per_t: 1.9361, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0162WB", gz_sl: 161, name: "Shyam Sel and Power (Jamuria)", district: "Paschim Bardhaman", state: "WB", baseline_output_t: 1414290, baseline_gei_tco2e_per_t: 2.6056, target_2026_27_tco2e_per_t: 2.4697, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0163CG", gz_sl: 162, name: "Sarda Energy & Minerals", district: "Raipur", state: "CG", baseline_output_t: 490039, baseline_gei_tco2e_per_t: 2.9733, target_2026_27_tco2e_per_t: 2.7964, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0164CG", gz_sl: 163, name: "Prakash Industries", district: "Janjgir-Champa", state: "CG", baseline_output_t: 998386, baseline_gei_tco2e_per_t: 3.0956, target_2026_27_tco2e_per_t: 2.9038, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0165OD", gz_sl: 164, name: "Shyam Metalics & Energy", district: "Sambalpur", state: "OD", baseline_output_t: 1383190, baseline_gei_tco2e_per_t: 2.7124, target_2026_27_tco2e_per_t: 2.5652, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0166WB", gz_sl: 165, name: "Unit S (Manufacturing)", district: "Bankura", state: "WB", baseline_output_t: 582385, baseline_gei_tco2e_per_t: 2.2865, target_2026_27_tco2e_per_t: 2.1818, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0167CG", gz_sl: 166, name: "Real Ispat & Power", district: "Raipur", state: "CG", baseline_output_t: 291945, baseline_gei_tco2e_per_t: 3.3634, target_2026_27_tco2e_per_t: 3.137, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0168CG", gz_sl: 167, name: "Bhagwati Power & Steel", district: "Raipur", state: "CG", baseline_output_t: 83069, baseline_gei_tco2e_per_t: 2.675, target_2026_27_tco2e_per_t: 2.5317, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0169CG", gz_sl: 168, name: "Shree Nakoda Ispat", district: "Raipur", state: "CG", baseline_output_t: 191717, baseline_gei_tco2e_per_t: 2.4266, target_2026_27_tco2e_per_t: 2.3087, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0170WB", gz_sl: 169, name: "Super Smelters", district: "Paschim Bardhaman", state: "WB", baseline_output_t: 714395, baseline_gei_tco2e_per_t: 2.3643, target_2026_27_tco2e_per_t: 2.2524, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0171KA", gz_sl: 170, name: "HRG Alloys and Steels", district: "Koppal", state: "KA", baseline_output_t: 158863, baseline_gei_tco2e_per_t: 2.9206, target_2026_27_tco2e_per_t: 2.7498, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0172WB", gz_sl: 171, name: "Jai Balaji Industries", district: "Paschim Bardhaman", state: "WB", baseline_output_t: 163093, baseline_gei_tco2e_per_t: 2.606, target_2026_27_tco2e_per_t: 2.4701, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0173TN", gz_sl: 172, name: "Noble Tech Industries", district: "Kancheepuram", state: "TN", baseline_output_t: 209169, baseline_gei_tco2e_per_t: 1.7549, target_2026_27_tco2e_per_t: 1.6933, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0174WB", gz_sl: 173, name: "Gagan Ferrotech", district: "Paschim Bardhaman", state: "WB", baseline_output_t: 349720, baseline_gei_tco2e_per_t: 2.287, target_2026_27_tco2e_per_t: 2.1823, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0175MH", gz_sl: 174, name: "Topworth Urja & Metals", district: "Nagpur", state: "MH", baseline_output_t: 74882, baseline_gei_tco2e_per_t: 3.7884, target_2026_27_tco2e_per_t: 3.5011, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0176AP", gz_sl: 175, name: "Steel Exchange India", district: "Vizianagaram", state: "AP", baseline_output_t: 198318, baseline_gei_tco2e_per_t: 3.3538, target_2026_27_tco2e_per_t: 3.1286, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0177AP", gz_sl: 176, name: "Maa Mahamaya Industries", district: "Vizianagaram", state: "AP", baseline_output_t: 133463, baseline_gei_tco2e_per_t: 2.9257, target_2026_27_tco2e_per_t: 2.7543, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0178TS", gz_sl: 177, name: "Cauvery Iron & Steel (India)", district: "Medak", state: "TS", baseline_output_t: 113360, baseline_gei_tco2e_per_t: 3.7298, target_2026_27_tco2e_per_t: 3.4513, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0179CG", gz_sl: 178, name: "G.R. Sponge and Power", district: "Raipur", state: "CG", baseline_output_t: 74369, baseline_gei_tco2e_per_t: 3.3589, target_2026_27_tco2e_per_t: 3.1331, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0180WB", gz_sl: 179, name: "Electrosteel Casting", district: "Purba Medinipur", state: "WB", baseline_output_t: 107300, baseline_gei_tco2e_per_t: 2.69, target_2026_27_tco2e_per_t: 2.5452, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0181CG", gz_sl: 180, name: "Aarti Sponge and Power", district: "Raipur", state: "CG", baseline_output_t: 150161, baseline_gei_tco2e_per_t: 3.1297, target_2026_27_tco2e_per_t: 2.9337, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0182OD", gz_sl: 181, name: "Viraj Steel and Energy", district: "Sambalpur", state: "OD", baseline_output_t: 131311, baseline_gei_tco2e_per_t: 3.663, target_2026_27_tco2e_per_t: 3.3944, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0183CG", gz_sl: 182, name: "Shri Shyam Ispat (India)", district: "Raigarh", state: "CG", baseline_output_t: 133915, baseline_gei_tco2e_per_t: 3.1151, target_2026_27_tco2e_per_t: 2.9208, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0184OD", gz_sl: 183, name: "Reliable Sponge", district: "Sundargarh", state: "OD", baseline_output_t: 104603, baseline_gei_tco2e_per_t: 3.314, target_2026_27_tco2e_per_t: 3.0941, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0185CG", gz_sl: 184, name: "Nav Durga Fuel", district: "Raigarh", state: "CG", baseline_output_t: 90685, baseline_gei_tco2e_per_t: 4.1792, target_2026_27_tco2e_per_t: 3.8296, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0186AP", gz_sl: 185, name: "Maruti Ispat and Energy", district: "Kurnool", state: "AP", baseline_output_t: 136721, baseline_gei_tco2e_per_t: 2.2322, target_2026_27_tco2e_per_t: 2.1325, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0187KA", gz_sl: 186, name: "VRKP Sponge & Power", district: "Bellary", state: "KA", baseline_output_t: 144114, baseline_gei_tco2e_per_t: 2.4805, target_2026_27_tco2e_per_t: 2.3574, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0188CG", gz_sl: 187, name: "B.S. Sponge", district: "Raigarh", state: "CG", baseline_output_t: 398308, baseline_gei_tco2e_per_t: 2.4157, target_2026_27_tco2e_per_t: 2.2989, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0189CG", gz_sl: 188, name: "Sky Alloys and Power", district: "Raigarh", state: "CG", baseline_output_t: 120040, baseline_gei_tco2e_per_t: 3.8957, target_2026_27_tco2e_per_t: 3.5919, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0190CG", gz_sl: 189, name: "Rama Udyog", district: "Raipur", state: "CG", baseline_output_t: 115558, baseline_gei_tco2e_per_t: 2.295, target_2026_27_tco2e_per_t: 2.1895, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0191OD", gz_sl: 190, name: "Scan Steel", district: "Sundargarh", state: "OD", baseline_output_t: 54196, baseline_gei_tco2e_per_t: 3.6712, target_2026_27_tco2e_per_t: 3.4014, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0192CG", gz_sl: 191, name: "Unit B (Tilda)", district: "Raipur", state: "CG", baseline_output_t: 570997, baseline_gei_tco2e_per_t: 1.7098, target_2026_27_tco2e_per_t: 1.6513, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0193KA", gz_sl: 192, name: "Unit P", district: "Chitradurga", state: "KA", baseline_output_t: 183014, baseline_gei_tco2e_per_t: 1.5247, target_2026_27_tco2e_per_t: 1.4782, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0194MH", gz_sl: 193, name: "Sanvijay Alloys & Power", district: "Chandrapur", state: "MH", baseline_output_t: 136195, baseline_gei_tco2e_per_t: 2.6901, target_2026_27_tco2e_per_t: 2.5452, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0195CG", gz_sl: 194, name: "NRVS Steels", district: "Raigarh", state: "CG", baseline_output_t: 184152, baseline_gei_tco2e_per_t: 3.8281, target_2026_27_tco2e_per_t: 3.5347, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0196CG", gz_sl: 195, name: "Sambhav Sponge Power", district: "Raipur", state: "CG", baseline_output_t: 145084, baseline_gei_tco2e_per_t: 2.9324, target_2026_27_tco2e_per_t: 2.7603, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0197AP", gz_sl: 196, name: "Pushpit Steels", district: "Chittoor", state: "AP", baseline_output_t: 213815, baseline_gei_tco2e_per_t: 2.3222, target_2026_27_tco2e_per_t: 2.2143, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0198GJ", gz_sl: 197, name: "Unit R", district: "Kutch", state: "GJ", baseline_output_t: 236471, baseline_gei_tco2e_per_t: 2.7063, target_2026_27_tco2e_per_t: 2.5597, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0199WB", gz_sl: 198, name: "SPS Steels Rolling Mills", district: "Paschim Bardhaman", state: "WB", baseline_output_t: 279682, baseline_gei_tco2e_per_t: 3.3957, target_2026_27_tco2e_per_t: 3.1649, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0200GJ", gz_sl: 199, name: "SAL Steel", district: "Kutch", state: "GJ", baseline_output_t: 172075, baseline_gei_tco2e_per_t: 2.087, target_2026_27_tco2e_per_t: 1.9998, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0201WB", gz_sl: 200, name: "Ispat Damodaar", district: "Purulia", state: "WB", baseline_output_t: 85826, baseline_gei_tco2e_per_t: 2.7394, target_2026_27_tco2e_per_t: 2.5892, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0202TN", gz_sl: 201, name: "Kamachi Industries", district: "Tiruvallur", state: "TN", baseline_output_t: 163417, baseline_gei_tco2e_per_t: 2.2806, target_2026_27_tco2e_per_t: 2.1765, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0203JH", gz_sl: 202, name: "Saluja Steel and Power", district: "Giridih", state: "JH", baseline_output_t: 127288, baseline_gei_tco2e_per_t: 2.2332, target_2026_27_tco2e_per_t: 2.1334, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0204OD", gz_sl: 203, name: "Thakur Prasad Sao & Sons", district: "Jharsuguda", state: "OD", baseline_output_t: 52881, baseline_gei_tco2e_per_t: 3.2575, target_2026_27_tco2e_per_t: 3.0451, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0205OD", gz_sl: 204, name: "MSP Sponge Iron", district: "Keonjhar", state: "OD", baseline_output_t: 118106, baseline_gei_tco2e_per_t: 2.8435, target_2026_27_tco2e_per_t: 2.6817, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0206CG", gz_sl: 205, name: "Nutan Ispat and Power", district: "Raipur", state: "CG", baseline_output_t: 91904, baseline_gei_tco2e_per_t: 3.0016, target_2026_27_tco2e_per_t: 2.8212, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0207KA", gz_sl: 206, name: "A-One Steels & Alloys", district: "Ballari", state: "KA", baseline_output_t: 199924, baseline_gei_tco2e_per_t: 2.0936, target_2026_27_tco2e_per_t: 2.0059, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0208CG", gz_sl: 207, name: "Hira Power & Steel", district: "Raipur", state: "CG", baseline_output_t: 64722, baseline_gei_tco2e_per_t: 3.3723, target_2026_27_tco2e_per_t: 3.2595, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0209CG", gz_sl: 208, name: "Hira Ferro Alloys", district: "Raipur", state: "CG", baseline_output_t: 46944, baseline_gei_tco2e_per_t: 4.8283, target_2026_27_tco2e_per_t: 4.5971, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0210ML", gz_sl: 209, name: "Shyam Century Ferrous", district: "Ri-Bhoi", state: "ML", baseline_output_t: 13196, baseline_gei_tco2e_per_t: 6.2482, target_2026_27_tco2e_per_t: 5.8611, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0211OD", gz_sl: 210, name: "Indian Metals & Ferro Alloys", district: "Cuttack", state: "OD", baseline_output_t: 161879, baseline_gei_tco2e_per_t: 4.7428, target_2026_27_tco2e_per_t: 4.5198, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0212OD", gz_sl: 211, name: "Nava Bharat Ventures", district: "Dhenkanal", state: "OD", baseline_output_t: 18987, baseline_gei_tco2e_per_t: 4.4709, target_2026_27_tco2e_per_t: 4.2727, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0213OD", gz_sl: 212, name: "Balasore Alloys", district: "Balasore", state: "OD", baseline_output_t: 94629, baseline_gei_tco2e_per_t: 4.3491, target_2026_27_tco2e_per_t: 4.1616, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0214TS", gz_sl: 213, name: "Nava Bharat Ventures", district: "Paloncha", state: "TS", baseline_output_t: 90713, baseline_gei_tco2e_per_t: 8.2505, target_2026_27_tco2e_per_t: 7.5756, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0215OD", gz_sl: 214, name: "Ferro Alloy Corporation", district: "Bhadrak", state: "OD", baseline_output_t: 79572, baseline_gei_tco2e_per_t: 5.7969, target_2026_27_tco2e_per_t: 5.4637, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0216OD", gz_sl: 215, name: "Ferro Alloy Plant, Tata Steel", district: "Keonjhar", state: "OD", baseline_output_t: 37638, baseline_gei_tco2e_per_t: 5.509, target_2026_27_tco2e_per_t: 5.2081, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0217ML", gz_sl: 216, name: "Maithan Alloys", district: "Ri-Bhoi", state: "ML", baseline_output_t: 12382, baseline_gei_tco2e_per_t: 4.5025, target_2026_27_tco2e_per_t: 4.3015, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0218MH", gz_sl: 217, name: "SAIL (Chandrapur)", district: "Chandrapur", state: "MH", baseline_output_t: 91180, baseline_gei_tco2e_per_t: 3.3699, target_2026_27_tco2e_per_t: 3.2573, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0219JH", gz_sl: 218, name: "Shivam Iron & Steel", district: "Giridih", state: "JH", baseline_output_t: 65281, baseline_gei_tco2e_per_t: 4.7826, target_2026_27_tco2e_per_t: 4.5558, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0220CG", gz_sl: 219, name: "Chhattisgarh Steel & Power Plant", district: "Janjgir-Champa", state: "CG", baseline_output_t: 24298, baseline_gei_tco2e_per_t: 7.8415, target_2026_27_tco2e_per_t: 7.2318, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0221CG", gz_sl: 220, name: "MSP Sponge Iron", district: "Raigarh", state: "CG", baseline_output_t: 30611, baseline_gei_tco2e_per_t: 7.0265, target_2026_27_tco2e_per_t: 6.537, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0222CG", gz_sl: 221, name: "Alok Ferro Alloys", district: "Raipur", state: "CG", baseline_output_t: 14304, baseline_gei_tco2e_per_t: 7.5558, target_2026_27_tco2e_per_t: 6.9897, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0223MH", gz_sl: 222, name: "Sunflag Iron and Steel", district: "Bhandara", state: "MH", baseline_output_t: 432914, baseline_gei_tco2e_per_t: 3.9932, target_2026_27_tco2e_per_t: 3.7225, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0224OD", gz_sl: 223, name: "Neelachal Ispat Nigam", district: "Jajpur", state: "OD", baseline_output_t: 662837, baseline_gei_tco2e_per_t: 3.275, target_2026_27_tco2e_per_t: 3.0929, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0225CG", gz_sl: 224, name: "Jayaswal Neco Industries", district: "Raipur", state: "CG", baseline_output_t: 705587, baseline_gei_tco2e_per_t: 3.041, target_2026_27_tco2e_per_t: 2.8841, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0226JH", gz_sl: 225, name: "Tata Steel Long Products", district: "Saraikela-Kharsawan", state: "JH", baseline_output_t: 797058, baseline_gei_tco2e_per_t: 3.8871, target_2026_27_tco2e_per_t: 3.6306, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0227GJ", gz_sl: 226, name: "Electrotherm (India)", district: "Kutch", state: "GJ", baseline_output_t: 501090, baseline_gei_tco2e_per_t: 2.9867, target_2026_27_tco2e_per_t: 2.8353, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0228GA", gz_sl: 227, name: "Vedanta (Iron Ore Business)", district: "North Goa", state: "GA", baseline_output_t: 830969, baseline_gei_tco2e_per_t: 2.572, target_2026_27_tco2e_per_t: 2.4597, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0229OD", gz_sl: 228, name: "Concast Steel & Power", district: "Jharsuguda", state: "OD", baseline_output_t: 217930, baseline_gei_tco2e_per_t: 2.3546, target_2026_27_tco2e_per_t: 2.2605, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0230KA", gz_sl: 229, name: "Hospet Steels", district: "Koppal", state: "KA", baseline_output_t: 610999, baseline_gei_tco2e_per_t: 2.7648, target_2026_27_tco2e_per_t: 2.6351, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0231KA", gz_sl: 230, name: "Kirloskar Ferrous Industries", district: "Koppal", state: "KA", baseline_output_t: 94007, baseline_gei_tco2e_per_t: 2.9214, target_2026_27_tco2e_per_t: 2.7765, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0232CG", gz_sl: 231, name: "Monnet Ispat & Energy", district: "Raigarh", state: "CG", baseline_output_t: 713486, baseline_gei_tco2e_per_t: 4.5574, target_2026_27_tco2e_per_t: 4.2049, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0233KA", gz_sl: 232, name: "SLR Metaliks", district: "Vijayanagara", state: "KA", baseline_output_t: 283875, baseline_gei_tco2e_per_t: 2.5899, target_2026_27_tco2e_per_t: 2.476, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0234WB", gz_sl: 233, name: "Electrosteel Castings (Khardah)", district: "North 24 Parganas", state: "WB", baseline_output_t: 326924, baseline_gei_tco2e_per_t: 2.3861, target_2026_27_tco2e_per_t: 2.2894, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0235WB", gz_sl: 234, name: "Neo Metaliks", district: "Durgapur", state: "WB", baseline_output_t: 182362, baseline_gei_tco2e_per_t: 2.777, target_2026_27_tco2e_per_t: 2.6461, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0236WB", gz_sl: 235, name: "KIC Metaliks", district: "Durgapur", state: "WB", baseline_output_t: 212615, baseline_gei_tco2e_per_t: 2.8778, target_2026_27_tco2e_per_t: 2.7372, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0237AP", gz_sl: 236, name: "Electrosteel Castings (Srikalahasti)", district: "Tirupati", state: "AP", baseline_output_t: 500964, baseline_gei_tco2e_per_t: 2.9175, target_2026_27_tco2e_per_t: 2.7731, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0238OD", gz_sl: 237, name: "Tata Metaliks", district: "Paschim Medinipur", state: "OD", baseline_output_t: 499199, baseline_gei_tco2e_per_t: 2.6522, target_2026_27_tco2e_per_t: 2.5328, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0239OD", gz_sl: 238, name: "Jindal Stainless (Kalinganagar)", district: "Jajpur", state: "OD", baseline_output_t: 4357478, baseline_gei_tco2e_per_t: 0.8792, target_2026_27_tco2e_per_t: 0.8222, role: "melt_bought_inputs", inputs: "stainless scrap + ferro chrome + nickel", known_supplier_regs: null, evidence: "Jindal Stainless Kalinganagar: stainless melt shop; alloy inputs bought (ferro alloys are a separate CCTS sector row group at 4.3 to 8.3 t/t)" }, { registration: "INSOE0240MH", gz_sl: 239, name: "JSW Steel Coated Products (Vasind)", district: "Thane", state: "MH", baseline_output_t: 2509130, baseline_gei_tco2e_per_t: 0.1528, target_2026_27_tco2e_per_t: 0.144, role: "flat_processor", inputs: "HR coil", known_supplier_regs: "INSOE0011MH;INSOE0008KA", evidence: "JSW Steel AR 2023-24 Operations page: Vasind = GI/GL, colour coated, CRCA (downstream ops). Supplier = JSW parent mills (group link; exact split not public)" }, { registration: "INSOE0241MH", gz_sl: 240, name: "Tata Steel BSL (Khopoli/Sajgaon)", district: "Raigad", state: "MH", baseline_output_t: 1164472, baseline_gei_tco2e_per_t: 0.1415, target_2026_27_tco2e_per_t: 0.1339, role: "flat_processor", inputs: "HR coil", known_supplier_regs: "INSOE0013OD", evidence: "Tata Steel BSL Khopoli/Sajgaon: cold rolling and coating complex (gazette GEI 0.14 consistent with no iron making). Supplier = Tata Steel group (assumed)" }, { registration: "INSOE0242UP", gz_sl: 241, name: "Tata Steel BSL (Sahibabad)", district: "Ghaziabad", state: "UP", baseline_output_t: 824687, baseline_gei_tco2e_per_t: 0.1825, target_2026_27_tco2e_per_t: 0.1699, role: "flat_processor", inputs: "HR coil", known_supplier_regs: "INSOE0013OD", evidence: "Tata Steel CRM Sahibabad env. compliance report FY25 H1: 'only rolling mill and using Hot rolled coil as raw material'. Supplier = Tata Steel group (assumed Meramandali)" }, { registration: "INSOE0243MH", gz_sl: 242, name: "Uttam Value Steels", district: "Wardha", state: "MH", baseline_output_t: 3262989, baseline_gei_tco2e_per_t: 0.1484, target_2026_27_tco2e_per_t: 0.1401, role: "melt_bought_inputs", inputs: "scrap + hot metal/DRI (mix not public)", known_supplier_regs: null, evidence: "Evonith (Uttam) Value Steels Wardha: 2 EAF, GEM tracker lists scrap based, DRI/pig iron >0%; GEI 0.148 implies bought metallics carry most of the carbon" }, { registration: "INSOE0244MH", gz_sl: 243, name: "JSW Steel Coated Products (Kalmeshwar)", district: "Nagpur", state: "MH", baseline_output_t: 1754590, baseline_gei_tco2e_per_t: 0.1398, target_2026_27_tco2e_per_t: 0.1324, role: "flat_processor", inputs: "HR coil", known_supplier_regs: "INSOE0011MH;INSOE0008KA", evidence: "JSW Steel AR 2023-24: Kalmeshwar = GI/GL and colour coated (downstream ops)" }, { registration: "INSOE0245MH", gz_sl: 244, name: "Mukand (Kalwe)", district: "Thane", state: "MH", baseline_output_t: 289629, baseline_gei_tco2e_per_t: 0.5622, target_2026_27_tco2e_per_t: 0.5389, role: "melt_bought_inputs", inputs: "scrap + DRI/pig iron (mix not public)", known_supplier_regs: null, evidence: "Mukand Kalwe: EAF special steel" }, { registration: "INSOE0246MH", gz_sl: 245, name: "JSW Steel Coated Products (Tarapur)", district: "Palghar", state: "MH", baseline_output_t: 3262392, baseline_gei_tco2e_per_t: 0.1209, target_2026_27_tco2e_per_t: 0.1154, role: "flat_processor", inputs: "HR coil", known_supplier_regs: "INSOE0011MH;INSOE0008KA", evidence: "JSW Steel AR 2023-24: Tarapur = GI/GL, colour coated, tin plate (downstream ops)" }, { registration: "INSOE0247HR", gz_sl: 246, name: "Jindal Stainless (Hisar)", district: "Hisar", state: "HR", baseline_output_t: 2304098, baseline_gei_tco2e_per_t: 0.492, target_2026_27_tco2e_per_t: 0.4742, role: "melt_bought_inputs", inputs: "stainless scrap + ferro alloys", known_supplier_regs: null, evidence: "Jindal Stainless Hisar: stainless melting and rolling" }, { registration: "INSOE0248CG", gz_sl: 247, name: "Unit B (TMT Division, Urla)", district: "Raipur", state: "CG", baseline_output_t: 206001, baseline_gei_tco2e_per_t: 1.1302, target_2026_27_tco2e_per_t: 1.036, role: "rolling_processor", inputs: "billets", known_supplier_regs: "INSOE0150CG;INSOE0192CG", evidence: "Unit B TMT Division Urla: name says TMT division; group melt units are separate CCTS rows (assumed supplier)" }, { registration: "INSOE0249MH", gz_sl: 248, name: "Mahalaxmi TMT", district: "Wardha", state: "MH", baseline_output_t: 495675, baseline_gei_tco2e_per_t: 0.5825, target_2026_27_tco2e_per_t: 0.5575, role: "melt_bought_inputs", inputs: "billets or scrap/DRI (not public)", known_supplier_regs: null, evidence: "Mahalaxmi TMT Wardha: 0.5 Mtpa TMT bars (Business Standard 2013); upstream route not public" }, { registration: "INSOE0250MH", gz_sl: 249, name: "Mahindra Sanyo Special Steel", district: "Raigad", state: "MH", baseline_output_t: 302518, baseline_gei_tco2e_per_t: 0.2957, target_2026_27_tco2e_per_t: 0.2893, role: "melt_bought_inputs", inputs: "scrap + DRI/pig iron (mix not public)", known_supplier_regs: null, evidence: "Mahindra Sanyo Khopoli: EAF special steel" }, { registration: "INSOE0251TN", gz_sl: 250, name: "SAIL Salem Steel Plant", district: "Salem", state: "TN", baseline_output_t: 601150, baseline_gei_tco2e_per_t: 0.345, target_2026_27_tco2e_per_t: 0.3362, role: "flat_processor_stainless", inputs: "stainless slab / hot band", known_supplier_regs: null, evidence: "SAIL Salem: stainless cold rolling; slab source not public" }, { registration: "INSOE0252MH", gz_sl: 251, name: "Uttam Galva Steels (Khopoli)", district: "Raigad", state: "MH", baseline_output_t: 1203926, baseline_gei_tco2e_per_t: 0.1739, target_2026_27_tco2e_per_t: 0.1625, role: "flat_processor", inputs: "HR coil", known_supplier_regs: "INSOE0001GJ", evidence: "Uttam Galva Khopoli: cold rolling and galvanising, owned by AM/NS India since 2019 (supplier assumed AM/NS Hazira)" }, { registration: "INSOE0253MH", gz_sl: 252, name: "Unit K", district: "Pune", state: "MH", baseline_output_t: 338210, baseline_gei_tco2e_per_t: 0.2934, target_2026_27_tco2e_per_t: 0.2871, role: "melt_bought_inputs", inputs: "scrap + DRI/pig iron (mix not public)", known_supplier_regs: null, evidence: "Unit K Pune: EAF special steel" }, { registration: "INSOE0254TS", gz_sl: 253, name: "Bilasraika Sponge Iron India", district: "Mahabubnagar", state: "TS", baseline_output_t: 54582, baseline_gei_tco2e_per_t: 2.7384, target_2026_27_tco2e_per_t: 2.5642, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0255JH", gz_sl: 254, name: "OCL Iron & Steel", district: "Saraikela", state: "JH", baseline_output_t: 143711, baseline_gei_tco2e_per_t: 2.3932, target_2026_27_tco2e_per_t: 2.2726, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }, { registration: "INSOE0256OD", gz_sl: 255, name: "Orissa Metaliks (formerly MSP Metaliks)", district: "Jharsuguda", state: "OD", baseline_output_t: 59180, baseline_gei_tco2e_per_t: 2.628, target_2026_27_tco2e_per_t: 2.5108, role: "makes_own_iron_or_unclassified", inputs: null, known_supplier_regs: null, evidence: null }];

  // data/results.json
  var results_default = { hero: { steps: [{ label: "Gazette numbers read as stars", Mt: 23.84, units: 17, kind: "start" }, { label: "Coaters and cold rollers that buy their hot-rolled coil", Mt: -10.72, units: 6, kind: "lost", note: "All 6 lose the rating once the coil they buy is counted" }, { label: "Melt shops running on bought scrap, DRI or ferro-alloys", Mt: -11.35, units: 7, kind: "unknown", note: "Rating depends on purchase records nobody publishes" }, { label: "Stainless finisher, re-roller and a DRI unit", Mt: -1.59, units: 3, kind: "unknown", note: "Buy their feed, or make an intermediate, not finished steel" }, { label: "Makes its own iron and stays under 1.6", Mt: 0.18, units: 1, kind: "end" }] }, flat: [{ unit: "JSW Steel Coated Products (Vasind)", year: "baseline", output_Mt: 2.51, own_gei: 0.1528, naive_star: "5-star", with_group_supplier: 2.956, with_best_domestic: 2.536, with_certified_lot_1_97: 2.221, max_input_for_3star: 1.95, max_input_for_5star: 1.378 }, { unit: "JSW Steel Coated Products (Vasind)", year: "target", output_Mt: 2.51, own_gei: 0.144, naive_star: "5-star", with_group_supplier: 2.801, with_best_domestic: 2.422, with_certified_lot_1_97: 2.213, max_input_for_3star: 1.958, max_input_for_5star: 1.387 }, { unit: "Tata Steel BSL (Khopoli/Sajgaon)", year: "baseline", output_Mt: 1.16, own_gei: 0.1415, naive_star: "5-star", with_group_supplier: 3.123, with_best_domestic: 2.525, with_certified_lot_1_97: 2.21, max_input_for_3star: 1.96, max_input_for_5star: 1.389 }, { unit: "Tata Steel BSL (Khopoli/Sajgaon)", year: "target", output_Mt: 1.16, own_gei: 0.1339, naive_star: "5-star", with_group_supplier: 2.95, with_best_domestic: 2.412, with_certified_lot_1_97: 2.202, max_input_for_3star: 1.968, max_input_for_5star: 1.396 }, { unit: "Tata Steel BSL (Sahibabad)", year: "baseline", output_Mt: 0.82, own_gei: 0.1825, naive_star: "5-star", with_group_supplier: 3.164, with_best_domestic: 2.566, with_certified_lot_1_97: 2.251, max_input_for_3star: 1.921, max_input_for_5star: 1.35 }, { unit: "Tata Steel BSL (Sahibabad)", year: "target", output_Mt: 0.82, own_gei: 0.1699, naive_star: "5-star", with_group_supplier: 2.986, with_best_domestic: 2.448, with_certified_lot_1_97: 2.238, max_input_for_3star: 1.933, max_input_for_5star: 1.362 }, { unit: "JSW Steel Coated Products (Kalmeshwar)", year: "baseline", output_Mt: 1.75, own_gei: 0.1398, naive_star: "5-star", with_group_supplier: 2.943, with_best_domestic: 2.523, with_certified_lot_1_97: 2.208, max_input_for_3star: 1.962, max_input_for_5star: 1.391 }, { unit: "JSW Steel Coated Products (Kalmeshwar)", year: "target", output_Mt: 1.75, own_gei: 0.1324, naive_star: "5-star", with_group_supplier: 2.79, with_best_domestic: 2.41, with_certified_lot_1_97: 2.201, max_input_for_3star: 1.969, max_input_for_5star: 1.398 }, { unit: "JSW Steel Coated Products (Tarapur)", year: "baseline", output_Mt: 3.26, own_gei: 0.1209, naive_star: "5-star", with_group_supplier: 2.924, with_best_domestic: 2.505, with_certified_lot_1_97: 2.189, max_input_for_3star: 1.98, max_input_for_5star: 1.409 }, { unit: "JSW Steel Coated Products (Tarapur)", year: "target", output_Mt: 3.26, own_gei: 0.1154, naive_star: "5-star", with_group_supplier: 2.773, with_best_domestic: 2.393, with_certified_lot_1_97: 2.184, max_input_for_3star: 1.985, max_input_for_5star: 1.414 }, { unit: "Uttam Galva Steels (Khopoli)", year: "baseline", output_Mt: 1.2, own_gei: 0.1739, naive_star: "5-star", with_group_supplier: 2.558, with_best_domestic: 2.558, with_certified_lot_1_97: 2.242, max_input_for_3star: 1.93, max_input_for_5star: 1.358 }, { unit: "Uttam Galva Steels (Khopoli)", year: "target", output_Mt: 1.2, own_gei: 0.1625, naive_star: "5-star", with_group_supplier: 2.44, with_best_domestic: 2.44, with_certified_lot_1_97: 2.231, max_input_for_3star: 1.94, max_input_for_5star: 1.369 }], shadow: [{ name: "JSW Steel (Vijayanagar)", district: "Ballari", output_Mt: 11.74, gei: 2.6178, "rest_if_10pct_at_1.97": 2.69, "rest_if_25pct_at_1.97": 2.834, "rest_if_50pct_at_1.97": 3.266, "rest_if_10pct_at_1.6": 2.731, "rest_if_25pct_at_1.6": 2.957, "rest_if_50pct_at_1.6": 3.636, "rest_if_10pct_at_1.2": 2.775, "rest_if_25pct_at_1.2": 3.09, "rest_if_50pct_at_1.2": 4.036 }, { name: "Tata Steel", district: "Jamshedpur", output_Mt: 10.7, gei: 2.363, "rest_if_10pct_at_1.97": 2.407, "rest_if_25pct_at_1.97": 2.494, "rest_if_50pct_at_1.97": 2.756, "rest_if_10pct_at_1.6": 2.448, "rest_if_25pct_at_1.6": 2.617, "rest_if_50pct_at_1.6": 3.126, "rest_if_10pct_at_1.2": 2.492, "rest_if_25pct_at_1.2": 2.751, "rest_if_50pct_at_1.2": 3.526 }, { name: "JSW Steel (Geetapuram)", district: "Raigad", output_Mt: 8.9, gei: 2.7222, "rest_if_10pct_at_1.97": 2.806, "rest_if_25pct_at_1.97": 2.973, "rest_if_50pct_at_1.97": 3.474, "rest_if_10pct_at_1.6": 2.847, "rest_if_25pct_at_1.6": 3.096, "rest_if_50pct_at_1.6": 3.844, "rest_if_10pct_at_1.2": 2.891, "rest_if_25pct_at_1.2": 3.23, "rest_if_50pct_at_1.2": 4.244 }, { name: "ArcelorMittal Nippon Steel India", district: "Hazira, Surat", output_Mt: 7.68, gei: 2.2701, "rest_if_10pct_at_1.97": 2.303, "rest_if_25pct_at_1.97": 2.37, "rest_if_50pct_at_1.97": 2.57, "rest_if_10pct_at_1.6": 2.345, "rest_if_25pct_at_1.6": 2.493, "rest_if_50pct_at_1.6": 2.94, "rest_if_10pct_at_1.2": 2.389, "rest_if_25pct_at_1.2": 2.627, "rest_if_50pct_at_1.2": 3.34 }, { name: "Bhilai Steel Plant", district: "Durg", output_Mt: 5.68, gei: 3.1487, "rest_if_10pct_at_1.97": 3.28, "rest_if_25pct_at_1.97": 3.542, "rest_if_50pct_at_1.97": 4.327, "rest_if_10pct_at_1.6": 3.321, "rest_if_25pct_at_1.6": 3.665, "rest_if_50pct_at_1.6": 4.697, "rest_if_10pct_at_1.2": 3.365, "rest_if_25pct_at_1.2": 3.798, "rest_if_50pct_at_1.2": 5.097 }, { name: "Tata Steel (Meramandali)", district: "Dhenkanal", output_Mt: 5.16, gei: 2.8399, "rest_if_10pct_at_1.97": 2.937, "rest_if_25pct_at_1.97": 3.13, "rest_if_50pct_at_1.97": 3.71, "rest_if_10pct_at_1.6": 2.978, "rest_if_25pct_at_1.6": 3.253, "rest_if_50pct_at_1.6": 4.08, "rest_if_10pct_at_1.2": 3.022, "rest_if_25pct_at_1.2": 3.387, "rest_if_50pct_at_1.2": 4.48 }, { name: "Rashtriya Ispat Nigam", district: "Visakhapatnam", output_Mt: 4.41, gei: 2.9781, "rest_if_10pct_at_1.97": 3.09, "rest_if_25pct_at_1.97": 3.314, "rest_if_50pct_at_1.97": 3.986, "rest_if_10pct_at_1.6": 3.131, "rest_if_25pct_at_1.6": 3.437, "rest_if_50pct_at_1.6": 4.356, "rest_if_10pct_at_1.2": 3.176, "rest_if_25pct_at_1.2": 3.571, "rest_if_50pct_at_1.2": 4.756 }, { name: "Jindal Steel & Power", district: "Angul", output_Mt: 4.39, gei: 3.1376, "rest_if_10pct_at_1.97": 3.267, "rest_if_25pct_at_1.97": 3.527, "rest_if_50pct_at_1.97": 4.305, "rest_if_10pct_at_1.6": 3.308, "rest_if_25pct_at_1.6": 3.65, "rest_if_50pct_at_1.6": 4.675, "rest_if_10pct_at_1.2": 3.353, "rest_if_25pct_at_1.2": 3.783, "rest_if_50pct_at_1.2": 5.075 }, { name: "SAIL Bokaro Steel Plant", district: "Bokaro", output_Mt: 4.31, gei: 3.2056, "rest_if_10pct_at_1.97": 3.343, "rest_if_25pct_at_1.97": 3.617, "rest_if_50pct_at_1.97": 4.441, "rest_if_10pct_at_1.6": 3.384, "rest_if_25pct_at_1.6": 3.741, "rest_if_50pct_at_1.6": 4.811, "rest_if_10pct_at_1.2": 3.428, "rest_if_25pct_at_1.2": 3.874, "rest_if_50pct_at_1.2": 5.211 }, { name: "Rourkela Steel Plant", district: "Sundargarh", output_Mt: 4.16, gei: 2.9509, "rest_if_10pct_at_1.97": 3.06, "rest_if_25pct_at_1.97": 3.278, "rest_if_50pct_at_1.97": 3.932, "rest_if_10pct_at_1.6": 3.101, "rest_if_25pct_at_1.6": 3.401, "rest_if_50pct_at_1.6": 4.302, "rest_if_10pct_at_1.2": 3.145, "rest_if_25pct_at_1.2": 3.535, "rest_if_50pct_at_1.2": 4.702 }, { name: "Tata Steel (Kalinganagar)", district: "Jajpur", output_Mt: 3.46, gei: 2.4891, "rest_if_10pct_at_1.97": 2.547, "rest_if_25pct_at_1.97": 2.662, "rest_if_50pct_at_1.97": 3.008, "rest_if_10pct_at_1.6": 2.588, "rest_if_25pct_at_1.6": 2.785, "rest_if_50pct_at_1.6": 3.378, "rest_if_10pct_at_1.2": 2.632, "rest_if_25pct_at_1.2": 2.919, "rest_if_50pct_at_1.2": 3.778 }, { name: "Jindal Steel and Power", district: "Raigarh", output_Mt: 3.25, gei: 3.2231, "rest_if_10pct_at_1.97": 3.362, "rest_if_25pct_at_1.97": 3.641, "rest_if_50pct_at_1.97": 4.476, "rest_if_10pct_at_1.6": 3.403, "rest_if_25pct_at_1.6": 3.764, "rest_if_50pct_at_1.6": 4.846, "rest_if_10pct_at_1.2": 3.448, "rest_if_25pct_at_1.2": 3.897, "rest_if_50pct_at_1.2": 5.246 }, { name: "JSW Sambalpur Steel", district: "Sambalpur", output_Mt: 3.18, gei: 3.6421, "rest_if_10pct_at_1.97": 3.828, "rest_if_25pct_at_1.97": 4.199, "rest_if_50pct_at_1.97": 5.314, "rest_if_10pct_at_1.6": 3.869, "rest_if_25pct_at_1.6": 4.323, "rest_if_50pct_at_1.6": 5.684, "rest_if_10pct_at_1.2": 3.913, "rest_if_25pct_at_1.2": 4.456, "rest_if_50pct_at_1.2": 6.084 }, { name: "SAIL-IISCO Steel Plant", district: "Paschim Bardhaman", output_Mt: 2.53, gei: 3.2, "rest_if_10pct_at_1.97": 3.337, "rest_if_25pct_at_1.97": 3.61, "rest_if_50pct_at_1.97": 4.43, "rest_if_10pct_at_1.6": 3.378, "rest_if_25pct_at_1.6": 3.733, "rest_if_50pct_at_1.6": 4.8, "rest_if_10pct_at_1.2": 3.422, "rest_if_25pct_at_1.2": 3.867, "rest_if_50pct_at_1.2": 5.2 }, { name: "Durgapur Steel Plant", district: "Paschim Bardhaman", output_Mt: 2.3, gei: 3.1452, "rest_if_10pct_at_1.97": 3.276, "rest_if_25pct_at_1.97": 3.537, "rest_if_50pct_at_1.97": 4.32, "rest_if_10pct_at_1.6": 3.317, "rest_if_25pct_at_1.6": 3.66, "rest_if_50pct_at_1.6": 4.69, "rest_if_10pct_at_1.2": 3.361, "rest_if_25pct_at_1.2": 3.794, "rest_if_50pct_at_1.2": 5.09 }], bench: { chain: [{ depth: 1, lots: 4, verify_ms: 0.794, ok: true }, { depth: 5, lots: 12, verify_ms: 0.5, ok: true }, { depth: 10, lots: 22, verify_ms: 0.878, ok: true }, { depth: 25, lots: 52, verify_ms: 1.944, ok: true }, { depth: 50, lots: 102, verify_ms: 4.073, ok: true }, { depth: 100, lots: 202, verify_ms: 7.272, ok: true }], wide: [{ lots: 1e3, invoices: 500, build_s: 0.04, index_ms: 0.6, verify_one_invoice_ms: 0.167, full_audit_s: 0.15, audit_issues: 0 }, { lots: 1e4, invoices: 5e3, build_s: 0.43, index_ms: 4.1, verify_one_invoice_ms: 0.235, full_audit_s: 1.5, audit_issues: 0 }, { lots: 1e5, invoices: 5e4, build_s: 4.62, index_ms: 62.5, verify_one_invoice_ms: 0.77, full_audit_s: 16.31, audit_issues: 0 }], sha256_us_per_300B: { ours: 13.46, node_crypto: 2.64 }, invoice_bytes: { with_carbon_fields: 867, without: 518, added: 349, longest_attr_val: 64 } }, rerate: { "baseline_FY23_24|yield 1.0|group": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 8, Mt: 1.68 }, "3-star": { units: 30, Mt: 3.83 }, "not eligible": { units: 206, Mt: 130.08 }, undecided: { units: 10, Mt: 12.94 } }, "baseline_FY23_24|yield 1.0|best_domestic": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 8, Mt: 1.68 }, "3-star": { units: 30, Mt: 3.83 }, "not eligible": { units: 206, Mt: 130.08 }, undecided: { units: 10, Mt: 12.94 } }, "baseline_FY23_24|yield 1.0|lot_197": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 8, Mt: 1.68 }, "3-star": { units: 36, Mt: 14.55 }, "not eligible": { units: 200, Mt: 119.36 }, undecided: { units: 10, Mt: 12.94 } }, "baseline_FY23_24|yield 1.0|lot_160": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 14, Mt: 12.4 }, "3-star": { units: 30, Mt: 3.83 }, "not eligible": { units: 200, Mt: 119.36 }, undecided: { units: 10, Mt: 12.94 } }, "baseline_FY23_24|naive (CCTS GEI as star)": { "5-star": { units: 17, Mt: 23.84 }, "4-star": { units: 8, Mt: 1.68 }, "3-star": { units: 30, Mt: 3.83 }, "not eligible": { units: 200, Mt: 119.36 }, undecided: { units: 0, Mt: 0 } }, "baseline_FY23_24|best domestic mill": "ArcelorMittal Nippon Steel India at 2.270", "baseline_FY23_24|yield 1.05|group": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 8, Mt: 1.68 }, "3-star": { units: 30, Mt: 3.83 }, "not eligible": { units: 206, Mt: 130.08 }, undecided: { units: 10, Mt: 12.94 } }, "baseline_FY23_24|yield 1.05|best_domestic": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 8, Mt: 1.68 }, "3-star": { units: 30, Mt: 3.83 }, "not eligible": { units: 206, Mt: 130.08 }, undecided: { units: 10, Mt: 12.94 } }, "baseline_FY23_24|yield 1.05|lot_197": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 8, Mt: 1.68 }, "3-star": { units: 31, Mt: 7.09 }, "not eligible": { units: 205, Mt: 126.82 }, undecided: { units: 10, Mt: 12.94 } }, "baseline_FY23_24|yield 1.05|lot_160": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 14, Mt: 12.4 }, "3-star": { units: 30, Mt: 3.83 }, "not eligible": { units: 200, Mt: 119.36 }, undecided: { units: 10, Mt: 12.94 } }, "baseline_FY23_24|yield 1.08|group": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 8, Mt: 1.68 }, "3-star": { units: 30, Mt: 3.83 }, "not eligible": { units: 206, Mt: 130.08 }, undecided: { units: 10, Mt: 12.94 } }, "baseline_FY23_24|yield 1.08|best_domestic": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 8, Mt: 1.68 }, "3-star": { units: 30, Mt: 3.83 }, "not eligible": { units: 206, Mt: 130.08 }, undecided: { units: 10, Mt: 12.94 } }, "baseline_FY23_24|yield 1.08|lot_197": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 8, Mt: 1.68 }, "3-star": { units: 30, Mt: 3.83 }, "not eligible": { units: 206, Mt: 130.08 }, undecided: { units: 10, Mt: 12.94 } }, "baseline_FY23_24|yield 1.08|lot_160": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 14, Mt: 12.4 }, "3-star": { units: 30, Mt: 3.83 }, "not eligible": { units: 200, Mt: 119.36 }, undecided: { units: 10, Mt: 12.94 } }, "target_FY26_27|yield 1.0|group": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 19, Mt: 3.41 }, "3-star": { units: 39, Mt: 12.72 }, "not eligible": { units: 186, Mt: 119.45 }, undecided: { units: 10, Mt: 12.94 } }, "target_FY26_27|yield 1.0|best_domestic": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 19, Mt: 3.41 }, "3-star": { units: 39, Mt: 12.72 }, "not eligible": { units: 186, Mt: 119.45 }, undecided: { units: 10, Mt: 12.94 } }, "target_FY26_27|yield 1.0|lot_197": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 19, Mt: 3.41 }, "3-star": { units: 45, Mt: 23.44 }, "not eligible": { units: 180, Mt: 108.73 }, undecided: { units: 10, Mt: 12.94 } }, "target_FY26_27|yield 1.0|lot_160": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 25, Mt: 14.13 }, "3-star": { units: 39, Mt: 12.72 }, "not eligible": { units: 180, Mt: 108.73 }, undecided: { units: 10, Mt: 12.94 } }, "target_FY26_27|naive (CCTS GEI as star)": { "5-star": { units: 17, Mt: 23.84 }, "4-star": { units: 19, Mt: 3.41 }, "3-star": { units: 39, Mt: 12.72 }, "not eligible": { units: 180, Mt: 108.73 }, undecided: { units: 0, Mt: 0 } }, "target_FY26_27|best domestic mill": "ArcelorMittal Nippon Steel India at 2.170", "target_FY26_27|yield 1.05|group": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 19, Mt: 3.41 }, "3-star": { units: 39, Mt: 12.72 }, "not eligible": { units: 186, Mt: 119.45 }, undecided: { units: 10, Mt: 12.94 } }, "target_FY26_27|yield 1.05|best_domestic": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 19, Mt: 3.41 }, "3-star": { units: 39, Mt: 12.72 }, "not eligible": { units: 186, Mt: 119.45 }, undecided: { units: 10, Mt: 12.94 } }, "target_FY26_27|yield 1.05|lot_197": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 19, Mt: 3.41 }, "3-star": { units: 40, Mt: 15.99 }, "not eligible": { units: 185, Mt: 116.19 }, undecided: { units: 10, Mt: 12.94 } }, "target_FY26_27|yield 1.05|lot_160": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 25, Mt: 14.13 }, "3-star": { units: 39, Mt: 12.72 }, "not eligible": { units: 180, Mt: 108.73 }, undecided: { units: 10, Mt: 12.94 } }, "target_FY26_27|yield 1.08|group": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 19, Mt: 3.41 }, "3-star": { units: 39, Mt: 12.72 }, "not eligible": { units: 186, Mt: 119.45 }, undecided: { units: 10, Mt: 12.94 } }, "target_FY26_27|yield 1.08|best_domestic": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 19, Mt: 3.41 }, "3-star": { units: 39, Mt: 12.72 }, "not eligible": { units: 186, Mt: 119.45 }, undecided: { units: 10, Mt: 12.94 } }, "target_FY26_27|yield 1.08|lot_197": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 19, Mt: 3.41 }, "3-star": { units: 39, Mt: 12.72 }, "not eligible": { units: 186, Mt: 119.45 }, undecided: { units: 10, Mt: 12.94 } }, "target_FY26_27|yield 1.08|lot_160": { "5-star": { units: 1, Mt: 0.18 }, "4-star": { units: 25, Mt: 14.13 }, "3-star": { units: 39, Mt: 12.72 }, "not eligible": { units: 180, Mt: 108.73 }, undecided: { units: 10, Mt: 12.94 } }, naive_5star_target_composition: [{ role: "flat_processor", size: 6, sum: 10.72 }, { role: "flat_processor_stainless", size: 1, sum: 0.6 }, { role: "intermediate_dri", size: 1, sum: 0.78 }, { role: "makes_own_iron_or_unclassified", size: 1, sum: 0.18 }, { role: "melt_bought_inputs", size: 7, sum: 11.35 }, { role: "rolling_processor", size: 1, sum: 0.21 }], min_gei_units_that_make_own_iron: { baseline: 1.5247, target: 1.4782 }, total_output_Mt: 148.71, flat_processor_output_Mt: 10.72 }, fuzz: { honest: { runs: 300, lots: 43294, invoices: 23428, falseAudit: 0, falseInvoice: 0 }, attacks: { claim: { label: "Processor writes its own gate-to-gate GEI on the invoice", runs: 300, audit: 300, buyer: 300, buyerChecks: 345, buyerHits: 300, rightCode: 300 }, double: { label: "Same green lot sold to two buyers", runs: 300, audit: 300, buyer: 300, buyerChecks: 1013, buyerHits: 1013, rightCode: 300 }, cherry: { label: "Mill sells the rest at plant average after issuing green lots", runs: 265, audit: 265, buyer: 265, buyerChecks: 265, buyerHits: 265, rightCode: 265 }, edit: { label: "Upstream lot made greener after the fact", runs: 300, audit: 300, buyer: 300, buyerChecks: 809, buyerHits: 809, rightCode: 300 }, rewrite: { label: "Upstream lot made greener and the chain re-hashed", runs: 300, audit: 300, buyer: 300, buyerChecks: 809, buyerHits: 809, rightCode: 300 }, resign: { label: "Chain re-hashed and the signed invoice edited to match", runs: 300, audit: 300, buyer: 300, buyerChecks: 809, buyerHits: 809, rightCode: 300 }, own: { label: "Processor leaves its own emissions out", runs: 300, audit: 300, buyer: 300, buyerChecks: 480, buyerHits: 300, rightCode: 300 }, root: { label: "Re-roller claims to make its own green steel", runs: 300, audit: 300, buyer: 300, buyerChecks: 300, buyerHits: 300, rightCode: 300 }, phantom: { label: "Lot cites a certified input that does not exist", runs: 300, audit: 300, buyer: 300, buyerChecks: 300, buyerHits: 300, rightCode: 300 }, offledger: { label: "Green lots balanced by steel that never enters the record", runs: 265, audit: 265, buyer: 0, buyerChecks: 265, buyerHits: 0, rightCode: 265 } } }, cbam: [{ unit: "JSW Steel Coated Products (Vasind)", year: 2026, own_direct: 0.138, supplier_gei: 2.6178, E_whole_default: 4.708, E_precursor_default: 5.081, E_invoice_carried: 2.611, save_vs_whole_default_eur_t: 157.9, save_vs_precursor_default_eur_t: 186 }, { unit: "JSW Steel Coated Products (Vasind)", year: 2027, own_direct: 0.138, supplier_gei: 2.6178, E_whole_default: 5.136, E_precursor_default: 5.53, E_invoice_carried: 2.611, save_vs_whole_default_eur_t: 190.2, save_vs_precursor_default_eur_t: 219.9 }, { unit: "JSW Steel Coated Products (Vasind)", year: 2028, own_direct: 0.138, supplier_gei: 2.6178, E_whole_default: 5.564, E_precursor_default: 5.98, E_invoice_carried: 2.611, save_vs_whole_default_eur_t: 222.4, save_vs_precursor_default_eur_t: 253.7 }, { unit: "JSW Steel Coated Products (Vasind)", year: 2030, own_direct: 0.138, supplier_gei: 2.6178, E_whole_default: 5.564, E_precursor_default: 5.98, E_invoice_carried: 2.611, save_vs_whole_default_eur_t: 222.4, save_vs_precursor_default_eur_t: 253.7 }, { unit: "JSW Steel Coated Products (Kalmeshwar)", year: 2026, own_direct: 0.126, supplier_gei: 2.6178, E_whole_default: 4.708, E_precursor_default: 5.069, E_invoice_carried: 2.6, save_vs_whole_default_eur_t: 158.8, save_vs_precursor_default_eur_t: 186 }, { unit: "JSW Steel Coated Products (Kalmeshwar)", year: 2027, own_direct: 0.126, supplier_gei: 2.6178, E_whole_default: 5.136, E_precursor_default: 5.519, E_invoice_carried: 2.6, save_vs_whole_default_eur_t: 191, save_vs_precursor_default_eur_t: 219.9 }, { unit: "JSW Steel Coated Products (Kalmeshwar)", year: 2028, own_direct: 0.126, supplier_gei: 2.6178, E_whole_default: 5.564, E_precursor_default: 5.968, E_invoice_carried: 2.6, save_vs_whole_default_eur_t: 223.3, save_vs_precursor_default_eur_t: 253.7 }, { unit: "JSW Steel Coated Products (Kalmeshwar)", year: 2030, own_direct: 0.126, supplier_gei: 2.6178, E_whole_default: 5.564, E_precursor_default: 5.968, E_invoice_carried: 2.6, save_vs_whole_default_eur_t: 223.3, save_vs_precursor_default_eur_t: 253.7 }, { unit: "JSW Steel Coated Products (Tarapur)", year: 2026, own_direct: 0.109, supplier_gei: 2.6178, E_whole_default: 4.708, E_precursor_default: 5.052, E_invoice_carried: 2.583, save_vs_whole_default_eur_t: 160.1, save_vs_precursor_default_eur_t: 186 }, { unit: "JSW Steel Coated Products (Tarapur)", year: 2027, own_direct: 0.109, supplier_gei: 2.6178, E_whole_default: 5.136, E_precursor_default: 5.502, E_invoice_carried: 2.583, save_vs_whole_default_eur_t: 192.3, save_vs_precursor_default_eur_t: 219.9 }, { unit: "JSW Steel Coated Products (Tarapur)", year: 2028, own_direct: 0.109, supplier_gei: 2.6178, E_whole_default: 5.564, E_precursor_default: 5.951, E_invoice_carried: 2.583, save_vs_whole_default_eur_t: 224.6, save_vs_precursor_default_eur_t: 253.7 }, { unit: "JSW Steel Coated Products (Tarapur)", year: 2030, own_direct: 0.109, supplier_gei: 2.6178, E_whole_default: 5.564, E_precursor_default: 5.951, E_invoice_carried: 2.583, save_vs_whole_default_eur_t: 224.6, save_vs_precursor_default_eur_t: 253.7 }, { unit: "Tata Steel BSL (Sahibabad)", year: 2026, own_direct: 0.164, supplier_gei: 2.8399, E_whole_default: 4.708, E_precursor_default: 5.108, E_invoice_carried: 2.848, save_vs_whole_default_eur_t: 140.1, save_vs_precursor_default_eur_t: 170.2 }, { unit: "Tata Steel BSL (Sahibabad)", year: 2027, own_direct: 0.164, supplier_gei: 2.8399, E_whole_default: 5.136, E_precursor_default: 5.557, E_invoice_carried: 2.848, save_vs_whole_default_eur_t: 172.3, save_vs_precursor_default_eur_t: 204 }, { unit: "Tata Steel BSL (Sahibabad)", year: 2028, own_direct: 0.164, supplier_gei: 2.8399, E_whole_default: 5.564, E_precursor_default: 6.006, E_invoice_carried: 2.848, save_vs_whole_default_eur_t: 204.6, save_vs_precursor_default_eur_t: 237.9 }, { unit: "Tata Steel BSL (Sahibabad)", year: 2030, own_direct: 0.164, supplier_gei: 2.8399, E_whole_default: 5.564, E_precursor_default: 6.006, E_invoice_carried: 2.848, save_vs_whole_default_eur_t: 204.6, save_vs_precursor_default_eur_t: 237.9 }, { unit: "Tata Steel BSL (Khopoli/Sajgaon)", year: 2026, own_direct: 0.127, supplier_gei: 2.8399, E_whole_default: 4.708, E_precursor_default: 5.071, E_invoice_carried: 2.811, save_vs_whole_default_eur_t: 142.9, save_vs_precursor_default_eur_t: 170.2 }, { unit: "Tata Steel BSL (Khopoli/Sajgaon)", year: 2027, own_direct: 0.127, supplier_gei: 2.8399, E_whole_default: 5.136, E_precursor_default: 5.52, E_invoice_carried: 2.811, save_vs_whole_default_eur_t: 175.1, save_vs_precursor_default_eur_t: 204 }, { unit: "Tata Steel BSL (Khopoli/Sajgaon)", year: 2028, own_direct: 0.127, supplier_gei: 2.8399, E_whole_default: 5.564, E_precursor_default: 5.97, E_invoice_carried: 2.811, save_vs_whole_default_eur_t: 207.4, save_vs_precursor_default_eur_t: 237.9 }, { unit: "Tata Steel BSL (Khopoli/Sajgaon)", year: 2030, own_direct: 0.127, supplier_gei: 2.8399, E_whole_default: 5.564, E_precursor_default: 5.97, E_invoice_carried: 2.811, save_vs_whole_default_eur_t: 207.4, save_vs_precursor_default_eur_t: 237.9 }, { unit: "Uttam Galva Steels (Khopoli)", year: 2026, own_direct: 0.157, supplier_gei: 2.2701, E_whole_default: 4.708, E_precursor_default: 5.1, E_invoice_carried: 2.302, save_vs_whole_default_eur_t: 181.2, save_vs_precursor_default_eur_t: 210.8 }, { unit: "Uttam Galva Steels (Khopoli)", year: 2027, own_direct: 0.157, supplier_gei: 2.2701, E_whole_default: 5.136, E_precursor_default: 5.549, E_invoice_carried: 2.302, save_vs_whole_default_eur_t: 213.5, save_vs_precursor_default_eur_t: 244.6 }, { unit: "Uttam Galva Steels (Khopoli)", year: 2028, own_direct: 0.157, supplier_gei: 2.2701, E_whole_default: 5.564, E_precursor_default: 5.999, E_invoice_carried: 2.302, save_vs_whole_default_eur_t: 245.7, save_vs_precursor_default_eur_t: 278.5 }, { unit: "Uttam Galva Steels (Khopoli)", year: 2030, own_direct: 0.157, supplier_gei: 2.2701, E_whole_default: 5.564, E_precursor_default: 5.999, E_invoice_carried: 2.302, save_vs_whole_default_eur_t: 245.7, save_vs_precursor_default_eur_t: 278.5 }], certs: { runs: 200, orders: 8e3, invoices: 15319, falseAlarms: 0, oversell: 200, underclaim: 200, resold: 200, msPerOrder: 0.174 } };

  // core/einv_schema.js
  var STATE = {
    "01": ["Jammu and Kashmir", 180001],
    "02": ["Himachal Pradesh", 171001],
    "03": ["Punjab", 141001],
    "04": ["Chandigarh", 160017],
    "05": ["Uttarakhand", 248001],
    "06": ["Haryana", 122001],
    "07": ["Delhi", 110001],
    "08": ["Rajasthan", 302001],
    "09": ["Uttar Pradesh", 226001],
    "10": ["Bihar", 800001],
    "18": ["Assam", 781001],
    "19": ["West Bengal", 700001],
    "20": ["Jharkhand", 834001],
    "21": ["Odisha", 751001],
    "22": ["Chhattisgarh", 492001],
    "23": ["Madhya Pradesh", 462001],
    "24": ["Gujarat", 380001],
    "26": ["Dadra and Nagar Haveli and Daman and Diu", 396230],
    "27": ["Maharashtra", 400001],
    "29": ["Karnataka", 560001],
    "30": ["Goa", 403001],
    "32": ["Kerala", 695001],
    "33": ["Tamil Nadu", 600001],
    "34": ["Puducherry", 605001],
    "36": ["Telangana", 500001],
    "37": ["Andhra Pradesh", 520001],
    "38": ["Ladakh", 194101]
  };
  function addrFor(stcd) {
    const s = STATE[String(stcd).padStart(2, "0")];
    return s ? { Addr1: "Address withheld (demo)", Loc: s[0].slice(0, 50), Pin: s[1] } : { Addr1: "Address withheld (demo)", Loc: "Not a state (demo)", Pin: 999999 };
  }

  // core/sha256.js
  var K = new Uint32Array([
    1116352408,
    1899447441,
    3049323471,
    3921009573,
    961987163,
    1508970993,
    2453635748,
    2870763221,
    3624381080,
    310598401,
    607225278,
    1426881987,
    1925078388,
    2162078206,
    2614888103,
    3248222580,
    3835390401,
    4022224774,
    264347078,
    604807628,
    770255983,
    1249150122,
    1555081692,
    1996064986,
    2554220882,
    2821834349,
    2952996808,
    3210313671,
    3336571891,
    3584528711,
    113926993,
    338241895,
    666307205,
    773529912,
    1294757372,
    1396182291,
    1695183700,
    1986661051,
    2177026350,
    2456956037,
    2730485921,
    2820302411,
    3259730800,
    3345764771,
    3516065817,
    3600352804,
    4094571909,
    275423344,
    430227734,
    506948616,
    659060556,
    883997877,
    958139571,
    1322822218,
    1537002063,
    1747873779,
    1955562222,
    2024104815,
    2227730452,
    2361852424,
    2428436474,
    2756734187,
    3204031479,
    3329325298
  ]);
  var rotr = (x, n) => x >>> n | x << 32 - n;
  function sha256(str) {
    const bytes = new TextEncoder().encode(str);
    const bitLen = bytes.length * 8;
    const padLen = bytes.length + 9 + 63 >> 6 << 6;
    const m = new Uint8Array(padLen);
    m.set(bytes);
    m[bytes.length] = 128;
    const dv = new DataView(m.buffer);
    dv.setUint32(padLen - 8, Math.floor(bitLen / 2 ** 32));
    dv.setUint32(padLen - 4, bitLen >>> 0);
    const H = new Uint32Array([1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225]);
    const W = new Uint32Array(64);
    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ W[i - 15] >>> 3;
        const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ W[i - 2] >>> 10;
        W[i] = W[i - 16] + s0 + W[i - 7] + s1 >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = e & f ^ ~e & g;
        const t1 = h + S1 + ch + K[i] + W[i] >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const mj = a & b ^ a & c ^ b & c;
        const t2 = S0 + mj >>> 0;
        h = g;
        g = f;
        f = e;
        e = d + t1 >>> 0;
        d = c;
        c = b;
        b = a;
        a = t1 + t2 >>> 0;
      }
      H[0] += a;
      H[1] += b;
      H[2] += c;
      H[3] += d;
      H[4] += e;
      H[5] += f;
      H[6] += g;
      H[7] += h;
    }
    return Array.from(H, (x) => x.toString(16).padStart(8, "0")).join("");
  }

  // core/ledger.js
  var THRESH = { five: 1.6, four: 2, three: 2.2 };
  var FINISHED = /* @__PURE__ */ new Set([
    "HR coil",
    "CR coil",
    "GI coil",
    "Colour coated",
    "TMT bar",
    "Wire rod",
    "Plate",
    "Stainless CR",
    "Stainless HR",
    "Sections",
    "Tin plate"
  ]);
  function starOf(I) {
    if (I < THRESH.five) return 5;
    if (I < THRESH.four) return 4;
    if (I < THRESH.three) return 3;
    return 0;
  }
  var starText = (s) => s ? `${s}-star` : "not eligible";
  function poolCarbon(p) {
    return p.gei * p.annualOutput + (p.creditsSold || 0);
  }
  var UNDECIDED = "undecided: imported input without a verified value";
  var r6 = (x) => Math.round(x * 1e6) / 1e6;
  var canon = (o) => JSON.stringify(o, Object.keys(o).sort());
  var TOL = 1e-6;
  var ATTR = {
    I: "EMB-CO2E-T-PER-T",
    STAR: "GST-TAXONOMY-STAR",
    BASIS: "EMB-BASIS",
    HASH: "EMB-LOT-HASH",
    BOUND: "EMB-BOUNDARY",
    PROV: "GSC-PROVISIONAL"
  };
  var Ledger = class {
    // processorFloor (off by default, a policy choice): a lower number put on part of a processing
    // batch may not go below the processor's own step plus the cleanest input lot actually used.
    // scrapI: embodied carbon given to bought scrap (0 by default; the Taxonomy does not say).
    constructor({ processorFloor = false, scrapI = 0 } = {}) {
      this.processorFloor = processorFloor;
      this.scrapI = scrapI;
      this.plants = /* @__PURE__ */ new Map();
      this.lots = /* @__PURE__ */ new Map();
      this.events = /* @__PURE__ */ new Map();
      this.invoices = /* @__PURE__ */ new Map();
      this.pools = /* @__PURE__ */ new Map();
      this.settlements = /* @__PURE__ */ new Map();
      this.seq = 0;
      this.invSeq = 0;
      this.evN = 0;
    }
    id(p) {
      return `${p}${(++this.seq).toString(36).toUpperCase().padStart(5, "0")}`;
    }
    addPlant(p) {
      this.plants.set(p.reg, { ...p });
      return p.reg;
    }
    _lot(fields) {
      const lot = { spent: 0, children: [], ...fields };
      lot.hash = sha256(canon({
        id: lot.id,
        producer: lot.producer,
        product: lot.product,
        t: lot.t,
        I: lot.I,
        basis: lot.basis,
        event: lot.event,
        parents: lot.parents.map((p) => [p.hash, p.t])
      }));
      this.lots.set(lot.id, lot);
      return lot;
    }
    // Integrated mill that makes its own iron: lots drawn from a yearly pool whose
    // total carbon must equal verified GEI x annual output. A lot may be allocated a
    // lower intensity (product-wise certification); the rest of the pool then carries more.
    poolOf(reg) {
      if (!this.pools.has(reg)) {
        const p = this.plants.get(reg);
        this.pools.set(reg, { reg, total: poolCarbon(p), tonnes: p.annualOutput, usedT: 0, usedC: 0 });
      }
      return this.pools.get(reg);
    }
    shadow(reg) {
      const q = this.poolOf(reg);
      return (q.total - q.usedC) / (q.tonnes - q.usedT);
    }
    makeFromPool(reg, product, t, claim = null) {
      if (!this.plants.get(reg).pool) throw new Error("this unit does not make its own iron");
      if (this.plants.get(reg).cert && claim != null) throw new Error("a certificate fixes one intensity for all its tonnes");
      const q = this.poolOf(reg);
      if (q.usedT + t > q.tonnes + TOL) throw new Error("pool exhausted: more tonnes than the verified annual output");
      const I = claim == null ? this.shadow(reg) : claim;
      const after = (q.total - q.usedC - I * t) / Math.max(q.tonnes - q.usedT - t, 1e-9);
      if (claim != null && q.tonnes - q.usedT - t > TOL && after < 0)
        throw new Error("allocation would leave negative carbon for the rest of the year");
      const par = this.plants.get(reg).within, q2 = par ? this.poolOf(par) : null;
      if (q2 && q2.usedT + t > q2.tonnes + TOL) throw new Error("pool exhausted: the batch would exceed the annual certificate it sits inside");
      const ev = { n: ++this.evN, id: this.id("EV"), kind: "pool", reg, ownC: I * t, inputs: [], outputs: [] };
      q.usedT += t;
      q.usedC += I * t;
      if (q2) {
        q2.usedT += t;
        q2.usedC += I * t;
      }
      const lot = this._lot({
        id: this.id("L"),
        producer: reg,
        owner: reg,
        product,
        t,
        I,
        basis: claim == null ? "pool-shadow" : "allocated",
        event: ev.id,
        parents: []
      });
      ev.outputs.push({ lot: lot.id, t, I: lot.I });
      this.events.set(ev.id, ev);
      return lot;
    }
    // Imported input. There is no Indian e-invoice upstream, so the lot enters on the importer's
    // bill of entry; the registry holds each bill's quantity from customs (as it holds the gazette).
    // Lots drawn on one bill may not exceed it. A value backed by a verifier's reference is
    // 'import-verified:<ref>'; otherwise 'import-declared', and everything made from it is
    // undecided for a star (as with melt shops on bought scrap) while its carbon still adds up.
    addBillOfEntry({ no, importer, t, hsn = "", origin = "" }) {
      this.boes ??= /* @__PURE__ */ new Map();
      if (this.boes.has(no)) throw new Error(`bill of entry ${no} is already on record`);
      this.boes.set(no, { no, importer, t, hsn, origin });
    }
    importLot(reg, product, t, { boe, I, ref = null }) {
      const B = this.boes?.get(boe);
      if (!B) throw new Error(`bill of entry ${boe} is not on record`);
      if (B.importer !== reg) throw new Error(`bill of entry ${boe} belongs to ${B.importer}, not ${reg}`);
      const used = [...this.events.values()].filter((e) => e.kind === "import" && e.boe === boe).reduce((a, e) => a + e.outputs[0].t, 0);
      if (used + t > B.t + TOL) throw new Error(`bill of entry ${boe} covers ${B.t} t; ${used} t already drawn`);
      if (!(I >= 0)) throw new Error("an imported lot needs a non-negative intensity");
      const ev = { n: ++this.evN, id: this.id("EV"), kind: "import", reg, boe, ownC: 0, inputs: [], outputs: [] };
      const lot = this._lot({
        id: this.id("L"),
        producer: reg,
        owner: reg,
        product,
        t,
        I,
        basis: ref ? `import-verified:${ref}`.slice(0, 100) : "import-declared",
        event: ev.id,
        parents: []
      });
      ev.outputs.push({ lot: lot.id, t, I });
      this.events.set(ev.id, ev);
      return lot;
    }
    // Bought scrap. From 1 Jan 2027 a recipient above the e-invoice threshold must get an IRN for its
    // reverse-charge self-invoice on scrap bought from unregistered dealers (Notification 04/2026-CT);
    // scrap from registered dealers already comes on their e-invoice. The registry holds each document's
    // tonnes; scrap lots drawn on one may not exceed it, and only its recipient may draw on it.
    addScrapDoc({ no, recipient, t, hsn = "72044900", via = "RCM self-invoice" }) {
      this.sdocs ??= /* @__PURE__ */ new Map();
      if (this.sdocs.has(no)) throw new Error(`scrap document ${no} is already on record`);
      this.sdocs.set(no, { no, recipient, t, hsn, via });
    }
    scrapLot(reg, t, { doc }) {
      const D = this.sdocs?.get(doc);
      if (!D) throw new Error(`scrap document ${doc} is not on record`);
      if (D.recipient !== reg) throw new Error(`scrap document ${doc} belongs to ${D.recipient}, not ${reg}`);
      const used = [...this.events.values()].filter((e) => e.kind === "scrap" && e.doc === doc).reduce((a, e) => a + e.outputs[0].t, 0);
      if (used + t > D.t + TOL) throw new Error(`scrap document ${doc} covers ${D.t} t; ${used} t already drawn`);
      const ev = { n: ++this.evN, id: this.id("EV"), kind: "scrap", reg, doc, ownC: 0, inputs: [], outputs: [] };
      const lot = this._lot({
        id: this.id("L"),
        producer: reg,
        owner: reg,
        product: "Scrap",
        t,
        I: this.scrapI,
        basis: `scrap:${doc}`.slice(0, 100),
        event: ev.id,
        parents: []
      });
      ev.outputs.push({ lot: lot.id, t, I: this.scrapI });
      this.events.set(ev.id, ev);
      return lot;
    }
    // True if the lot, or anything it was made from, is an import without a verified value.
    declared(lotId, memo = /* @__PURE__ */ new Map()) {
      if (memo.has(lotId)) return memo.get(lotId);
      const L = this.lots.get(lotId);
      const r = !!L && (L.basis === "import-declared" || L.parents.some((x) => this.declared(x.id, memo)));
      memo.set(lotId, r);
      return r;
    }
    starTextOf(lotId) {
      const L = this.lots.get(lotId);
      return this.declared(lotId) ? UNDECIDED : starText(starOf(L.I));
    }
    // A unit that processes bought lots (rolling, coating, melting): own gate-to-gate
    // emissions (verified GEI x output) plus everything embodied in the inputs.
    process(reg, inputs, outputs) {
      const p = this.plants.get(reg);
      const tin = inputs.reduce((s, x) => s + x.t, 0), tout = outputs.reduce((s, x) => s + x.t, 0);
      if (tout > tin + TOL && inputs.length) throw new Error("mass: more output than input");
      let embC = 0;
      const parents = [];
      for (const { lot: lid, t } of inputs) {
        const L = this.lots.get(lid);
        if (!L) throw new Error(`unknown lot ${lid}`);
        if (L.owner !== reg) throw new Error(`lot ${lid} is not owned by ${reg}`);
        if (L.spent + t > L.t + TOL) throw new Error(`lot ${lid} over-consumed`);
        L.spent += t;
        embC += t * L.I;
        parents.push({ id: L.id, hash: L.hash, t });
      }
      const ownC = p.gei * tout, total = ownC + embC;
      const fixed = outputs.filter((o) => o.claim != null);
      if (this.processorFloor && fixed.length && inputs.length) {
        const floor = p.gei + Math.min(...inputs.map((x) => this.lots.get(x.lot).I));
        if (fixed.some((o) => o.claim < floor - TOL)) throw new Error(`allocation below the physical floor ${floor.toFixed(3)}`);
      }
      const fixedC = fixed.reduce((s, o) => s + o.claim * o.t, 0), freeT = tout - fixed.reduce((s, o) => s + o.t, 0);
      if (freeT <= TOL && Math.abs(fixedC - total) > TOL * total) throw new Error("allocation does not add up to the batch carbon");
      const freeI = freeT > TOL ? (total - fixedC) / freeT : 0;
      if (freeI < 0) throw new Error("allocation leaves negative carbon for the rest of the batch");
      const ev = { n: ++this.evN, id: this.id("EV"), kind: "process", reg, ownC, inputs: parents.map((x) => ({ lot: x.id, t: x.t })), outputs: [] };
      const made = outputs.map((o) => {
        const share = tout ? o.t / tout : 0;
        const lot = this._lot({
          id: this.id("L"),
          producer: reg,
          owner: reg,
          product: o.product,
          t: o.t,
          I: o.claim ?? freeI,
          basis: o.claim != null ? "allocated" : "batch-average",
          event: ev.id,
          parents: parents.map((x) => ({ ...x, t: x.t * share }))
        });
        for (const x of parents) this.lots.get(x.id).children.push(lot.id);
        ev.outputs.push({ lot: lot.id, t: o.t, I: lot.I });
        return lot;
      });
      this.events.set(ev.id, ev);
      return made;
    }
    // Sell part of a lot: the child lot keeps the parent's intensity; an e-invoice
    // (NIC schema v1.1 shape) carries it in ItemList[].BchDtls and AttribDtls.
    invoice(lotId, buyer, t, { price = 0, hsn = "72085100", report = null, date = "2026-12-16" } = {}) {
      const L = this.lots.get(lotId);
      const seller = this.plants.get(L.owner), B = this.plants.get(buyer);
      if (L.spent + t > L.t + TOL) throw new Error(`lot ${lotId} oversold`);
      L.spent += t;
      const ev = { n: ++this.evN, id: this.id("EV"), kind: "sale", reg: seller.reg, date, ownC: 0, inputs: [{ lot: L.id, t }], outputs: [] };
      const child = this._lot({
        id: this.id("L"),
        producer: L.producer,
        owner: buyer,
        product: L.product,
        t,
        I: L.I,
        basis: L.basis,
        event: ev.id,
        parents: [{ id: L.id, hash: L.hash, t }]
      });
      L.children.push(child.id);
      ev.outputs.push({ lot: child.id, t, I: child.I });
      this.events.set(ev.id, ev);
      const rep = { I: child.I, star: starOf(child.I), ...report || {} };
      const und = report?.starText ?? (this.declared(child.id) ? UNDECIDED : null);
      const no = `SL/${(++this.invSeq).toString().padStart(5, "0")}`;
      const gst = r6(price * t * 0.18), tax = String(seller.stcd) !== String(B.stcd) ? { IgstAmt: gst } : { CgstAmt: r6(gst / 2), SgstAmt: r6(gst / 2) };
      const inv = {
        Version: "1.1",
        TranDtls: { TaxSch: "GST", SupTyp: "B2B", RegRev: "N" },
        DocDtls: { Typ: "INV", No: no, Dt: date.split("-").reverse().join("/") },
        SellerDtls: { Gstin: seller.gstin, LglNm: seller.name, ...addrFor(seller.stcd), Stcd: seller.stcd },
        BuyerDtls: { Gstin: B.gstin, LglNm: B.name, ...addrFor(B.stcd), Stcd: B.stcd, Pos: B.stcd },
        ItemList: [{
          SlNo: "1",
          IsServc: "N",
          PrdDesc: L.product,
          HsnCd: hsn,
          Qty: r6(t),
          Unit: "MTS",
          UnitPrice: price,
          TotAmt: r6(price * t),
          AssAmt: r6(price * t),
          GstRt: 18,
          ...tax,
          TotItemVal: r6(price * t * 1.18),
          BchDtls: { Nm: child.id },
          AttribDtls: [
            { Nm: ATTR.I, Val: rep.I.toFixed(6) },
            { Nm: ATTR.STAR, Val: und ?? starText(rep.star) },
            { Nm: ATTR.BASIS, Val: child.basis },
            { Nm: ATTR.BOUND, Val: "MoS Green Steel Taxonomy 2024: scope 1+2+embodied inputs" },
            { Nm: ATTR.HASH, Val: child.hash },
            ...seller.cert ? [{ Nm: "GSC-CERT-ID", Val: seller.of || seller.reg }] : [],
            ...seller.provisional ? [{ Nm: ATTR.PROV, Val: seller.provisional }] : []
          ]
        }],
        ValDtls: { AssVal: r6(price * t), ...tax.IgstAmt !== void 0 ? { IgstVal: tax.IgstAmt } : { CgstVal: tax.CgstAmt, SgstVal: tax.SgstAmt }, TotInvVal: r6(price * t * 1.18) }
      };
      inv.Irn = sha256(`${seller.gstin}2026-27INV${no}`);
      this.invoices.set(inv.Irn, { inv, lot: child.id, sig: sha256(canon2(inv)) });
      return { inv, lot: child };
    }
    // ------------------------------------------------- provisional certificates
    // MoS corrigendum, 6 Apr 2026, para 12(ii)-(v): a certificate may be extended
    // provisionally until June of the next FY for a unit that applied again. If the
    // unit "fails to qualify or qualifies only for a lower category", the extension
    // "will cease to exist retrospectively". Signed invoices cannot be edited, so the
    // ruling is appended as a settlement and every lot that descends from the
    // extended pool is re-read by replay: kept as invoiced if the new rating is the
    // same or better, uncertified (I = null) if it is lower or missing.
    // newStar: the star the register prints for the new rating, if known; it decides
    // over the star computed from newI (the register is the official rating).
    settle(reg, newI, { newStar = null, note = "" } = {}) {
      const p = this.plants.get(reg);
      if (!p || !p.provisional) throw new Error(`${reg} is not a provisionally extended certificate`);
      if (this.settlements.has(reg)) throw new Error(`${reg} is already settled`);
      const oldStar = p.starPrinted ?? starOf(p.gei), nowStar = newI === null ? 0 : newStar ?? starOf(newI);
      const lapsed = nowStar < oldStar;
      this.settlements.set(reg, { newI, newStar: nowStar, lapsed, note, n: ++this.evN });
      return lapsed;
    }
    // Effective intensity after settlements. A lot built on a lapsed lot is
    // uncertified too (null); otherwise the carbon carried is unchanged.
    effective(lotId, memo = /* @__PURE__ */ new Map()) {
      if (memo.has(lotId)) return memo.get(lotId);
      const L = this.lots.get(lotId), ev = L && this.events.get(L.event);
      if (!ev) return { I: null, prov: false, settled: false, roots: [] };
      let r;
      if (ev.kind === "pool") {
        const p = this.plants.get(L.producer), s = this.settlements.get(L.producer);
        r = { I: s && s.lapsed ? null : L.I, prov: !!p.provisional && !s, settled: !!s, roots: p.provisional ? [L.producer] : [] };
      } else {
        const par = L.parents.map((x) => ({ x, e: this.effective(x.id, memo), P: this.lots.get(x.id) }));
        const lost = par.some((z) => z.e.I === null);
        const dC = par.reduce((a, z) => a + (z.e.I === null ? 0 : z.x.t * (z.e.I - z.P.I)), 0);
        r = {
          I: lost ? null : L.I + dC / L.t,
          prov: par.some((z) => z.e.prov),
          settled: par.some((z) => z.e.settled),
          roots: [...new Set(par.flatMap((z) => z.e.roots))]
        };
      }
      memo.set(lotId, r);
      return r;
    }
    // ---------------------------------------------------------------- checks
    // An auditor or buyer trusts nothing stored as a running total. Everything is
    // rebuilt from the append-only record: lots, events, the public gazette GEIs,
    // and the IRP-signed invoices (whose lot hash freezes the chain at every sale).
    rehash(L) {
      return sha256(canon({
        id: L.id,
        producer: L.producer,
        product: L.product,
        t: L.t,
        I: L.I,
        basis: L.basis,
        event: L.event,
        parents: L.parents.map((p) => [p.hash, p.t])
      }));
    }
    index() {
      const cons = /* @__PURE__ */ new Map(), poolEv = /* @__PURE__ */ new Map(), invOfLot = /* @__PURE__ */ new Map(), boeUse = /* @__PURE__ */ new Map(), scrapUse = /* @__PURE__ */ new Map();
      const evs = [...this.events.values()].sort((a, b) => a.n - b.n);
      for (const ev of evs) {
        for (const x of ev.inputs) cons.set(x.lot, (cons.get(x.lot) || 0) + x.t);
        if (ev.kind === "import") boeUse.set(ev.boe, (boeUse.get(ev.boe) || 0) + ev.outputs.reduce((a, o) => a + o.t, 0));
        if (ev.kind === "scrap") scrapUse.set(ev.doc, (scrapUse.get(ev.doc) || 0) + ev.outputs.reduce((a, o) => a + o.t, 0));
        if (ev.kind === "pool") for (const r of [ev.reg, this.plants.get(ev.reg)?.within].filter(Boolean)) {
          if (!poolEv.has(r)) poolEv.set(r, []);
          poolEv.get(r).push(ev);
        }
      }
      for (const [irn, r] of this.invoices) invOfLot.set(r.lot, irn);
      return { cons, poolEv, invOfLot, boeUse, scrapUse };
    }
    // Replay one mill's pool: every unallocated lot must carry the shadow intensity
    // at the moment it was made, and handed-out carbon can never exceed GEI x output.
    replayPool(reg, X, issues) {
      const p = this.plants.get(reg);
      if (!p || !p.pool) {
        issues.push({ code: "ROOT", msg: `${p ? p.name : reg} does not make its own iron, so it cannot issue steel from a pool` });
        return;
      }
      const total = poolCarbon(p);
      let uT = 0, uC = 0;
      for (const ev of X.poolEv.get(reg) || []) {
        const o = ev.outputs[0], L = this.lots.get(o.lot);
        const shadow2 = (total - uC) / Math.max(p.annualOutput - uT, 1e-9);
        if (ev.reg !== reg) {
          uT += L.t;
          uC += L.t * L.I;
          if (uT > p.annualOutput + 1e-6) issues.push({ code: "POOL", lot: L.id, msg: `${p.name}: batch and annual certificates together sold more than the ${Math.round(p.annualOutput).toLocaleString("en-IN")} t certified` });
          continue;
        }
        if (p.cert && L.basis === "allocated" && Math.abs(L.I - p.gei) > 1e-6 * p.gei)
          issues.push({ code: "POOL", lot: L.id, msg: `${p.name} is certified at ${p.gei.toFixed(3)} t/t for every tonne, but lot ${L.id} claims ${L.I.toFixed(3)}` });
        if (p.cert && L.basis === "pool-shadow" && Math.abs(L.I - shadow2) > 1e-6 * shadow2)
          issues.push({ code: "POOL", lot: L.id, msg: Math.abs(shadow2 - p.gei) > 1e-6 * p.gei ? `${p.name} is certified at ${p.gei.toFixed(3)} t/t on average, but after its batch certificates the rest of its steel must carry ${shadow2.toFixed(3)}; lot ${L.id} carries ${L.I.toFixed(3)}` : `${p.name} is certified at ${p.gei.toFixed(3)} t/t, but lot ${L.id} carries ${L.I.toFixed(3)}` });
        if (!p.cert && L.basis === "pool-shadow" && Math.abs(L.I - shadow2) > 1e-6 * shadow2)
          issues.push({ code: "POOL", lot: L.id, msg: `${p.name} sold lot ${L.id} at ${L.I.toFixed(3)} t/t, but after its earlier green lots${p.creditsSold ? " and the CCTS credits it sold" : ""} the rest of its steel must carry ${shadow2.toFixed(3)}` });
        uT += L.t;
        uC += L.t * L.I;
        if (uT > p.annualOutput + 1e-6) issues.push({ code: "POOL", lot: L.id, msg: p.cert ? `${p.name} has sold ${Math.round(uT).toLocaleString("en-IN")} t as certified, more than the ${Math.round(p.annualOutput).toLocaleString("en-IN")} t on its certificate` : `${p.name} issued more tonnes than its verified annual output` });
        if (!p.cert && uC > total + 1e-6 * total) issues.push({ code: "POOL", lot: L.id, msg: `${p.name} handed out more carbon than its verified total` });
        if (L.I < 0) issues.push({ code: "POOL", lot: L.id, msg: `${p.name} allocated a negative intensity` });
      }
    }
    checkEvent(ev, issues) {
      const p = this.plants.get(ev.reg);
      const inC = ev.inputs.reduce((s, x) => s + x.t * (this.lots.get(x.lot)?.I ?? 0), 0);
      const outT = ev.outputs.reduce((s, x) => s + this.lots.get(x.lot).t, 0), inT = ev.inputs.reduce((s, x) => s + x.t, 0);
      const outC = ev.outputs.reduce((s, x) => {
        const L = this.lots.get(x.lot);
        return s + L.t * L.I;
      }, 0);
      const own = ev.kind === "process" ? p.gei * outT : 0;
      if (ev.kind !== "pool" && outT > inT + 1e-6)
        issues.push({ code: "MASS", lot: ev.outputs[0]?.lot, msg: `${p.name}: ${outT.toFixed(1)} t came out of ${inT.toFixed(1)} t in` });
      if (ev.kind !== "pool" && Math.abs(inC + own - outC) > 1e-6 * Math.max(1, outC))
        issues.push({ code: "CARBON", lot: ev.outputs[0]?.lot, msg: `${p.name}: outputs carry ${outC.toFixed(1)} t CO2e but inputs plus its own gazette emissions are ${(inC + own).toFixed(1)} t` });
    }
    // Trace a lot to its roots.
    verify(lotId, X = this.index()) {
      const issues = [], seen = /* @__PURE__ */ new Set(), path = [], mills = /* @__PURE__ */ new Set();
      const walk = (id, depth) => {
        if (seen.has(id)) return;
        seen.add(id);
        const L2 = this.lots.get(id);
        if (!L2) {
          issues.push({ code: "UNKNOWN", lot: id, msg: `lot ${id} is not in the record` });
          return;
        }
        path.push({ id, depth, producer: L2.producer, owner: L2.owner, product: L2.product, I: L2.I, t: L2.t, basis: L2.basis });
        if (this.rehash(L2) !== L2.hash) issues.push({ code: "HASH", lot: id, msg: `lot ${id} was edited after it was recorded` });
        const irn = X.invOfLot.get(id);
        if (irn) {
          const r = this.invoices.get(irn), a = r.inv.ItemList[0].AttribDtls.find((z) => z.Nm === ATTR.HASH);
          if (sha256(canon2(r.inv)) !== r.sig) issues.push({ code: "SIG", lot: id, msg: `invoice ${r.inv.DocDtls.No} no longer matches its signature` });
          else if (!a || a.Val !== L2.hash) issues.push({ code: "HASH", lot: id, msg: `lot ${id} differs from the version frozen in signed invoice ${r.inv.DocDtls.No}` });
        }
        if ((X.cons.get(id) || 0) > L2.t + 1e-6) issues.push({ code: "MASS", lot: id, msg: `lot ${id} (${L2.t.toFixed(1)} t) was sold or used ${X.cons.get(id).toFixed(1)} t` });
        for (const par of L2.parents) {
          const P = this.lots.get(par.id);
          if (P && P.hash !== par.hash) issues.push({ code: "HASH", lot: id, msg: `parent of ${id} no longer matches the hash it was built on` });
        }
        const ev = this.events.get(L2.event);
        if (!ev) issues.push({ code: "UNKNOWN", lot: id, msg: `lot ${id} points to an event that is not in the record` });
        else if (ev.kind === "sale") {
          const sp = this.plants.get(ev.reg);
          if (sp && sp.cert && sp.validTo && ev.date && (sp.validFrom && ev.date < sp.validFrom || ev.date > sp.validTo))
            issues.push({ code: "DATE", lot: id, msg: `${sp.name} invoiced this on ${ev.date.split("-").reverse().join("/")}, but its ${sp.provisional ? "extension" : "certificate"} is in force only from ${sp.validFrom.split("-").reverse().join("/")} to ${sp.validTo.split("-").reverse().join("/")}` });
        } else if (ev.kind === "pool") mills.add(L2.producer);
        else if (ev.kind === "import") {
          const B = this.boes?.get(ev.boe);
          if (!B) issues.push({ code: "BOE", lot: id, msg: `lot ${id} claims bill of entry ${ev.boe}, which customs has no record of` });
          else {
            if (B.importer !== ev.reg) issues.push({ code: "BOE", lot: id, msg: `bill of entry ${ev.boe} was filed by ${B.importer}, not ${ev.reg}` });
            if ((X.boeUse.get(ev.boe) || 0) > B.t + 1e-6) issues.push({ code: "BOE", lot: id, msg: `more than the ${B.t} t on bill of entry ${ev.boe} has been drawn as imported lots` });
          }
          if (ev.inputs.length || L2.parents.length) issues.push({ code: "BOE", lot: id, msg: `imported lot ${id} claims parents` });
        } else if (ev.kind === "scrap") {
          const D = this.sdocs?.get(ev.doc);
          if (!D) issues.push({ code: "SCRAP", lot: id, msg: `lot ${id} claims scrap document ${ev.doc}, which the invoice portal has no record of` });
          else {
            if (D.recipient !== ev.reg) issues.push({ code: "SCRAP", lot: id, msg: `scrap document ${ev.doc} was issued to ${D.recipient}, not ${ev.reg}` });
            if ((X.scrapUse.get(ev.doc) || 0) > D.t + 1e-6) issues.push({ code: "SCRAP", lot: id, msg: `more than the ${D.t} t on scrap document ${ev.doc} has been drawn as scrap lots` });
          }
          if (Math.abs(L2.I - this.scrapI) > 1e-9) issues.push({ code: "SCRAP", lot: id, msg: `scrap lot ${id} carries ${L2.I} t/t; scrap carries ${this.scrapI}` });
          if (ev.inputs.length || L2.parents.length) issues.push({ code: "SCRAP", lot: id, msg: `scrap lot ${id} claims parents` });
        } else this.checkEvent(ev, issues);
        for (const par of L2.parents) walk(par.id, depth + 1);
      };
      walk(lotId, 0);
      for (const reg of mills) {
        if (!X.poolIssues) X.poolIssues = /* @__PURE__ */ new Map();
        if (!X.poolIssues.has(reg)) {
          const a = [];
          this.replayPool(reg, X, a);
          X.poolIssues.set(reg, a);
        }
        issues.push(...X.poolIssues.get(reg));
      }
      const L = this.lots.get(lotId);
      const und = !!L && this.declared(lotId);
      return { ok: issues.length === 0, I: L?.I, star: L && FINISHED.has(L.product) && !und ? starOf(L.I) : null, undecided: und, path, issues: dedupe(issues) };
    }
    // What a buyer can do with only the invoice JSON in hand.
    verifyInvoice(inv, X = this.index()) {
      const it = inv.ItemList[0], attr = Object.fromEntries((it.AttribDtls || []).map((a) => [a.Nm, a.Val]));
      const rec = this.invoices.get(inv.Irn);
      if (!rec) return { ok: false, issues: [{ code: "IRN", msg: "IRN not found in the record" }] };
      const issues = [];
      if (sha256(canon2(inv)) !== rec.sig) issues.push({ code: "SIG", msg: "this invoice differs from the one the IRP signed" });
      if (this.cancelled && this.cancelled.has(inv.Irn)) issues.push({ code: "CNL", msg: "the IRP shows this IRN as cancelled" });
      const v = this.verify(rec.lot, X);
      issues.push(...v.issues);
      const L = this.lots.get(rec.lot), claimed = parseFloat(attr[ATTR.I]);
      if (Math.abs(claimed - L.I) > 5e-6) issues.push({ code: "CLAIM", msg: `invoice says ${claimed} t/t, the chain gives ${L.I.toFixed(6)} t/t` });
      if (Math.abs(parseFloat(it.Qty) - L.t) > 1e-6 * Math.max(1, L.t)) issues.push({ code: "QTY", msg: `invoice says ${it.Qty} t, the record holds ${r6(L.t)} t for lot ${L.id}` });
      const want = this.starTextOf(rec.lot);
      if (attr[ATTR.STAR] !== want) issues.push({ code: "STAR", msg: `invoice says ${attr[ATTR.STAR]}, the chain gives ${want}` });
      const e = this.effective(rec.lot);
      return {
        ok: issues.length === 0,
        claimed,
        I: L.I,
        star: starOf(L.I),
        path: v.path,
        issues: dedupe(issues),
        provisional: e.prov,
        settled: e.settled,
        effI: e.I,
        effStar: e.I === null ? 0 : starOf(e.I)
      };
    }
    // Year close: tonnes a mill never issued on the record still carry the rest of
    // its verified carbon. If that remainder is implausibly dirty, green lots were
    // paid for by steel that left the record (export, scrap, unreported sales).
    yearClose(reg, X = this.index()) {
      const p = this.plants.get(reg), total = poolCarbon(p);
      let uT = 0, uC = 0;
      for (const ev of X.poolEv.get(reg) || []) {
        const L = this.lots.get(ev.outputs[0].lot);
        uT += L.t;
        uC += L.t * L.I;
      }
      const leftT = p.annualOutput - uT, leftC = total - uC;
      return { reg, name: p.name, issuedT: uT, issuedI: uT ? uC / uT : null, leftT, leftI: leftT > 1e-6 ? leftC / leftT : null, gei: p.gei };
    }
    // Full audit: every lot, every pool.
    audit() {
      const X = this.index(), issues = [];
      for (const id of this.lots.keys()) issues.push(...this.verify(id, X).issues);
      for (const [irn, r] of this.invoices) issues.push(...this.verifyInvoice(r.inv, X).issues);
      return dedupe(issues);
    }
  };
  function canon2(o) {
    return JSON.stringify(o, (k, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((x) => [x, v[x]])) : v);
  }
  function dedupe(a) {
    const s = /* @__PURE__ */ new Set();
    return a.filter((x) => {
      const k = x.code + x.msg;
      if (s.has(k)) return false;
      s.add(k);
      return true;
    });
  }

  // core/scenario.js
  var STCD = { GJ: "24", MH: "27", OD: "21", KA: "29", UP: "09", JH: "20", CG: "22", WB: "19", TN: "33", HR: "06", AP: "37", TS: "36", GA: "30", ML: "17" };
  function plantFrom(row, extra = {}) {
    return {
      reg: row.registration,
      name: row.name,
      gei: row.baseline_gei_tco2e_per_t,
      annualOutput: row.baseline_output_t,
      state: row.state,
      stcd: STCD[row.state] || "99",
      gstin: `${STCD[row.state] || "99"}-DEMO-${row.registration}`,
      role: row.role,
      pool: row.role === "makes_own_iron_or_unclassified",
      ...extra
    };
  }
  var BUYER = { reg: "BUYER-PWD", name: "A public works buyer (demo)", gei: 0, annualOutput: 0, state: "MH", stcd: "27", gstin: "27-DEMO-BUYER", role: "buyer", pool: false };
  var BUYER2 = { ...BUYER, reg: "BUYER-2", name: "A second buyer (demo)", gstin: "29-DEMO-BUYER2", stcd: "29" };
  function flatChain(rows, { certify = 1.97, certT = 1e3, yieldF = 1.05 } = {}) {
    if (certify === null) certify = void 0;
    const by = Object.fromEntries(rows.map((r) => [r.registration, r]));
    const L = new Ledger();
    const mill = L.addPlant(plantFrom(by.INSOE0001GJ));
    const galv = L.addPlant(plantFrom(by.INSOE0252MH));
    L.addPlant(BUYER);
    L.addPlant(BUYER2);
    const hrGreen = L.makeFromPool(mill, "HR coil", certT, certify ?? null);
    const hrPlain = L.makeFromPool(mill, "HR coil", certT);
    const s1 = L.invoice(hrGreen.id, galv, certT, { price: 52e3 });
    const s2 = L.invoice(hrPlain.id, galv, certT, { price: 5e4 });
    const use = certT * 0.8;
    const [giG] = L.process(galv, [{ lot: s1.lot.id, t: use }], [{ product: "GI coil", t: use / yieldF }]);
    const [giP] = L.process(galv, [{ lot: s2.lot.id, t: use }], [{ product: "GI coil", t: use / yieldF }]);
    const sale = L.invoice(giG.id, BUYER.reg, 500, { price: 68e3, hsn: "72104900" });
    return { L, mill, galv, hrGreen, hrPlain, s1, s2, giG, giP, sale };
  }
  function importChain(rows, { verified = true, I = 1.9, t = 1e3, yieldF = 1.05 } = {}) {
    const by = Object.fromEntries(rows.map((r) => [r.registration, r]));
    const L = new Ledger();
    const galv = L.addPlant(plantFrom(by.INSOE0252MH));
    L.addPlant(BUYER);
    L.addBillOfEntry({ no: "BE-DEMO-0001", importer: galv, t, hsn: "72083990", origin: "KR" });
    const coil = L.importLot(galv, "HR coil", t, { boe: "BE-DEMO-0001", I, ref: verified ? "DEMO-VERIFIED-FIGURE" : null });
    const use = t * 0.8;
    const [gi] = L.process(galv, [{ lot: coil.id, t: use }], [{ product: "GI coil", t: use / yieldF }]);
    const sale = L.invoice(gi.id, BUYER.reg, 500, { price: 68e3, hsn: "72104900" });
    return { L, galv, coil, gi, sale, verified, I };
  }

  // core/attacks.js
  var relock = (L, lot) => {
    lot.hash = L.rehash(lot);
  };
  function forgeLot(L, f) {
    return L._lot({ spent: 0, children: [], ...f });
  }
  var ATTACKS = {
    // A: a processor writes only its own gate-to-gate number on the invoice
    claim: {
      label: "Processor writes its own gate-to-gate GEI on the invoice",
      expect: ["CLAIM", "STAR"],
      run(L, { lot, buyer }) {
        const p = L.plants.get(L.lots.get(lot).owner);
        const left = L.lots.get(lot).t - L.lots.get(lot).spent;
        const s = L.invoice(lot, buyer, left, { report: { I: p.gei, star: starOf(p.gei) } });
        return { lot: s.lot.id, inv: s.inv };
      }
    },
    // B: the same tonnes sold twice (bypasses the seller-side check)
    double: {
      label: "Same green lot sold to two buyers",
      expect: ["MASS"],
      run(L, { lot, buyer }) {
        const X = L.lots.get(lot);
        const t = X.t;
        const was = X.spent;
        X.spent = 0;
        const s = L.invoice(lot, buyer, t);
        X.spent = was + t;
        return { lot: s.lot.id, inv: s.inv };
      }
    },
    // C: a mill sells ordinary steel at its plant average after handing out green lots
    cherry: {
      label: "Mill sells the rest at plant average after issuing green lots",
      expect: ["POOL"],
      run(L, { mill, buyer }) {
        const p = L.plants.get(mill), q = L.poolOf(mill), t = 500;
        const ev = { n: ++L.evN, id: L.id("EV"), kind: "pool", reg: mill, ownC: p.gei * t, inputs: [], outputs: [] };
        q.usedT += t;
        q.usedC += p.gei * t;
        const lot = forgeLot(L, { id: L.id("L"), producer: mill, owner: mill, product: "HR coil", t, I: p.gei, basis: "pool-shadow", event: ev.id, parents: [] });
        ev.outputs.push({ lot: lot.id, t, I: lot.I });
        L.events.set(ev.id, ev);
        const s = L.invoice(lot.id, buyer, t);
        return { lot: s.lot.id, inv: s.inv };
      }
    },
    // D: an upstream lot's intensity is lowered after the fact
    edit: {
      label: "Upstream lot made greener after the fact",
      expect: ["HASH"],
      run(L, { lot }) {
        const X = L.lots.get(lot);
        X.I *= 0.8;
        return { lot };
      }
    },
    // D2: same, and every unsigned hash downstream recomputed to hide it
    rewrite: {
      label: "Upstream lot made greener and the chain re-hashed",
      expect: ["HASH"],
      run(L, { lot }) {
        const X = L.lots.get(lot);
        X.I *= 0.8;
        relock(L, X);
        const q = [X];
        while (q.length) {
          const P = q.shift();
          for (const c of P.children) {
            const C = L.lots.get(c);
            C.parents = C.parents.map((z) => z.id === P.id ? { ...z, hash: P.hash } : z);
            C.I = C.I;
            relock(L, C);
            q.push(C);
          }
        }
        return { lot };
      }
    },
    // D3: rewrite the chain and edit the signed invoice to match
    resign: {
      label: "Chain re-hashed and the signed invoice edited to match",
      expect: ["SIG", "HASH"],
      run(L, ctx) {
        ATTACKS.rewrite.run(L, ctx);
        for (const r of L.invoices.values()) {
          const a = r.inv.ItemList[0].AttribDtls.find((z) => z.Nm === ATTR.HASH);
          const lot = L.lots.get(r.lot);
          if (a.Val !== lot.hash) a.Val = lot.hash;
        }
        return ctx;
      }
    },
    // E: a processor leaves its own emissions out of the output
    own: {
      label: "Processor leaves its own emissions out",
      expect: ["CARBON"],
      run(L, { lot, buyer }) {
        const X = L.lots.get(lot), reg = X.owner, t = Math.max(1, (X.t - X.spent) * 0.5);
        X.spent += t;
        const ev = { n: ++L.evN, id: L.id("EV"), kind: "process", reg, ownC: 0, inputs: [{ lot, t }], outputs: [] };
        const out = forgeLot(L, { id: L.id("L"), producer: reg, owner: reg, product: "CR coil", t: t / 1.05, I: X.I * 1.05, basis: "batch-average", event: ev.id, parents: [{ id: lot, hash: X.hash, t }] });
        X.children.push(out.id);
        ev.outputs.push({ lot: out.id, t: out.t, I: out.I });
        L.events.set(ev.id, ev);
        const s = L.invoice(out.id, buyer, out.t);
        return { lot: s.lot.id, inv: s.inv };
      }
    },
    // F: a re-roller issues 'virgin' green steel from a pool it does not have
    root: {
      label: "Re-roller claims to make its own green steel",
      expect: ["ROOT"],
      run(L, { proc, buyer }) {
        const t = 300, ev = { n: ++L.evN, id: L.id("EV"), kind: "pool", reg: proc, ownC: 1.5 * t, inputs: [], outputs: [] };
        const lot = forgeLot(L, { id: L.id("L"), producer: proc, owner: proc, product: "CR coil", t, I: 1.5, basis: "allocated", event: ev.id, parents: [] });
        ev.outputs.push({ lot: lot.id, t, I: 1.5 });
        L.events.set(ev.id, ev);
        const s = L.invoice(lot.id, buyer, t);
        return { lot: s.lot.id, inv: s.inv };
      }
    },
    // G: a lot cites a certified input that is not in the record
    phantom: {
      label: "Lot cites a certified input that does not exist",
      expect: ["UNKNOWN"],
      run(L, { proc, buyer }) {
        const t = 300, fake = { id: "L-CERT-9999", hash: sha256("nothing"), t };
        const ev = { n: ++L.evN, id: L.id("EV"), kind: "process", reg: proc, ownC: 0, inputs: [{ lot: fake.id, t }], outputs: [] };
        const lot = forgeLot(L, { id: L.id("L"), producer: proc, owner: proc, product: "CR coil", t: t / 1.05, I: 1.55, basis: "batch-average", event: ev.id, parents: [fake] });
        ev.outputs.push({ lot: lot.id, t: lot.t, I: lot.I });
        L.events.set(ev.id, ev);
        const s = L.invoice(lot.id, buyer, lot.t);
        return { lot: s.lot.id, inv: s.inv };
      }
    },
    // H: green lots paid for by steel that never enters the record (caught only at year close)
    offledger: {
      label: "Green lots balanced by steel that never enters the record",
      expect: ["YEAR"],
      run(L, { mill, buyer }) {
        const p = L.plants.get(mill), q = L.poolOf(mill), t = 0.5 * (p.annualOutput - q.usedT);
        const lot = L.makeFromPool(mill, "HR coil", t, 1.55);
        const s = L.invoice(lot.id, buyer, t);
        return { lot: s.lot.id, inv: s.inv, mill };
      }
    }
  };

  // core/fuzz.js
  function closeIssues(L) {
    const X = L.index(), out = [];
    for (const [reg, p] of L.plants) if (p.pool) {
      const y = L.yearClose(reg, X);
      if (y.leftT > 1e-6) out.push({ code: "YEAR", msg: `${p.name}: ${y.leftT.toFixed(0)} t never entered the record, carrying ${y.leftI.toFixed(2)} t/t` });
    }
    return out;
  }

  // data/gsc.json
  var gsc_default = [{ sno: "1", unit: "ARS Steels and Alloys International Private Ltd, Gummidipoondi", state: "Tamil Nadu", qty_mt: "188338", product: "TMT Bars", greenness_pct: "73.5", star: "5", issue_date: "25-Apr-26", validity: "31-Mar-27" }, { sno: "1", unit: "ARS Steels and Alloys International Private Ltd, Gummidipoondi", state: "Tamil Nadu", qty_mt: "17179", product: "MS Round Bars", greenness_pct: "62.88", star: "5", issue_date: "25-Apr-26", validity: "31-Mar-27" }, { sno: "1", unit: "ARS Steels and Alloys International Private Ltd, Gummidipoondi", state: "Tamil Nadu", qty_mt: "135401", product: "TMT Bars", greenness_pct: "62.99", star: "5", issue_date: "25-Apr-26", validity: "31-Mar-27" }, { sno: "2", unit: "Vardhman Adarsh Ispat Private Limited, Mandi Gobindgarh", state: "Punjab", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "25-Apr-26", validity: "31-Mar-27" }, { sno: "3", unit: "Jay Bharat Steel Corporation: Anjar", state: "Gujarat", qty_mt: "43690", product: "TMT Bars", greenness_pct: "53.89", star: "5", issue_date: "25-Apr-26", validity: "31-Mar-27" }, { sno: "3", unit: "Jay Bharat Steel Corporation: Anjar", state: "Gujarat", qty_mt: "400000", product: "HR Coils and Sheets", greenness_pct: "9.18", star: "4", issue_date: "25-Apr-26", validity: "31-Mar-27" }, { sno: "3", unit: "Jay Bharat Steel Corporation: Anjar", state: "Gujarat", qty_mt: "400000", product: "CR Coils and Sheets", greenness_pct: "4.2", star: "3", issue_date: "25-Apr-26", validity: "31-Mar-27" }, { sno: "3", unit: "Jay Bharat Steel Corporation: Anjar", state: "Gujarat", qty_mt: "200000", product: "Plates", greenness_pct: "0.54", star: "3", issue_date: "25-Apr-26", validity: "31-Mar-27" }, { sno: "4", unit: "ArcelorMittal Nippon Steel India Pvt Ltd, Hazira", state: "Gujarat", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "25-Apr-26", validity: "31-Mar-27" }, { sno: "5", unit: "Salasar Iron & Steel Private Limited, Mahabubnagar", state: "Telangana", qty_mt: "149368", product: "TMT Bars", greenness_pct: "18.06", star: "4", issue_date: "03-Jul-26", validity: "31-Mar-27" }, { sno: "5", unit: "Salasar Iron & Steel Private Limited, Mahabubnagar", state: "Telangana", qty_mt: "73893", product: "Bar & rods", greenness_pct: "29.81", star: "5", issue_date: "03-Jul-26", validity: "31-Mar-27" }, { sno: "5", unit: "Salasar Iron & Steel Private Limited, Mahabubnagar", state: "Telangana", qty_mt: "8349", product: "Bright Bars", greenness_pct: "18.99", star: "4", issue_date: "03-Jul-26", validity: "31-Mar-27" }, { sno: "5", unit: "Salasar Iron & Steel Private Limited, Mahabubnagar", state: "Telangana", qty_mt: "3277", product: "Heat Treated", greenness_pct: "23.65", star: "4", issue_date: "03-Jul-26", validity: "31-Mar-27" }, { sno: "6", unit: "Royal Sandur Green Steel Private Limited (Formerly Arjas Modern Steel Private Limited)", state: "Punjab", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "07-Jul-26", validity: "31-Mar-27" }, { sno: "7", unit: "Guardian Castings Pvt. Ltd.: Palghar", state: "Maharashtra", qty_mt: "176788", product: "TMT Bars", greenness_pct: "49.09", star: "5", issue_date: "13-Jul-26", validity: "31-Mar-27" }, { sno: "8", unit: "RD TMT Steels India Pvt Ltd", state: "Karnataka", qty_mt: "63614", product: "TMT Bars", greenness_pct: "71.22", star: "5", issue_date: "15-Jul-26", validity: "31-Mar-27" }, { sno: "9", unit: "Arun Vyapar Pvt Ltd", state: "Tamil Nadu", qty_mt: "90062", product: "TMT Bars", greenness_pct: "71.36", star: "5", issue_date: "20-Jul-26", validity: "31-Mar-27" }, { sno: "9", unit: "Arun Vyapar Pvt Ltd", state: "Tamil Nadu", qty_mt: "1154", product: "Forged", greenness_pct: "27.73", star: "5", issue_date: "20-Jul-26", validity: "31-Mar-27" }, { sno: "9", unit: "Arun Vyapar Pvt Ltd", state: "Tamil Nadu", qty_mt: "5701", product: "Forged Heat-Treated", greenness_pct: "20.91", star: "4", issue_date: "21-Jul-26", validity: "31-Mar-27" }, { sno: "10", unit: "Punjab Hammers Pvt Ltd", state: "Punjab", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "03-Aug-26", validity: "31-Mar-27" }, { sno: "11", unit: "Punjab General Industries Private Limited", state: "Haryana", qty_mt: "28231", product: "Bar & Rods", greenness_pct: "60.45", star: "5", issue_date: "28-Jul-26", validity: "31-Mar-27" }, { sno: "12", unit: "Unit P", state: "Karnataka", qty_mt: "163140", product: "TMT Bars", greenness_pct: "27.73", star: "5", issue_date: "29-Jul-26", validity: "31-Mar-27" }, { sno: "13", unit: "Amba shakti Udyog, Morena", state: "Madhya Pradesh", qty_mt: "154448", product: "TMT Bars", greenness_pct: "36.81", star: "5", issue_date: "01-Aug-26", validity: "31-Mar-27" }, { sno: "14", unit: "KJ Steel Rolling Mills", state: "Punjab", qty_mt: "43638", product: "Flat Bars", greenness_pct: "52.27", star: "5", issue_date: "01-Aug-26", validity: "31-Mar-27" }, { sno: "15", unit: "Behari Lal Engineering Limited", state: "Punjab", qty_mt: "18979", product: "Rolling Mill Rolls and Castings", greenness_pct: "47.27", star: "5", issue_date: "03-Aug-26", validity: "31-Mar-27" }, { sno: "15", unit: "Behari Lal Engineering Limited", state: "Punjab", qty_mt: "3158", product: "Bright Bars", greenness_pct: "54.09", star: "5", issue_date: "03-Aug-26", validity: "31-Mar-27" }, { sno: "15", unit: "Behari Lal Engineering Limited", state: "Punjab", qty_mt: "5156", product: "Forged Bars", greenness_pct: "41.81", star: "5", issue_date: "03-Aug-26", validity: "31-Mar-27" }, { sno: "15", unit: "Behari Lal Engineering Limited", state: "Punjab", qty_mt: "16698", product: "Heat Treated Bars", greenness_pct: "54.54", star: "5", issue_date: "03-Aug-26", validity: "31-Mar-27" }, { sno: "16", unit: "Kisco Casting (India) Limited", state: "Punjab", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "", validity: "" }, { sno: "17", unit: "MITC Rolling Mills Private Limited", state: "Maharashtra", qty_mt: "206023", product: "TMT Bars", greenness_pct: "56.82", star: "5", issue_date: "03-Aug-26", validity: "31-Mar-27" }, { sno: "18", unit: "Sakthi Ferro Alloys India Pvt Ltd", state: "Andhra Pradesh", qty_mt: "109124", product: "TMT Bars", greenness_pct: "67.27", star: "5", issue_date: "05-Aug-26", validity: "31-Mar-27" }, { sno: "19", unit: "Viraj Profiles Private Limited", state: "Maharashtra", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "05-Aug-26", validity: "31-Mar-27" }, { sno: "20", unit: "Renny Strips Limited", state: "Punjab", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "05-Aug-26", validity: "31-Mar-27" }, { sno: "21", unit: "Sakthi Steel Industries Limited", state: "Tamil Nadu", qty_mt: "92467", product: "TMT Bars", greenness_pct: "91.36", star: "5", issue_date: "05-Aug-26", validity: "31-Mar-27" }, { sno: "22", unit: "Prakash Ferrous Industries Pvt Ltd", state: "Andhra Pradesh", qty_mt: "199687", product: "TMT Bars", greenness_pct: "58.18", star: "5", issue_date: "08-Aug-26", validity: "31-Mar-27" }, { sno: "23", unit: "Agni Steels Private Limited, Erode", state: "Tamil Nadu", qty_mt: "175832", product: "TMT Bars", greenness_pct: "84.4", star: "5", issue_date: "10-Aug-26", validity: "31-Mar-27" }, { sno: "24", unit: "Behari Lal Engineering Limited, Turan", state: "Punjab", qty_mt: "53316", product: "Bars(Round, Hex, Flat, Square, Hexagons)", greenness_pct: "43.64", star: "5", issue_date: "10-Aug-26", validity: "31-Mar-27" }, { sno: "25", unit: "Ambashakti Industries Limited, Bulandsahar", state: "Uttar Pradesh", qty_mt: "279854", product: "TMT Bars", greenness_pct: "55.5", star: "5", issue_date: "12-Aug-26", validity: "31-Mar-27" }, { sno: "26", unit: "Metarolls Ispat Pvt Ltd", state: "Maharashtra", qty_mt: "155225", product: "TMT Bars", greenness_pct: "27.73", star: "5", issue_date: "12-Aug-26", validity: "31-Mar-27" }, { sno: "27", unit: "Jaideep Metallics and Alloys Pvt Ltd", state: "Maharashtra", qty_mt: "131508", product: "TMT Bars", greenness_pct: "60.91", star: "5", issue_date: "12-Aug-26", validity: "31-Mar-27" }, { sno: "28", unit: "Fortune Metals Limited", state: "Punjab", qty_mt: "129109", product: "TMT Bars", greenness_pct: "70", star: "5", issue_date: "13-Aug-26", validity: "31-Mar-27" }, { sno: "29", unit: "Shri Khatu Shyam Alloys Pvt. Ltd.", state: "Silvassa", qty_mt: "77648", product: "TMT Bars", greenness_pct: "34.09", star: "5", issue_date: "17-Aug-26", validity: "31-Mar-27" }, { sno: "30", unit: "Devashree Ispat Private Limited", state: "Telangana", qty_mt: "315116", product: "TMT Bars", greenness_pct: "43.18", star: "5", issue_date: "17-Aug-26", validity: "31-Mar-27" }, { sno: "31", unit: "SRJ Peety Steel Private Limited", state: "Maharashtra", qty_mt: "499705", product: "TMT Bars", greenness_pct: "31.36", star: "5", issue_date: "14-Aug-26", validity: "31-Mar-27" }, { sno: "32", unit: "Gajkesari Steels & Alloys Pvt Ltd", state: "Maharashtra", qty_mt: "293455", product: "TMT Bars", greenness_pct: "9.09", star: "4", issue_date: "17-Aug-26", validity: "31-Mar-27" }, { sno: "33", unit: "R L Steels & energy Ltd", state: "Maharashtra", qty_mt: "118102", product: "Heat treated Roll bars and all Rolled products", greenness_pct: "50.9", star: "5", issue_date: "18-Aug-26", validity: "31-Mar-27" }, { sno: "33", unit: "R L Steels & energy Ltd", state: "Maharashtra", qty_mt: "367773", product: "TMT Bars", greenness_pct: "30", star: "5", issue_date: "18-Aug-26", validity: "31-Mar-27" }, { sno: "33", unit: "R L Steels & energy Ltd", state: "Maharashtra", qty_mt: "53208", product: "Structural Steel", greenness_pct: "30", star: "5", issue_date: "18-Aug-26", validity: "31-Mar-27" }, { sno: "33", unit: "R L Steels & energy Ltd", state: "Maharashtra", qty_mt: "112235", product: "Bar & Rods", greenness_pct: "62.3", star: "5", issue_date: "18-Aug-26", validity: "31-Mar-27" }, { sno: "33", unit: "R L Steels & energy Ltd", state: "Maharashtra", qty_mt: "772", product: "Bright Bar (Drawn)", greenness_pct: "59.5", star: "5", issue_date: "18-Aug-26", validity: "31-Mar-27" }, { sno: "33", unit: "R L Steels & energy Ltd", state: "Maharashtra", qty_mt: "14346", product: "Bright Bar (Peeling)", greenness_pct: "55.9", star: "5", issue_date: "18-Aug-26", validity: "31-Mar-27" }, { sno: "34", unit: "SRMB Srijan Private Limited", state: "West Bengal", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "19-Aug-26", validity: "31-Mar-27" }, { sno: "35", unit: "Arora Iron & Steel Rolling Mills Private Limited", state: "Punjab", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "24-Aug-26", validity: "31-Mar-27" }, { sno: "36", unit: "Metrolla Steels Private Limited", state: "Kerala", qty_mt: "43524", product: "TMT Bars", greenness_pct: "38.18", star: "5", issue_date: "26-Aug-26", validity: "31-Mar-27" }, { sno: "37", unit: "A-One Steels India Limited", state: "Karnataka", qty_mt: "180351", product: "TMT Bars", greenness_pct: "69.55", star: "5", issue_date: "27-Aug-26", validity: "31-Mar-27" }, { sno: "37", unit: "A-One Steels India Limited", state: "Karnataka", qty_mt: "8402", product: "Hot Rolled Bar", greenness_pct: "34.1", star: "5", issue_date: "27-Aug-26", validity: "31-Mar-27" }, { sno: "37", unit: "A-One Steels India Limited", state: "Karnataka", qty_mt: "3441", product: "Heat Treated Product", greenness_pct: "28.18", star: "5", issue_date: "27-Aug-26", validity: "31-Mar-27" }, { sno: "37", unit: "A-One Steels India Limited", state: "Karnataka", qty_mt: "1765", product: "Bright Bar (Drawn)", greenness_pct: "23.18", star: "4", issue_date: "27-Aug-26", validity: "31-Mar-27" }, { sno: "37", unit: "A-One Steels India Limited", state: "Karnataka", qty_mt: "8735", product: "Bright Bar (Peeling)", greenness_pct: "20", star: "4", issue_date: "27-Aug-26", validity: "31-Mar-27" }, { sno: "37", unit: "A-One Steels India Limited", state: "Karnataka", qty_mt: "3312", product: "Seamless Pipes", greenness_pct: "11.82", star: "4", issue_date: "27-Aug-26", validity: "31-Mar-27" }, { sno: "37", unit: "A-One Steels India Limited", state: "Karnataka", qty_mt: "2277", product: "Forged Flanges/Forged Products", greenness_pct: "7.27", star: "3", issue_date: "27-Aug-26", validity: "31-Mar-27" }, { sno: "38", unit: "Jay Jagdamba Limited", state: "Maharashtra", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "27-Aug-26", validity: "31-Mar-27" }, { sno: "39", unit: "Kalika Steel Alloys Pvt Ltd", state: "Maharashtra", qty_mt: "317164", product: "TMT Bars", greenness_pct: "39.14", star: "5", issue_date: "01-Sep-26", validity: "31-Mar-27" }, { sno: "40", unit: "Triveni Iron and Steel Industries Private Limited", state: "Gujarat", qty_mt: "9962", product: "Bar & Rods", greenness_pct: "5", star: "3", issue_date: "03-Sep-26", validity: "31-Mar-27" }, { sno: "41", unit: "Unit S (Works), Purulia", state: "West Bengal", qty_mt: "295942", product: "TMT Bars", greenness_pct: "10", star: "4", issue_date: "03-Sep-26", validity: "31-Mar-27" }, { sno: "42", unit: "Unit S (Industries), Bamunara", state: "West Bengal", qty_mt: "172817", product: "TMT Bars", greenness_pct: "40.45", star: "5", issue_date: "04-Sep-26", validity: "31-Mar-27" }, { sno: "43", unit: "Bhagyalaxmi Rolling Mills Pvt Ltd", state: "Maharashtra", qty_mt: "400243", product: "TMT Bars", greenness_pct: "9.09", star: "3", issue_date: "08-Sep-26", validity: "31-Mar-27" }, { sno: "43", unit: "Bhagyalaxmi Rolling Mills Pvt Ltd", state: "Maharashtra", qty_mt: "26383", product: "Strips (Flat)", greenness_pct: "65", star: "5", issue_date: "08-Sep-26", validity: "31-Mar-27" }, { sno: "43", unit: "Bhagyalaxmi Rolling Mills Pvt Ltd", state: "Maharashtra", qty_mt: "37745", product: "Bars ( Round, Square, Hexagonal)", greenness_pct: "68.64", star: "5", issue_date: "08-Sep-26", validity: "31-Mar-27" }, { sno: "44", unit: "Sharu Industries Private Limited", state: "Punjab", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "09-Sep-26", validity: "31-Mar-27" }, { sno: "45", unit: "Unit S (Industrie), Angadpur", state: "West Bengal", qty_mt: "223335", product: "TMT Bars", greenness_pct: "30", star: "5", issue_date: "12-Sep-26", validity: "31-Mar-27" }, { sno: "46", unit: "German TMT Pvt Ltd", state: "Gujarat", qty_mt: "109492", product: "TMT Bars", greenness_pct: "47.73", star: "5", issue_date: "15-Sep-26", validity: "31-Mar-27" }, { sno: "47", unit: "German Green Steel and Power Limited", state: "Gujarat", qty_mt: "129639", product: "TMT Bars", greenness_pct: "18.18", star: "4", issue_date: "15-Sep-26", validity: "31-Mar-27" }, { sno: "48", unit: "SBF Ispat Private Limited", state: "Rajasthan", qty_mt: "186087", product: "TMT Bars", greenness_pct: "76.22", star: "5", issue_date: "16-Sep-26", validity: "31-Mar-27" }, { sno: "49", unit: "Anjar TMT Steel Private Limited", state: "Gujarat", qty_mt: "9782", product: "TMT Bars", greenness_pct: "33.18", star: "5", issue_date: "17-Sep-26", validity: "31-Mar-27" }, { sno: "50", unit: "Rathi Steel & Metal Private Limited", state: "Maharashtra", qty_mt: "172559", product: "TMT Bars", greenness_pct: "27.72", star: "5", issue_date: "18-Sep-26", validity: "31-Mar-27" }, { sno: "51", unit: "Suraj Fabrics Industries Ltd", state: "Himachal Pradesh", qty_mt: "78662", product: "TMT Bars", greenness_pct: "63.2", star: "5", issue_date: "09-Sep-26", validity: "31-Mar-27" }, { sno: "52", unit: "Amba Shakti Steels Ltd, Muzaffarnagar", state: "Uttar Pradesh", qty_mt: "172853", product: "TMT Bars", greenness_pct: "37.7", star: "5", issue_date: "25-Sep-26", validity: "31-Mar-27" }, { sno: "53", unit: "JR Metal Metal Chennai Ltd", state: "Tamil Nadu", qty_mt: "175313", product: "TMT Bars", greenness_pct: "70.4", star: "5", issue_date: "29-Sep-26", validity: "31-Mar-27" }, { sno: "53", unit: "JR Metal Metal Chennai Ltd", state: "Tamil Nadu", qty_mt: "107137", product: "TMT Bars", greenness_pct: "61.8", star: "5", issue_date: "29-Sep-26", validity: "31-Mar-27" }, { sno: "53", unit: "JR Metal Metal Chennai Ltd", state: "Tamil Nadu", qty_mt: "35052", product: "Structural Steel", greenness_pct: "59.1", star: "5", issue_date: "29-Sep-26", validity: "31-Mar-27" }, { sno: "54", unit: "Salsan Steels Pvt Ltd", state: "Himachal Pradesh", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "01-Oct-26", validity: "31-Mar-27" }, { sno: "55", unit: "Geetai Steel", state: "Maharashtra", qty_mt: "110685", product: "TMT Bars", greenness_pct: "4.54", star: "3", issue_date: "01-Oct-26", validity: "31-Mar-27" }, { sno: "56", unit: "Aarti Steel International Ltd.", state: "Punjab", qty_mt: "112025", product: "Bar & Rods", greenness_pct: "75.45", star: "5", issue_date: "09-Oct-26", validity: "31-Mar-27" }, { sno: "57", unit: "Bhagwati Steel Cast Pvt Ltd", state: "Maharashtra", qty_mt: "97321", product: "TMT Bars", greenness_pct: "55.91", star: "5", issue_date: "13-Oct-26", validity: "31-Mar-27" }, { sno: "57", unit: "Bhagwati Steel Cast Pvt Ltd", state: "Maharashtra", qty_mt: "55866", product: "TMT Bars", greenness_pct: "33.64", star: "5", issue_date: "13-Oct-26", validity: "31-Mar-27" }, { sno: "57", unit: "Bhagwati Steel Cast Pvt Ltd", state: "Maharashtra", qty_mt: "31102", product: "Light Structural Products (Angle, Channel & Flats)", greenness_pct: "27.73", star: "5", issue_date: "13-Oct-26", validity: "31-Mar-27" }, { sno: "58", unit: "Kashi Vishwanath Steels Pvt. Limited", state: "Uttarakhand", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "14-Oct-26", validity: "31-Mar-27" }, { sno: "59", unit: "Matsyodari Steel & Alloy Pvt Ltd", state: "Maharashtra", qty_mt: "147776", product: "TMT Bars", greenness_pct: "28.64", star: "5", issue_date: "15-Oct-26", validity: "31-Mar-27" }, { sno: "60", unit: "Jai Raj Ispat Ltd", state: "Telangana", qty_mt: "115420", product: "TMT Bars", greenness_pct: "34.55", star: "5", issue_date: "17-Oct-26", validity: "31-Mar-27" }, { sno: "61", unit: "Shivali Udyog (I) Limited", state: "Chhattisgarh", qty_mt: "48155", product: "TMT Bars", greenness_pct: "0.9", star: "3", issue_date: "21-Oct-26", validity: "31-Mar-27" }, { sno: "62", unit: "Bhagwati Ferro Metal Private Limited", state: "Maharashtra", qty_mt: "272725", product: "TMT Bars", greenness_pct: "61.82", star: "5", issue_date: "21-Oct-26", validity: "31-Mar-27" }, { sno: "63", unit: "Goa Ispat Private Limited", state: "Goa", qty_mt: "69662", product: "TMT Bars", greenness_pct: "1.82", star: "3", issue_date: "21-Oct-26", validity: "31-Mar-27" }, { sno: "64", unit: "Balbir Rolling Mills Private Limited", state: "Gujarat", qty_mt: "73350", product: "TMT Bars", greenness_pct: "11.81", star: "4", issue_date: "21-Oct-26", validity: "31-Mar-27" }, { sno: "64", unit: "Balbir Rolling Mills Private Limited", state: "Gujarat", qty_mt: "96335", product: "TMT Bars", greenness_pct: "27.73", star: "5", issue_date: "21-Oct-26", validity: "31-Mar-27" }, { sno: "64", unit: "Balbir Rolling Mills Private Limited", state: "Gujarat", qty_mt: "67227", product: "Pipes", greenness_pct: "30.91", star: "5", issue_date: "21-Oct-26", validity: "31-Mar-27" }, { sno: "65", unit: "SRJ Strips and Steel Pvt Ltd", state: "Maharashtra", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "23-Oct-26", validity: "31-Mar-27" }, { sno: "66", unit: "AIC Iron Industries Pvt Ltd", state: "West Bengal", qty_mt: "117679", product: "TMT Bars", greenness_pct: "21.36", star: "4", issue_date: "30-Oct-26", validity: "31-Mar-27" }, { sno: "67", unit: "MS Metals & Steels Pvt Ltd", state: "Karnataka", qty_mt: "162944", product: "TMT Bars", greenness_pct: "26.36", star: "4", issue_date: "30-Oct-26", validity: "31-Mar-27" }, { sno: "68", unit: "VRKP Sponge and Power Plant LLP", state: "Karnataka", qty_mt: "120354", product: "TMT Bars", greenness_pct: "9.55", star: "4", issue_date: "27-Oct-26", validity: "31-Mar-27" }, { sno: "69", unit: "MS Agarwal Foundries Private Limited Unit-I", state: "Telangana", qty_mt: "265872", product: "TMT Bars", greenness_pct: "32.73", star: "5", issue_date: "26-Oct-26", validity: "31-Mar-27" }, { sno: "70", unit: "Satish Sugars Limited", state: "Karnataka", qty_mt: "69984", product: "TMT Bars", greenness_pct: "69.54", star: "5", issue_date: "27-Oct-26", validity: "31-Mar-27" }, { sno: "71", unit: "MS Agarwal Foundries Private Limited unit-II", state: "Andhra Pradesh", qty_mt: "179976", product: "TMT Bars", greenness_pct: "41.92", star: "5", issue_date: "26-Oct-26", validity: "31-Mar-27" }, { sno: "71", unit: "MS Agarwal Foundries Private Limited unit-II", state: "Andhra Pradesh", qty_mt: "881", product: "TMT Bars", greenness_pct: "59", star: "5", issue_date: "26-Oct-26", validity: "31-Mar-27" }, { sno: "71", unit: "MS Agarwal Foundries Private Limited unit-II", state: "Andhra Pradesh", qty_mt: "81884", product: "Bar & Rods (MS Round)", greenness_pct: "59", star: "5", issue_date: "26-Oct-26", validity: "31-Mar-27" }, { sno: "72", unit: "Rasik Industries", state: "Punjab", qty_mt: "", product: "", greenness_pct: "", star: "", issue_date: "04-Nov-26", validity: "31-Mar-27" }, { sno: "73", unit: "Unit B", state: "Chhattisgarh", qty_mt: "151921", product: "TMT Bars", greenness_pct: "1.36", star: "3", issue_date: "27-Nov-26", validity: "31-Mar-27" }];

  // core/certs.js
  var STNAME = {
    "Tamil Nadu": "33",
    Punjab: "03",
    Gujarat: "24",
    Telangana: "36",
    Maharashtra: "27",
    Karnataka: "29",
    "Madhya Pradesh": "23",
    Haryana: "06",
    "Andhra Pradesh": "37",
    "Uttar Pradesh": "09",
    Silvassa: "26",
    "West Bengal": "19",
    Kerala: "32",
    Rajasthan: "08",
    "Himachal Pradesh": "02",
    Goa: "30",
    Chhattisgarh: "22",
    Uttarakhand: "05"
  };
  function family(product) {
    const p = product.toLowerCase();
    if (p.includes("tmt")) return "TMT bars";
    if (/(hr coil|cr coil|plate|strip|sheet)/.test(p)) return "Flat steel";
    if (/(pipe|structural|structure|angle|channel)/.test(p)) return "Pipes and sections";
    return "Bars, rods, forgings";
  }
  function loadCerts(rows) {
    const out = [], k = {};
    for (const r of rows) {
      if (!r.qty_mt) continue;
      k[r.sno] = (k[r.sno] || 0) + 1;
      const g = +r.greenness_pct, I = 2.2 * (1 - g / 100);
      out.push({
        id: `GSC26-${String(r.sno).padStart(3, "0")}-${k[r.sno]}`,
        unit: r.unit.replace(/\s+/g, " ").trim(),
        state: r.state,
        product: r.product,
        family: family(r.product),
        qty: +r.qty_mt,
        greenness: g,
        I,
        star: +r.star,
        starCalc: starOf(I),
        issued: r.issue_date,
        valid: r.validity
      });
    }
    return out;
  }
  var MON = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
  function isoDate(s) {
    const m = /^(\d{1,2})-([A-Za-z]{3})-(\d{2,4})$/.exec((s || "").trim());
    if (!m || !MON[m[2]]) return null;
    return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${MON[m[2]]}-${m[1].padStart(2, "0")}`;
  }
  function addCertPools(L, certs) {
    for (const c of certs) L.addPlant({
      validFrom: isoDate(c.issued),
      validTo: isoDate(c.valid),
      reg: c.id,
      name: `${c.unit} (${c.product})`,
      gei: c.I,
      annualOutput: c.qty,
      pool: true,
      cert: true,
      state: c.state,
      stcd: STNAME[c.state] || "99",
      gstin: `${STNAME[c.state] || "99"}-DEMO-${c.id}`,
      role: "certified"
    });
  }
  function remaining(L, id) {
    const q = L.poolOf(id);
    return q.tonnes - q.usedT;
  }
  function placeOrder(L, certs, { family: fam, minStar, tonnes, state = null, buyer, maxPerSupplier = Infinity }) {
    const ok = certs.filter((c) => c.family === fam && c.starCalc >= minStar && remaining(L, c.id) > 1e-6);
    ok.sort((a, b) => (b.state === state) - (a.state === state) || a.I - b.I);
    const lines = [];
    let left = tonnes;
    for (const c of ok) {
      if (left <= 1e-6) break;
      const t = Math.min(left, remaining(L, c.id), maxPerSupplier);
      if (t <= 1e-6) continue;
      const lot = L.makeFromPool(c.id, c.product, t);
      const s = L.invoice(lot.id, buyer, t, { hsn: fam === "TMT bars" ? "72142090" : "72085100" });
      lines.push({ cert: c, t, lot: lot.id, inv: s.inv, irn: s.inv.Irn });
      left -= t;
    }
    const C = lines.reduce((s, l) => s + l.t * l.cert.I, 0), T = tonnes - left;
    return { lines, filled: T, short: Math.max(0, left), I: T ? C / T : null };
  }

  // core/irp.js
  var subtle = () => globalThis.crypto && globalThis.crypto.subtle || null;
  var ALG = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
  var b64u = (bytes) => {
    let s = "";
    const b = new Uint8Array(bytes);
    for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  var unb64u = (str) => {
    const s = atob(str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4));
    const b = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return b;
  };
  var utf8 = (s) => new TextEncoder().encode(s);
  var deutf8 = (b) => new TextDecoder().decode(b);
  function canonJSON(x) {
    if (Array.isArray(x)) return "[" + x.map(canonJSON).join(",") + "]";
    if (x && typeof x === "object") return "{" + Object.keys(x).sort().map((k) => JSON.stringify(k) + ":" + canonJSON(x[k])).join(",") + "}";
    return JSON.stringify(x);
  }
  async function makeIrpKey() {
    const s = subtle();
    if (!s) return null;
    return s.generateKey({ ...ALG, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, false, ["sign", "verify"]);
  }
  async function signInvoice(key, inv) {
    const head = b64u(utf8(JSON.stringify({ alg: "RS256", kid: "TEST-IRP-KEY", typ: "JWT" })));
    const body = b64u(utf8(JSON.stringify({ data: canonJSON(inv), iss: "TEST-IRP" })));
    const sig = await subtle().sign(ALG, key.privateKey, utf8(head + "." + body));
    return head + "." + body + "." + b64u(sig);
  }
  async function verifySigned(key, jwt) {
    const p = String(jwt || "").split(".");
    if (p.length !== 3) return { valid: false, data: null };
    let valid = false, data = null;
    try {
      valid = await subtle().verify(ALG, key.publicKey, unb64u(p[2]), utf8(p[0] + "." + p[1]));
      data = JSON.parse(JSON.parse(deutf8(unb64u(p[1]))).data);
    } catch (e) {
      valid = false;
    }
    return { valid, data };
  }
  function diffFields(a, b, path = "", out = []) {
    if (out.length >= 5) return out;
    const isO = (v) => v && typeof v === "object";
    if (isO(a) && isO(b)) {
      for (const k of /* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(b)])) diffFields(a[k], b[k], path ? `${path}.${k}` : k, out);
    } else if (canonJSON(a) !== canonJSON(b)) out.push({ path, signed: a, shown: b });
    return out;
  }

  // core/returns.js
  var TOL2 = 1e-6;
  function giveBack(L, rec, t, date, why) {
    const C = L.lots.get(rec.lot);
    if (!(t > 0)) throw new Error("nothing to return");
    if (C.spent + t > C.t + TOL2) throw new Error(`the buyer holds only ${(C.t - C.spent).toFixed(1)} t of lot ${C.id}; the rest was already used, sold or returned`);
    const sale = L.events.get(C.event), seller = sale.reg;
    C.spent += t;
    const ev = { n: ++L.evN, id: L.id("EV"), kind: "return", why, reg: C.owner, to: seller, date, ownC: 0, inputs: [{ lot: C.id, t }], outputs: [] };
    const R = L._lot({
      id: L.id("L"),
      producer: C.producer,
      owner: seller,
      product: C.product,
      t,
      I: C.I,
      basis: C.basis,
      event: ev.id,
      parents: [{ id: C.id, hash: C.hash, t }]
    });
    C.children.push(R.id);
    ev.outputs.push({ lot: R.id, t, I: R.I });
    L.events.set(ev.id, ev);
    return R;
  }
  function creditNote(L, irn, t, { date = "2026-12-16", why = "quality rejection" } = {}) {
    const rec = L.invoices.get(irn);
    if (!rec) throw new Error("IRN not in the record");
    if (rec.inv.DocDtls.Typ !== "INV") throw new Error("a credit note can only refer to an invoice");
    if (L.cancelled && L.cancelled.has(irn)) throw new Error("this invoice was cancelled; nothing to return");
    const R = giveBack(L, rec, t, date, why), inv0 = rec.inv, it0 = inv0.ItemList[0];
    L.crnSeq = (L.crnSeq || 0) + 1;
    const no = `CN/${String(L.crnSeq).padStart(5, "0")}`, f = t / +it0.Qty, r62 = (x) => Math.round(x * 1e6) / 1e6;
    const doc = {
      Version: "1.1",
      TranDtls: { ...inv0.TranDtls },
      DocDtls: { Typ: "CRN", No: no, Dt: date.split("-").reverse().join("/") },
      SellerDtls: { ...inv0.SellerDtls },
      BuyerDtls: { ...inv0.BuyerDtls },
      ItemList: [{
        ...it0,
        Qty: r62(t),
        TotAmt: r62(it0.TotAmt * f),
        AssAmt: r62(it0.AssAmt * f),
        TotItemVal: r62(it0.TotItemVal * f),
        ...Object.fromEntries(["IgstAmt", "CgstAmt", "SgstAmt"].filter((k) => k in it0).map((k) => [k, r62(it0[k] * f)])),
        BchDtls: { Nm: R.id },
        AttribDtls: it0.AttribDtls.map((a) => a.Nm === "EMB-LOT-HASH" ? { Nm: a.Nm, Val: R.hash } : { ...a })
      }],
      RefDtls: { PrecDocDtls: [{ InvNo: inv0.DocDtls.No, InvDt: inv0.DocDtls.Dt }] },
      ValDtls: Object.fromEntries(Object.entries(inv0.ValDtls).map(([k, v]) => [k, r62(v * f)]))
    };
    doc.Irn = sha256(`${inv0.SellerDtls.Gstin}2026-27CRN${no}`);
    L.invoices.set(doc.Irn, { inv: doc, lot: R.id, sig: sha256(canon2(doc)), of: irn });
    return { doc, lot: R };
  }
  function returnedT(L, irn) {
    const rec = L.invoices.get(irn);
    if (!rec) return 0;
    let s = 0;
    for (const ev of L.events.values()) if (ev.kind === "return") {
      for (const x of ev.inputs) if (x.lot === rec.lot) s += x.t;
    }
    return s;
  }

  // core/acceptance.js
  var attrs = (inv) => Object.fromEntries((inv.ItemList && inv.ItemList[0] && inv.ItemList[0].AttribDtls || []).map((a) => [a.Nm, a.Val]));
  function acceptBatch(L, batch, { gstin, share = 0.26, minStar = 3, claimed = /* @__PURE__ */ new Set() }) {
    const seen = /* @__PURE__ */ new Set(), rows = [];
    const X = L.index();
    let totalT = 0, greenT = 0, naiveGreenT = 0, naiveT = 0;
    for (const inv of batch) {
      const it = inv.ItemList[0], t = +it.Qty, a = attrs(inv), claimsGreen = a[ATTR.STAR] !== void 0 && /star/.test(a[ATTR.STAR]);
      naiveT += t;
      if (claimsGreen) naiveGreenT += t;
      const row = { irn: inv.Irn, seller: inv.SellerDtls.LglNm, t, claim: claimsGreen ? a[ATTR.STAR] : "none (ordinary steel)", verdict: "", why: "" };
      if (inv.DocDtls && inv.DocDtls.Typ === "CRN") {
        row.verdict = "reject";
        row.why = "a credit note is not a delivery";
        rows.push(row);
        continue;
      }
      if (seen.has(inv.Irn)) {
        row.verdict = "reject";
        row.why = "same invoice already in this batch";
        rows.push(row);
        continue;
      }
      seen.add(inv.Irn);
      if (inv.BuyerDtls.Gstin !== gstin) {
        row.verdict = "reject";
        row.why = `billed to ${inv.BuyerDtls.Gstin}, not this project`;
        rows.push(row);
        continue;
      }
      if (!claimsGreen) {
        row.verdict = "ordinary";
        row.why = "counted as steel, not as green";
        totalT += t;
        rows.push(row);
        continue;
      }
      if (claimed.has(inv.Irn)) {
        row.verdict = "reject";
        row.why = "already counted as green for another project";
        rows.push(row);
        continue;
      }
      const v = L.verifyInvoice(inv, X);
      if (!v.ok) {
        row.verdict = "reject";
        row.why = v.issues[0].msg;
        rows.push(row);
        continue;
      }
      const back = returnedT(L, inv.Irn);
      if (back > 1e-6) {
        row.returned = back;
        row.t = t - back;
      }
      const tNet = t - back;
      totalT += tNet;
      if (v.settled) {
        row.settled = true;
        if (v.effI === null) {
          row.verdict = "ordinary";
          row.lapsed = true;
          row.why = `invoiced as ${v.star}-star on a provisional extension; the unit's next rating came in lower, so the extension lapsed back to 31 March and this steel is no longer certified`;
          rows.push(row);
          continue;
        }
      }
      if (v.provisional) row.prov = true;
      if (v.star < minStar) {
        row.verdict = "ordinary";
        row.why = `checks pass but ${v.star ? v.star + "-star" : "no star"} is below the project's ${minStar}-star floor`;
        rows.push(row);
        continue;
      }
      row.verdict = "green";
      row.star = v.star;
      row.why = `${v.I.toFixed(3)} t/t traced to the certificate${v.provisional ? ", on a provisional extension until the next rating" : v.settled ? ", extension confirmed by the next rating" : ""}`;
      greenT += tNet;
      rows.push(row);
    }
    const need = Math.max(0, share * totalT - greenT);
    return {
      rows,
      totalT,
      greenT,
      shareNow: totalT ? greenT / totalT : 0,
      meets: need <= 1e-6,
      needT: Math.ceil(need),
      naive: { totalT: naiveT, greenT: naiveGreenT, share: naiveT ? naiveGreenT / naiveT : 0 }
    };
  }
  var DRAFT_TIERS = [{ star: 3, share: 0.2 }, { star: 4, share: 0.05 }, { star: 5, share: 0.01 }];
  function tierCheck(res, tiers = DRAFT_TIERS, reading = "nested") {
    const T = res.totalT, at = (k) => res.rows.filter((x) => x.verdict === "green" && x.star >= k).reduce((s, x) => s + x.t, 0);
    const sorted = [...tiers].sort((a, b) => b.star - a.star);
    let cum = 0;
    const out = sorted.map((tr) => {
      cum += tr.share;
      const req = (reading === "separate" ? cum : tr.share) * T, have = at(tr.star);
      return { star: tr.star, share: reading === "separate" ? cum : tr.share, haveT: have, needT: Math.max(0, Math.ceil(req - have - 1e-6)) };
    }).reverse();
    return { reading, tiers: out, meets: out.every((x) => x.needT === 0) };
  }
  function ordinaryInvoice(n, buyer, t, product = "TMT bars") {
    return {
      Version: "1.1",
      Irn: `ORD-${String(n).padStart(4, "0")}`,
      TranDtls: { TaxSch: "GST", SupTyp: "B2B", RegRev: "N" },
      DocDtls: { Typ: "INV", No: `OR/${n}`, Dt: "16/12/2026" },
      SellerDtls: { Gstin: `27-DEMO-ORD${n}`, LglNm: `Ordinary supplier ${n} (demo)`, ...addrFor("27"), Stcd: "27" },
      BuyerDtls: { Gstin: buyer.gstin, LglNm: buyer.name, ...addrFor(buyer.stcd), Stcd: buyer.stcd, Pos: buyer.stcd },
      ItemList: [{
        SlNo: "1",
        IsServc: "N",
        PrdDesc: product,
        HsnCd: "72142090",
        Qty: t,
        Unit: "MTS",
        UnitPrice: 0,
        TotAmt: 0,
        AssAmt: 0,
        GstRt: 18,
        ...buyer.stcd === "27" ? { CgstAmt: 0, SgstAmt: 0 } : { IgstAmt: 0 },
        TotItemVal: 0,
        AttribDtls: []
      }],
      ValDtls: { AssVal: 0, TotInvVal: 0 }
    };
  }
  function demoBatch(L, certs, buyer, other) {
    const fam = "TMT bars";
    const honest = placeOrder(L, certs, { family: fam, minStar: 3, tonnes: 4200, state: buyer.state === "MH" ? "Maharashtra" : null, buyer: buyer.reg, maxPerSupplier: 1400 }).lines.map((l) => l.inv);
    const earlier = placeOrder(L, certs, { family: fam, minStar: 3, tonnes: 900, buyer: buyer.reg, maxPerSupplier: 900 }).lines.map((l) => l.inv);
    const elsewhere = placeOrder(L, certs, { family: fam, minStar: 3, tonnes: 800, buyer: other.reg, maxPerSupplier: 800 }).lines.map((l) => l.inv);
    const edited = placeOrder(L, certs, { family: fam, minStar: 3, tonnes: 300, buyer: buyer.reg, maxPerSupplier: 300 }).lines.map((l) => l.inv);
    const bumped = edited.map((inv) => {
      const c = JSON.parse(JSON.stringify(inv));
      c.ItemList[0].Qty = 1300;
      return c;
    });
    const ordinary = [6e3, 5500, 4e3].map((t, i) => ordinaryInvoice(i + 1, buyer, t));
    const batch = [...honest, ordinary[0], honest[0], ...elsewhere, ordinary[1], ...bumped, ...earlier, ordinary[2]];
    return { batch, claimed: new Set(earlier.map((i) => i.Irn)) };
  }

  // data/renewal_tmt.json
  var renewal_tmt_default = {
    source: "results/renewal.json (renewal.py): TMT bar rows of units on both NISST lists, 31.03.2026 and 30.11.2026",
    units: [
      {
        unit: "Bhagyalaxmi Rolling Mills Pvt. Ltd., Jalna, Maharashtra",
        state: "Maharashtra",
        fy26_t: 317601,
        fy26_I: 1.7776,
        fy27_I: 2,
        fy26_printed: 4,
        fy27_printed: 3
      },
      {
        unit: "Gajkesari Steel & Alloys Pvt Ltd, Jalna",
        state: "Maharashtra",
        fy26_t: 305807,
        fy26_I: 1.6682,
        fy27_I: 2,
        fy26_printed: 4,
        fy27_printed: 4
      },
      {
        unit: "Geetai Steels Pvt Ltd, Jalna",
        state: "Maharashtra",
        fy26_t: 145488,
        fy26_I: 1.5829,
        fy27_I: 2.1001,
        fy26_printed: 5,
        fy27_printed: 3
      },
      {
        unit: "MS Metals & Steels Pvt Ltd, Ginigera, Koppal",
        state: "Karnataka",
        fy26_t: 162311,
        fy26_I: 1.5935,
        fy27_I: 1.6201,
        fy26_printed: 5,
        fy27_printed: 4
      },
      {
        unit: "German Green Steel and Power Limited, Kutch",
        state: "Gujarat",
        fy26_t: 115643,
        fy26_I: 1.5303,
        fy27_I: 1.8,
        fy26_printed: 5,
        fy27_printed: 4
      },
      {
        unit: "Kalika Steel Alloys Pvt Ltd, Jalna, Maharashtra",
        state: "Maharashtra",
        fy26_t: 272347,
        fy26_I: 1.5228,
        fy27_I: 1.3389,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Devashree Ispat (P) Limited, Elikatta, Shadnagar, Telangana",
        state: "Telangana",
        fy26_t: 309027,
        fy26_I: 1.4016,
        fy27_I: 1.25,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "SRJ Peety Steels Private Limited, Jalna",
        state: "Maharashtra",
        fy26_t: 497999,
        fy26_I: 1.5741,
        fy27_I: 1.5101,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Fortune Metals Limited, Mandi Gobindgarh, Fatehgarh Sahib",
        state: "Punjab",
        fy26_t: 142177,
        fy26_I: 0.7016,
        fy27_I: 0.66,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Jaideep Metallics and Alloys Pvt. Ltd., Wada, Palghar",
        state: "Maharashtra",
        fy26_t: 134189,
        fy26_I: 0.898,
        fy27_I: 0.86,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "JR Metal Chenai Ltd, Gummidipoondi, Thiruvallur",
        state: "Tamil Nadu",
        fy26_t: 163314,
        fy26_I: 0.7634,
        fy27_I: 0.723,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Suraj Fabrics ndustries Ltd, Bilaspur",
        state: "Himachal Pradesh",
        fy26_t: 86035,
        fy26_I: 0.9326,
        fy27_I: 0.8096,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Agni Steels Private Limited, Erode",
        state: "Tamil Nadu",
        fy26_t: 164490,
        fy26_I: 0.453,
        fy27_I: 0.3432,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Ambashakti Industries Ltd, Sikandrabad, Bulandshahar",
        state: "Uttar Pradesh",
        fy26_t: 251952,
        fy26_I: 1.2544,
        fy27_I: 0.979,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Ambashakti Udyog Limited, Banmore, Morena",
        state: "Madhya Pradesh",
        fy26_t: 138107,
        fy26_I: 1.8275,
        fy27_I: 1.3902,
        fy26_printed: 4,
        fy27_printed: 5
      },
      {
        unit: "Unit S (Works), Purulia",
        state: "West Bengal",
        fy26_t: 87254,
        fy26_I: 2.1925,
        fy27_I: 1.98,
        fy26_printed: 3,
        fy27_printed: 4
      },
      {
        unit: "Unit S (Industries), Bamunara",
        state: "West Bengal",
        fy26_t: 183061,
        fy26_I: 2.191,
        fy27_I: 1.3101,
        fy26_printed: 3,
        fy27_printed: 5
      },
      {
        unit: "Amba Shakti Steels Ltd",
        state: "Uttar Pradesh",
        fy26_t: 122143,
        fy26_I: 1.4797,
        fy27_I: 1.3706,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Jay Bharat Steel Corporation, Anjar",
        state: "Gujarat",
        fy26_t: 25576,
        fy26_I: 1.2558,
        fy27_I: 1.0144,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Unit S (Industries), Angadpur",
        state: "West Bengal",
        fy26_t: 237635,
        fy26_I: 2.0605,
        fy27_I: 1.54,
        fy26_printed: 3,
        fy27_printed: 5
      },
      {
        unit: "Jai Raj Ispat Limited, Jeedimetla, Hyderabad",
        state: "Telangana",
        fy26_t: 124510,
        fy26_I: 1.5635,
        fy27_I: 1.4399,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Arun Vyapar Udyog Pvt Ltd, Gummidipoondi",
        state: "Tamil Nadu",
        fy26_t: 78354,
        fy26_I: 0.6901,
        fy27_I: 0.6301,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "MITC Rolling Mills Private Limited, MIDC, Dindori, Nashik",
        state: "Maharashtra",
        fy26_t: 165425,
        fy26_I: 1.4311,
        fy27_I: 0.95,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "ARS Steels and Alloys International Private Ltd, Gummidipoondi",
        state: "Tamil Nadu",
        fy26_t: 156898,
        fy26_I: 0.6424,
        fy27_I: 0.6797,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Rathi Steel and Metal Private Limited, Jalna, Maharashtra",
        state: "Maharashtra",
        fy26_t: 193155,
        fy26_I: 1.4054,
        fy27_I: 1.5902,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Bhagwati Steelcast Private Limited, Nashik, Maharashtra",
        state: "Maharashtra",
        fy26_t: 105928,
        fy26_I: 0.9918,
        fy27_I: 1.1487,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Guardian Castings Private Limited, Palghar, Maharashtra",
        state: "Maharashtra",
        fy26_t: 168385,
        fy26_I: 0.9702,
        fy27_I: 1.12,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Prakash Ferrous Industries Pvt Ltd, Srikalahasti",
        state: "Andhra Pradesh",
        fy26_t: 223381,
        fy26_I: 0.9031,
        fy27_I: 0.92,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Bhagwati Ferro Metal Private Limited, Malegaon, Nashik",
        state: "Maharashtra",
        fy26_t: 251268,
        fy26_I: 0.7612,
        fy27_I: 0.84,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "German TMX Private Limited (German TMT Private Limited), Viramgam, Ahmedabad",
        state: "Gujarat",
        fy26_t: 83257,
        fy26_I: 1.1436,
        fy27_I: 1.1499,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Matsyodari Steel & Alloy Pvt Ltd, Jalna",
        state: "Maharashtra",
        fy26_t: 89218,
        fy26_I: 1.4744,
        fy27_I: 1.5699,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Metarolls Ispat Pvt Ltd, Jalna",
        state: "Maharashtra",
        fy26_t: 158270,
        fy26_I: 1.5805,
        fy27_I: 1.5899,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "A One Steels India Limited, Gauribidanur",
        state: "Karnataka",
        fy26_t: 163966,
        fy26_I: 0.5854,
        fy27_I: 0.6699,
        fy26_printed: 5,
        fy27_printed: 5
      },
      {
        unit: "Metrolla Steels Pvt Ltd, Pezhakkappilly",
        state: "Kerala",
        fy26_t: 41727,
        fy26_I: 0.9636,
        fy27_I: 1.36,
        fy26_printed: 5,
        fy27_printed: 5
      }
    ]
  };

  // data/renewal_stats.json
  var renewal_stats_default = { held: 75, renewed: 38, lowerPrinted: 4, lowerBand: 5, notListed: 34, after30Jun: 36, withDates: 38, medianDays: 58, gapT: 1192747 };

  // core/extension.js
  var PROV_NOTE = "extended to 30 Jun 2026; final after the FY 2026-27 rating";
  function addExtensions(L, units) {
    return units.map((u, k) => {
      const reg = `GSC25-EXT-${String(k + 1).padStart(2, "0")}`;
      L.addPlant({
        reg,
        of: `FY25-26 ${u.unit.split(",")[0]}`.slice(0, 100),
        name: `${u.unit.split(",")[0]} (TMT bars, FY 2025-26 certificate, extended)`,
        gei: u.fy26_I,
        starPrinted: u.fy26_printed,
        annualOutput: u.fy26_t * 3 / 12,
        pool: true,
        cert: true,
        provisional: PROV_NOTE,
        validFrom: "2026-04-01",
        validTo: "2026-06-30",
        state: u.state,
        stcd: "99",
        gstin: `99-DEMO-EXT-${k + 1}`,
        role: "certified"
      });
      return { reg, u };
    });
  }
  function deliver(L, ext, buyer, t = 1e3, date = "2026-05-15") {
    return ext.map(({ reg, u }) => {
      const lot = L.makeFromPool(reg, "TMT bars", t);
      return { reg, u, inv: L.invoice(lot.id, buyer, t, { hsn: "72142090", date }).inv };
    });
  }
  function settleAll(L, ext) {
    return ext.map(({ reg, u }) => ({ reg, u, lapsed: L.settle(reg, u.fy27_I, { newStar: u.fy27_printed, note: "NISST list as on 30.11.2026" }) }));
  }

  // core/disclose.js
  var canon3 = (o) => JSON.stringify(o, Object.keys(o).sort());
  var hashLot = (L) => sha256(canon3({
    id: L.id,
    producer: L.producer,
    product: L.product,
    t: L.t,
    I: L.I,
    basis: L.basis,
    event: L.event,
    parents: L.parents.map((p) => [p.hash, p.t])
  }));
  var node = (a, b) => sha256("n" + a + b);
  var leaf = (id, h) => sha256("l" + id + h);
  var Log = class {
    constructor() {
      this.ids = [];
      this.hash = /* @__PURE__ */ new Map();
      this.pos = /* @__PURE__ */ new Map();
      this.levels = null;
    }
    sync(L) {
      for (const [id, lot] of L.lots) if (!this.hash.has(id)) {
        this.pos.set(id, this.ids.length);
        this.ids.push(id);
        this.hash.set(id, lot.hash);
      }
      this.levels = null;
      return this;
    }
    build() {
      if (this.levels) return this.levels;
      let lvl = this.ids.map((id) => leaf(id, this.hash.get(id)));
      const levels = [lvl];
      while (lvl.length > 1) {
        const nx = [];
        for (let i = 0; i < lvl.length; i += 2) nx.push(node(lvl[i], lvl[i + 1] ?? lvl[i]));
        levels.push(lvl = nx);
      }
      return this.levels = levels;
    }
    root() {
      const lv = this.build();
      return lv[lv.length - 1][0];
    }
    proof(id) {
      const lv = this.build();
      let i = this.pos.has(id) ? this.pos.get(id) : -1;
      if (i < 0) return null;
      const path = [];
      for (let k = 0; k < lv.length - 1; k++) {
        const sib = i ^ 1;
        path.push([sib < lv[k].length ? lv[k][sib] : lv[k][i], i & 1]);
        i >>= 1;
      }
      return path;
    }
  };
  function checkProof(id, h, proof, root) {
    if (!proof) return false;
    let x = leaf(id, h);
    for (const [s, right] of proof) x = right ? node(s, x) : node(x, s);
    return x === root;
  }
  function disclose(L, log, irn) {
    const rec = L.invoices.get(irn), lots = [], events = /* @__PURE__ */ new Map(), seen = /* @__PURE__ */ new Set();
    const walk = (id) => {
      if (seen.has(id)) return;
      seen.add(id);
      const X = L.lots.get(id);
      if (!X) return;
      lots.push({
        id: X.id,
        producer: X.producer,
        product: X.product,
        t: X.t,
        I: X.I,
        basis: X.basis,
        event: X.event,
        parents: X.parents.map((p) => ({ id: p.id, hash: p.hash, t: p.t })),
        hash: X.hash,
        proof: log.proof(X.id)
      });
      const ev = L.events.get(X.event);
      if (ev && !events.has(ev.id)) events.set(ev.id, {
        id: ev.id,
        kind: ev.kind,
        reg: ev.reg,
        ...ev.boe ? { boe: ev.boe } : {},
        ...ev.doc ? { doc: ev.doc } : {},
        inputs: ev.inputs.map((z) => ({ lot: z.lot, t: z.t })),
        outputs: ev.outputs.map((z) => ({ t: L.lots.get(z.lot)?.t ?? z.t, I: L.lots.get(z.lot)?.I ?? z.I }))
      });
      for (const p of X.parents) walk(p.id);
    };
    walk(rec.lot);
    return { inv: rec.inv, irpSig: rec.sig, lot: rec.lot, lots, events: [...events.values()], root: log.root() };
  }
  function checkBundle(b, gazette, root) {
    const issues = [], by = new Map(b.lots.map((x) => [x.id, x]));
    const it = b.inv.ItemList[0], attr = Object.fromEntries((it.AttribDtls || []).map((a) => [a.Nm, a.Val]));
    if (sha256(canon2(b.inv)) !== b.irpSig) issues.push({ code: "SIG", msg: "invoice differs from the one the IRP signed" });
    if (b.root !== root) issues.push({ code: "ROOT", msg: "bundle built against a different published root" });
    const top = by.get(b.lot);
    if (!top) {
      issues.push({ code: "UNKNOWN", msg: "invoiced lot missing from the bundle" });
      return { ok: false, issues };
    }
    if (attr[ATTR.HASH] !== top.hash) issues.push({ code: "HASH", msg: "invoice lot hash does not match the bundle" });
    if (Math.abs(parseFloat(attr[ATTR.I]) - top.I) > 5e-6) issues.push({ code: "CLAIM", msg: `invoice says ${attr[ATTR.I]}, the chain gives ${top.I.toFixed(6)}` });
    if (Math.abs(parseFloat(it.Qty) - top.t) > 1e-6 * Math.max(1, top.t)) issues.push({ code: "QTY", msg: `invoice says ${it.Qty} t, the record holds ${top.t} t` });
    const und = b.lots.some((x) => x.basis === "import-declared");
    if (attr[ATTR.STAR] !== (und ? UNDECIDED : starText(starOf(top.I)))) issues.push({ code: "STAR", msg: "star on the invoice does not match the chain" });
    for (const X of b.lots) {
      if (hashLot(X) !== X.hash) issues.push({ code: "HASH", msg: `lot ${X.id} does not match its hash` });
      if (!checkProof(X.id, X.hash, X.proof, root)) issues.push({ code: "HASH", msg: `lot ${X.id} is not in the published log as shown` });
      for (const p of X.parents) {
        const P = by.get(p.id);
        if (!P) issues.push({ code: "UNKNOWN", msg: `lot ${X.id} cites ${p.id}, which is not in the record` });
        else if (P.hash !== p.hash) issues.push({ code: "HASH", msg: `parent of ${X.id} does not match` });
      }
    }
    for (const ev of b.events) {
      const g = gazette.get(ev.reg);
      if (ev.kind === "pool") {
        if (!g || !g.pool) issues.push({ code: "ROOT", msg: `${g ? g.name : ev.reg} does not make its own iron` });
        continue;
      }
      if (ev.kind === "import" || ev.kind === "scrap") {
        if (!(ev.boe || ev.doc)) issues.push({ code: ev.kind === "import" ? "BOE" : "SCRAP", msg: `step ${ev.id}: no document named` });
        if (ev.inputs.length) issues.push({ code: ev.kind === "import" ? "BOE" : "SCRAP", msg: `step ${ev.id}: a ${ev.kind} lot cannot have inputs` });
        continue;
      }
      if (ev.kind !== "process") continue;
      const inT = ev.inputs.reduce((s, z) => s + z.t, 0), inC = ev.inputs.reduce((s, z) => s + z.t * (by.get(z.lot)?.I ?? 0), 0);
      const outT = ev.outputs.reduce((s, z) => s + z.t, 0), outC = ev.outputs.reduce((s, z) => s + z.t * z.I, 0);
      if (outT > inT + 1e-6) issues.push({ code: "MASS", msg: `step ${ev.id}: more out than in` });
      if (Math.abs(inC + (g?.gei ?? 0) * outT - outC) > 1e-6 * Math.max(1, outC)) issues.push({ code: "CARBON", msg: `step ${ev.id}: carbon does not add up` });
    }
    return { ok: issues.length === 0, issues };
  }

  // core/gate.js
  var EINV_SUPTYP = /* @__PURE__ */ new Set(["B2B", "SEZWP", "SEZWOP", "EXPWP", "EXPWOP", "DEXP"]);
  var STEEL_HSN = ["72", "7301", "7302", "7303", "7304", "7305", "7306", "7307", "7308", "7325", "7326", "845530"];
  var isSteelHsn = (hsn, list = STEEL_HSN) => list.some((p) => String(hsn).startsWith(p));
  function irpGate(inv, registry, { hsnList = STEEL_HSN } = {}) {
    const sup = inv?.TranDtls?.SupTyp, seller = inv?.SellerDtls?.Gstin, out = [];
    if (!EINV_SUPTYP.has(sup)) return { reported: false, ok: true, issues: [] };
    if (!registry.sellers.has(seller)) return { reported: true, ok: true, issues: [] };
    for (const it of inv.ItemList || []) {
      if (!isSteelHsn(it.HsnCd, hsnList)) continue;
      const a = Object.fromEntries((it.AttribDtls || []).map((z) => [z.Nm, z.Val]));
      const lot = it.BchDtls?.Nm;
      if (!(ATTR.I in a) || !(ATTR.HASH in a) || !lot) {
        out.push({ code: "GATE", msg: `line ${it.SlNo}: steel (HSN ${it.HsnCd}) from a registered seller without carbon fields` });
        continue;
      }
      const rec = registry.lots.get(lot);
      if (!rec) out.push({ code: "GATE", msg: `line ${it.SlNo}: lot ${lot} is not in the published log` });
      else if (rec.seller !== seller) out.push({ code: "GATE", msg: `line ${it.SlNo}: lot ${lot} is recorded as sold by another party` });
    }
    return { reported: true, ok: out.length === 0, issues: out };
  }
  function registryOf(L) {
    const sellers = /* @__PURE__ */ new Set(), lots = /* @__PURE__ */ new Map();
    for (const p of L.plants.values()) if (p.role !== "trader" && p.role !== "buyer") sellers.add(p.gstin);
    for (const x of L.lots.values()) {
      const ev = L.events.get(x.event);
      if (ev?.kind !== "sale") continue;
      lots.set(x.id, { seller: L.plants.get(L.lots.get(x.parents[0].id).owner)?.gstin });
    }
    return { sellers, lots };
  }

  // ../results/scale_550000.json
  var scale_550000_default = {
    invoices: 55e4,
    lots: 11e5,
    recordSeconds: 59.9,
    indexSeconds: 0.88,
    sampleChecked: 1e4,
    sampleOk: 1e4,
    msPerCheck: 0.228,
    fullAuditSeconds: 208.3,
    auditIssues: 0,
    heapMB: 2110,
    node: "v22.23.5",
    note: "one core, this container; timings vary by machine"
  };

  // ../results/mixing.json
  var mixing_default = {
    batches: 500,
    conservedMaxErr: 2276445724844886e-31,
    verifiedSales: 1e3,
    salesTried: 1e3,
    overclaimRefused: 500,
    negativeRefused: 500,
    reuseRefused: 500,
    tries: 500,
    floor: {
      belowRefused: 200,
      atFloorAccepted: 200,
      offAllowsBelow: 200,
      tries: 200
    }
  };

  // ../results/aluminium_chains.json
  var aluminium_chains_default = {
    chains: 12,
    honestPass: 12,
    maxAbsErr: 3552713678800501e-30,
    claimCaught: 12,
    doubleCaught: 12,
    carriedRange: [
      14.6577,
      20.7131
    ],
    ratioRange: [
      10.4,
      17.5
    ],
    rows: [
      {
        rolling: "Hindalco Industries Limited (Taloja)",
        smelter: "Vedanta Ltd, Jharsuguda Smelter II",
        gazette: 1.3386,
        carried: 14.8313,
        ratio: 11.1
      },
      {
        rolling: "Hindalco Industries Limited (Taloja)",
        smelter: "Mahan Aluminium Plant, Singrauli",
        gazette: 1.3386,
        carried: 16.9687,
        ratio: 12.7
      },
      {
        rolling: "Hindalco Industries Limited (Taloja)",
        smelter: "BALCO, Korba",
        gazette: 1.3386,
        carried: 17.0515,
        ratio: 12.7
      },
      {
        rolling: "Hindalco Industries Limited (Taloja)",
        smelter: "Hindalco Hirakud Smelter",
        gazette: 1.3386,
        carried: 20.6145,
        ratio: 15.4
      },
      {
        rolling: "Hirakud FRP Plant, Hindalco Industries Ltd",
        smelter: "Vedanta Ltd, Jharsuguda Smelter II",
        gazette: 1.165,
        carried: 14.6577,
        ratio: 12.6
      },
      {
        rolling: "Hirakud FRP Plant, Hindalco Industries Ltd",
        smelter: "Mahan Aluminium Plant, Singrauli",
        gazette: 1.165,
        carried: 16.7951,
        ratio: 14.4
      },
      {
        rolling: "Hirakud FRP Plant, Hindalco Industries Ltd",
        smelter: "BALCO, Korba",
        gazette: 1.165,
        carried: 16.8779,
        ratio: 14.5
      },
      {
        rolling: "Hirakud FRP Plant, Hindalco Industries Ltd",
        smelter: "Hindalco Hirakud Smelter",
        gazette: 1.165,
        carried: 20.4409,
        ratio: 17.5
      },
      {
        rolling: "Hindalco Industries Limited - Mouda Works",
        smelter: "Vedanta Ltd, Jharsuguda Smelter II",
        gazette: 1.4372,
        carried: 14.9299,
        ratio: 10.4
      },
      {
        rolling: "Hindalco Industries Limited - Mouda Works",
        smelter: "Mahan Aluminium Plant, Singrauli",
        gazette: 1.4372,
        carried: 17.0673,
        ratio: 11.9
      },
      {
        rolling: "Hindalco Industries Limited - Mouda Works",
        smelter: "BALCO, Korba",
        gazette: 1.4372,
        carried: 17.1501,
        ratio: 11.9
      },
      {
        rolling: "Hindalco Industries Limited - Mouda Works",
        smelter: "Hindalco Hirakud Smelter",
        gazette: 1.4372,
        carried: 20.7131,
        ratio: 14.4
      }
    ]
  };

  // ../results/robustness.json
  var robustness_default = {
    draws: 1e4,
    "e=0.05": {
      naive_5star_Mt_p5_p95: [
        23.84,
        23.84
      ],
      confirmable_5star_Mt_p5_p95: [
        0.18,
        0.18
      ],
      confirmable_5star_Mt_max: 0.18,
      flat_processors_5star_max: 0,
      flat_processors_3star_or_better_max: 0,
      draws_with_any_flat_3star: 0,
      missing_carbon_vs_baseline_p5_p95: [
        0.974,
        1.026
      ]
    },
    "e=0.1": {
      naive_5star_Mt_p5_p95: [
        23.66,
        24.41
      ],
      confirmable_5star_Mt_p5_p95: [
        0,
        0.75
      ],
      confirmable_5star_Mt_max: 1.22,
      flat_processors_5star_max: 0,
      flat_processors_3star_or_better_max: 0,
      draws_with_any_flat_3star: 0,
      missing_carbon_vs_baseline_p5_p95: [
        0.947,
        1.052
      ]
    },
    "e=0.2": {
      naive_5star_Mt_p5_p95: [
        23.66,
        24.68
      ],
      confirmable_5star_Mt_p5_p95: [
        0,
        1.02
      ],
      confirmable_5star_Mt_max: 1.59,
      flat_processors_5star_max: 0,
      flat_processors_3star_or_better_max: 1,
      draws_with_any_flat_3star: 1223,
      missing_carbon_vs_baseline_p5_p95: [
        0.897,
        1.104
      ]
    },
    scale_down_needed_for_3star: {
      "JSW Steel Coated Products (Vasind)": 0.256,
      "Tata Steel BSL (Khopoli/Sajgaon)": 0.296,
      "Tata Steel BSL (Sahibabad)": 0.305,
      "JSW Steel Coated Products (Kalmeshwar)": 0.253,
      "JSW Steel Coated Products (Tarapur)": 0.248,
      "Uttam Galva Steels (Khopoli)": 0.14
    },
    baseline: {
      naive_5star_Mt: 23.84,
      confirmable_5star_Mt: 0.18
    }
  };

  // ../results/imports.json
  var imports_default = {
    verified: {
      I: 2.145,
      star: "3-star",
      ok: true
    },
    declared: {
      I: 1.725,
      starField: "undecided: imported input without a verified value",
      ok: true
    },
    mixed: {
      I: 2.1292,
      undecided: true
    },
    cheats: {
      unknownBill: true,
      someoneElsesBill: true,
      overdrawBill: true,
      injectedUnknownBill: true,
      injectedSomeoneElsesBill: true,
      injectedOverdraw: true,
      starOnUndecided: true,
      basisEditedLater: true
    },
    cheatsCaught: 8,
    cheatsTried: 8
  };

  // ../results/scrap.json
  var scrap_default = {
    melt: {
      I: 1.283,
      star: "5-star",
      virginShareOfCharge: 0.273,
      ok: true,
      bundleOk: true
    },
    bundleVerifiedImport: true,
    bundleDeclaredImport: true,
    cheats: {
      noDocument: true,
      someoneElsesDocument: true,
      overDocument: true,
      injectedOverDocument: true,
      injectedNoDocument: true,
      injectedOtherRecipient: true,
      injectedNegativeScrap: true
    },
    cheatsCaught: 7,
    cheatsTried: 7
  };

  // ../results/depth.json
  var depth_default = {
    fanIn: 3,
    rows: [
      {
        tiers: 1,
        lots: 16,
        recordsWalked: 8,
        ok: true,
        I: 2.5218,
        msVerify: 0.59,
        msFullInvoiceCheck: 1.95
      },
      {
        tiers: 2,
        lots: 28,
        recordsWalked: 20,
        ok: true,
        I: 2.6222,
        msVerify: 1.158,
        msFullInvoiceCheck: 1.21
      },
      {
        tiers: 4,
        lots: 52,
        recordsWalked: 44,
        ok: true,
        I: 2.8292,
        msVerify: 2.725,
        msFullInvoiceCheck: 2.67
      },
      {
        tiers: 8,
        lots: 100,
        recordsWalked: 92,
        ok: true,
        I: 3.2685,
        msVerify: 5.364,
        msFullInvoiceCheck: 5.5
      },
      {
        tiers: 16,
        lots: 196,
        recordsWalked: 188,
        ok: true,
        I: 4.2587,
        msVerify: 10.773,
        msFullInvoiceCheck: 10.77
      },
      {
        tiers: 32,
        lots: 388,
        recordsWalked: 380,
        ok: true,
        I: 6.7782,
        msVerify: 21.776,
        msFullInvoiceCheck: 21.59
      },
      {
        tiers: 64,
        lots: 772,
        recordsWalked: 764,
        ok: true,
        I: 14.9852,
        msVerify: 42.643,
        msFullInvoiceCheck: 43.39
      }
    ]
  };

  // ../results/credits.json
  var credits_default = {
    target: 2.1695,
    achieved: 2.05,
    credits: 119500,
    noCredits: 2.05,
    allSold: {
      shadow: 2.1695,
      greenLotT: 2e5,
      greenI: 1.9,
      restI: 2.2369,
      restStar: "not eligible",
      ok: true
    },
    halfSold: 2.1098,
    lateClaim: {
      caught: true,
      issues: 4,
      firstMsg: "Mill sold lot L00002 at 2.050 t/t, but after its earlier green lots and the CCTS credits it sold the rest of its steel must carry 2.170"
    },
    lateWithRoom: {
      leftT: 5e5,
      leftI: 2.289
    },
    fail: 0
  };

  // ../results/yearend.json
  var yearend_default = {
    stock: {
      t: 1e5,
      I: 2.35,
      star: "not eligible",
      flaggedBefore: 1,
      flaggedAfter: 0,
      giI: 2.6237,
      ok: true,
      auditIssues: 0
    },
    fail: 0
  };

  // src/app.js
  var irpKey = makeIrpKey().catch(() => null);
  var curJwt = null;
  var $ = (s) => document.querySelector(s);
  var el = (tag, attrs2 = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs2)) k === "class" ? e.className = v : k === "html" ? e.innerHTML = v : e.setAttribute(k, v);
    for (const k of kids) e.append(k);
    return e;
  };
  var f2 = (x) => x.toFixed(2);
  var f3 = (x) => x.toFixed(3);
  var esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  function strip() {
    const S2 = results_default.hero.steps, total = S2[0].Mt, fig = $("#strip");
    const bar = el("div", { class: "bar" });
    const parts = S2.slice(1);
    const segs = parts.map((p) => {
      const d = el("div", { class: "seg start" });
      d.style.flexGrow = Math.abs(p.Mt);
      bar.append(d);
      return d;
    });
    fig.append(el("div", { class: "total", html: `<b>${total.toFixed(2)} Mt</b> from 17 units whose gazette intensity is under 1.6 t CO2e per tonne` }), bar);
    const keys = el("div", { class: "keys" });
    parts.forEach((p) => keys.append(el("div", { class: `key ${p.kind}`, html: `<b>${Math.abs(p.Mt).toFixed(2)} Mt</b>${esc(p.label)}, ${p.units} unit${p.units > 1 ? "s" : ""}${p.note ? `<small>${esc(p.note)}</small>` : ""}` })));
    fig.append(keys);
    const go = () => parts.forEach((p, i) => setTimeout(() => {
      segs[i].className = `seg ${p.kind}`;
    }, 350 + i * 420));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) parts.forEach((p, i) => segs[i].className = `seg ${p.kind}`);
    else new IntersectionObserver((es, o) => {
      if (es[0].isIntersecting) {
        go();
        o.disconnect();
      }
    }).observe(fig);
  }
  var S = null;
  function opts() {
    const c = $("#certI").value;
    return { certify: c === "none" ? null : +c, yieldF: +$("#yield").value };
  }
  function node2(who, name, I, extra, math) {
    const s = starOf(I);
    return el(
      "div",
      { class: "node" },
      el("div", { class: "who" }, who),
      el("div", { class: "name" }, name),
      el("div", { class: "I", html: `${f3(I)}<span>t CO2e per t</span>` }),
      el("span", { class: `star s${s}` }, extra ?? starText(s)),
      el("div", { class: "math", html: math })
    );
  }
  function runImport(verified) {
    const yieldF = opts().yieldF, T = importChain(plants_default, { verified, yieldF }), { L, galv } = T, G = L.plants.get(galv);
    const flow = $("#flow");
    flow.innerHTML = "";
    const und = !verified;
    const n3 = node2(
      "What the galvanised coil really carries",
      "GI coil sold to the buyer",
      T.gi.I,
      und ? "Undecided" : null,
      `${f3(G.gei)} own + ${yieldF.toFixed(2)} \xD7 ${f3(T.I)} coil = <b>${f3(T.gi.I)}</b>`
    );
    if (und) n3.querySelector(".star").className = "star und";
    flow.append(
      node2(
        "Imported hot-rolled coil",
        "1,000 t on customs bill of entry BE-DEMO-0001",
        T.I,
        verified ? "Foreign figure: verified" : "Foreign figure: declared only",
        `The bill of entry names Khopoli as importer and caps the tonnes. 1.90 t/t is an illustrative figure, not a real supplier's.`
      ),
      node2("Coating line, imports its coil", `${G.name}`, G.gei, "Gazette read alone: 5-star", `What the gazette shows for Khopoli: its own furnaces and power only.`),
      n3
    );
    const v = L.verifyInvoice(T.sale.inv), s = starOf(v.I), vd = $("#verdict");
    const field = T.sale.inv.ItemList[0].AttribDtls.find((a) => a.Nm === ATTR.STAR).Val;
    vd.className = `verdict ${und ? "" : s ? "ok" : "no"}`;
    vd.innerHTML = und ? `<p><b>Buyer's check: the record is consistent at ${f3(v.I)} t/t, and the star is undecided.</b></p>
       <p>The invoice's star field reads "${esc(field)}". The carbon is counted, but no rating rests on a figure nobody checked. A seller writing a star here is refused at purchase.</p>` : `<p><b>Buyer's check: the record is consistent, and this coil is ${starText(s)} at ${f3(v.I)} t/t.</b></p>
       <p>The rating rests on the foreign mill's verified figure, and the record says so. More tonnes than the bill of entry holds, or someone else's bill, are refused.</p>`;
    const j = JSON.stringify(T.sale.inv, null, 2);
    $("#invjson").innerHTML = esc(j).replace(/("(?:BchDtls|AttribDtls|Nm|Val|Irn)")/g, '<span class="hl">$1</span>');
  }
  function runChain() {
    const src = $("#src").value;
    $("#certI").disabled = src !== "dom";
    if (src !== "dom") return runImport(src === "impV");
    S = flatChain(plants_default, opts());
    const { L, mill, galv } = S, M = L.plants.get(mill), G = L.plants.get(galv);
    const yieldF = opts().yieldF;
    const flow = $("#flow");
    flow.innerHTML = "";
    flow.append(
      node2(
        "Steel mill, makes its own iron",
        `${M.name}, Hazira`,
        S.hrGreen.I,
        `Certified lot: ${starText(starOf(S.hrGreen.I))}`,
        `Gazette plant average ${f3(M.gei)}. Every other coil from Hazira now carries <b>${f3(L.shadow(mill))}</b> so the plant total still adds up.`
      ),
      node2(
        "Coating line, buys its coil",
        `${G.name}`,
        G.gei,
        "Gazette read alone: 5-star",
        `What the gazette shows for Khopoli: its own furnaces and power only.`
      ),
      node2(
        "What the galvanised coil really carries",
        "GI coil sold to the buyer",
        S.giG.I,
        null,
        `${f3(G.gei)} own + ${yieldF.toFixed(2)} \xD7 ${f3(S.hrGreen.I)} coil = <b>${f3(S.giG.I)}</b>`
      )
    );
    const v = L.verifyInvoice(S.sale.inv), s = starOf(v.I);
    const vd = $("#verdict");
    vd.className = `verdict ${s ? "ok" : "no"}`;
    vd.innerHTML = `<p><b>Buyer's check: the record is consistent, and this coil is ${starText(s)} at ${f3(v.I)} t/t.</b></p>
    <p>${s ? `It can be bought as ${starText(s)} steel.` : `It cannot be bought as green steel. Rated on Khopoli's gazette number alone, it would have passed as 5-star.`} The check walked ${v.path.length} records back to Hazira's yearly total.</p>`;
    const j = JSON.stringify(S.sale.inv, null, 2);
    $("#invjson").innerHTML = esc(j).replace(/("(?:BchDtls|AttribDtls|Nm|Val|Irn)")/g, '<span class="hl">$1</span>');
  }
  var WORDS = {
    CLAIM: "Number on the invoice differs from the chain",
    STAR: "Star on the invoice differs from the chain",
    MASS: "More tonnes sold than exist",
    POOL: "Mill's lots no longer add up to its verified total",
    HASH: "A record was changed after it was signed",
    SIG: "The invoice no longer matches the signed copy",
    CARBON: "Carbon disappeared inside a plant",
    ROOT: "A unit that makes no iron issued fresh steel",
    UNKNOWN: "A cited input is not in the record",
    YEAR: "Year close: steel missing from the record"
  };
  function attackButtons() {
    const g = $("#attackGrid");
    for (const [k, A] of Object.entries(ATTACKS)) {
      const b = el("button", { "aria-pressed": "false", "data-k": k }, A.label);
      b.addEventListener("click", () => {
        g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", "true");
        runAttack(k);
      });
      g.append(b);
    }
  }
  function runAttack(k) {
    const T = flatChain(plants_default, { certify: 1.5, yieldF: 1.05 }), { L } = T, A = ATTACKS[k];
    const ctx = { buyer: "BUYER-2", mill: T.mill, proc: T.galv };
    if (k === "claim") ctx.lot = T.giP.id;
    if (k === "double") ctx.lot = T.giG.id;
    if (k === "own") ctx.lot = T.s2.lot.id;
    if (["edit", "rewrite", "resign"].includes(k)) ctx.lot = T.hrGreen.id;
    const out = A.run(L, ctx);
    const inv = out.inv || T.sale.inv;
    const v = L.verifyInvoice(inv);
    const year = k === "offledger" ? closeIssues(L).filter((i) => i.msg.startsWith(L.plants.get(T.mill).name)) : [];
    const box = $("#attackOut");
    box.innerHTML = "";
    const claimed = `${inv.ItemList[0].AttribDtls.find((a) => a.Nm === ATTR.STAR).Val} at ${(+inv.ItemList[0].AttribDtls.find((a) => a.Nm === ATTR.I).Val).toFixed(3)} t/t`;
    if (!v.ok) {
      box.append(el("p", { class: "head caught" }, `Caught at purchase. The invoice says ${claimed}; the buyer's check refuses it.`));
      const ul = el("ul");
      v.issues.forEach((i) => ul.append(el("li", { html: `<b>${esc(WORDS[i.code] || i.code)}.</b> ${esc(i.msg)}` })));
      box.append(ul);
    } else if (year.length) {
      box.append(el("p", { class: "head missed" }, `Passes at purchase as ${claimed}. Caught at year close.`));
      box.append(el("p", {}, "Every record is consistent, so the buyer cannot see it. The mill handed out half its year at 1.55 t/t and never put the rest on the record."));
      const ul = el("ul");
      year.forEach((i) => ul.append(el("li", { html: `<b>${WORDS.YEAR}.</b> ${esc(i.msg)}` })));
      box.append(ul);
      const M = L.plants.get(T.mill), q = L.poolOf(T.mill), rest = q.tonnes - q.usedT, R = registryOf(L);
      const bare = (sup) => ({ TranDtls: { SupTyp: sup }, SellerDtls: { Gstin: M.gstin }, ItemList: [{ SlNo: "1", HsnCd: "72085100", Qty: rest }] });
      const g = irpGate(bare("B2B"), R), c = irpGate(bare("B2C"), R);
      box.append(el("p", { class: "hint" }, `Where the hidden ${Math.round(rest).toLocaleString("en-IN")} t could go. On a B2B e-invoice without the carbon fields: ${g.ok ? "passes" : "stopped by the IRP rule we propose, at the invoice"}${g.ok ? "" : ` ("${g.issues[0].msg}")`}. Sold to unregistered buyers (B2C): ${c.reported ? "reported" : "never e-invoiced, so only the year-end output report shows it"}.`));
    } else box.append(el("p", { class: "head" }, "Not caught."));
  }
  var ROLE = {
    flat_processor: "Coats or cold-rolls bought hot-rolled coil",
    flat_processor_stainless: "Finishes bought stainless coil",
    melt_bought_inputs: "Melts bought scrap, DRI or alloys",
    rolling_processor: "Rolls bought billets",
    intermediate_dri: "Makes DRI for a sister plant"
  };
  var FLAT = Object.fromEntries(results_default.flat.filter((r) => r.year === "baseline").map((r) => [r.unit, r]));
  function table() {
    const tb = $("#tbl tbody"), q = $("#q").value.toLowerCase(), rf = $("#roleF").value;
    const rows = plants_default.filter((p) => {
      const buys = p.role && p.role !== "makes_own_iron_or_unclassified";
      if (rf === "buy" && !buys) return false;
      if (rf === "five" && !(p.baseline_gei_tco2e_per_t < THRESH.five)) return false;
      return !q || `${p.name} ${p.district} ${p.state}`.toLowerCase().includes(q);
    });
    tb.innerHTML = "";
    for (const p of rows) {
      const g = p.baseline_gei_tco2e_per_t, s = starOf(g), buys = p.role && p.role !== "makes_own_iron_or_unclassified";
      const fl = FLAT[p.name];
      const allow = (th) => buys ? fl ? f2(th === "three" ? fl.max_input_for_3star : fl.max_input_for_5star) : f2(Math.max(0, (THRESH[th] - g) / 1.05)) : "";
      tb.append(el(
        "tr",
        { class: buys ? "buy" : "" },
        el("td", { html: `${esc(p.name || p.registration)}<small>${esc(p.district || "")}</small>` }),
        el("td", {}, p.state),
        el("td", { class: "n" }, (p.baseline_output_t / 1e6).toFixed(2)),
        el("td", { class: "n" }, f3(g)),
        el("td", { html: `<span class="pill s${s}">${starText(s)}</span>` }),
        el("td", {}, buys ? ROLE[p.role] : "Makes its own iron, or not yet classified"),
        el("td", { class: "n" }, allow("three")),
        el("td", { class: "n" }, allow("five"))
      ));
    }
    $("#count").textContent = `${rows.length} of ${plants_default.length} units`;
  }
  function shadow() {
    const box = $("#shadow"), max = 4.5;
    for (const r of results_default.shadow) {
      const bars = el("div", { class: "bars" });
      const red = el("div", { class: "r" });
      red.style.width = `${r["rest_if_25pct_at_1.6"] / max * 100}%`;
      const g = el("div", { class: "g" });
      g.style.width = `${r.gei / max * 100}%`;
      bars.append(red, g, el("span", { class: "lab" }, `${f2(r.gei)} \u2192 ${f2(r["rest_if_25pct_at_1.6"])}`));
      box.append(el("div", { class: "srow" }, el("div", {}, `${r.name}, ${r.district}`), bars));
    }
    box.append(el("p", { class: "slegend", html: '<i style="background:var(--coil)"></i>Gazette plant average &nbsp; <i style="background:var(--bad)"></i>What the other three quarters must then carry, t CO2e per t' }));
  }
  function evidence() {
    const ev = $("#ev"), B = results_default.bench, F = results_default.fuzz;
    if (F) {
      const t = el("table");
      t.append(el("tr", {}, el("th", {}, "Cheat"), el("th", { class: "n" }, "Caught by audit"), el("th", { class: "n" }, "Caught by the buyer")));
      for (const a of Object.values(F.attacks)) t.append(el("tr", {}, el("td", {}, a.label), el("td", { class: "n" }, `${a.audit}/${a.runs}`), el("td", { class: "n" }, `${a.buyer}/${a.runs}`)));
      ev.append(el(
        "div",
        {},
        el("h3", {}, `${F.honest.runs} random supply networks on real plants`),
        el("p", {}, `${F.honest.lots.toLocaleString()} honest lots and ${F.honest.invoices.toLocaleString()} invoices: ${F.honest.falseAudit} false alarms. Then one cheat per network:`),
        t
      ));
    }
    const t2 = el("table");
    t2.append(el("tr", {}, el("th", { class: "n" }, "Lots"), el("th", { class: "n" }, "Check one invoice, ms"), el("th", { class: "n" }, "Audit everything, s")));
    for (const w of B.wide) t2.append(el("tr", {}, el("td", { class: "n" }, w.lots.toLocaleString()), el("td", { class: "n" }, w.verify_one_invoice_ms), el("td", { class: "n" }, w.full_audit_s)));
    const deep = B.chain.at(-1);
    ev.append(el(
      "div",
      {},
      el("h3", {}, "Speed, in a browser-grade JavaScript engine"),
      t2,
      el("p", {}, `A chain 100 processors deep checks in ${deep.verify_ms} ms. The carbon fields add ${B.invoice_bytes.added} bytes to an e-invoice; the longest value is ${B.invoice_bytes.longest_attr_val} characters, inside the schema's 100.`)
    ));
    const S2 = scale_550000_default, M = mixing_default, A = aluminium_chains_default, R = robustness_default["e=0.1"];
    const t3 = el("table");
    t3.append(el("tr", {}, el("th", {}, "Test"), el("th", {}, "Result")));
    const rows = [
      [`One month of India's steel invoices (${S2.invoices.toLocaleString()})`, `recorded in ${Math.round(S2.recordSeconds)} s; a buyer's check ${S2.msPerCheck} ms; full audit ${(S2.fullAuditSeconds / 60).toFixed(1)} min; ${S2.auditIssues} false alarms; one core`],
      [`Coil from two mills mixed in ${M.batches} coating batches`, `carbon conserved in every batch; overclaims, negative remainders and reused coil each refused ${M.overclaimRefused}/${M.tries}`],
      [`Aluminium rolling, ${A.chains} smelter-to-roller chains, same code`, `${A.honestPass}/${A.chains} honest chains pass; a roller writing its own listed number refused ${A.claimCaught}/${A.chains}`],
      ["Coil imported on a customs bill of entry", `verified foreign value: ${imports_default.verified.star}; declared only: star left undecided; ${imports_default.cheatsCaught}/${imports_default.cheatsTried} bill-of-entry cheats refused`],
      ["Melt shop charged with recorded scrap (self-invoices get an IRN from 1 Jan 2027)", `${f3(scrap_default.melt.I)} t/t, ${starText(starOf(scrap_default.melt.I))}; ${scrap_default.cheatsCaught}/${scrap_default.cheatsTried} scrap-document cheats refused`],
      [`Chain ${depth_default.rows.at(-1).tiers} tiers deep, every step a 3-way mixed batch`, `${depth_default.rows.at(-1).recordsWalked} records walked in ${Math.round(depth_default.rows.at(-1).msFullInvoiceCheck)} ms; cost grows in a straight line`],
      ["Mill also sells its CCTS carbon credits (optional rule, achieved value assumed)", `plain steel goes from ${f3(credits_default.achieved)} to ${f3(credits_default.allSold.shadow)}, so the cut counts once; credits sold after the steel are caught at replay`],
      ["Coil still in the yard at year end", `recorded as the mill's own stock, the year closes clean; it is sold and coated next year at ${f3(yearend_default.stock.giI)}`],
      ["Every gazette number off by up to 10% (10,000 draws)", `no coater reaches 3-star; confirmable 5-star at most ${R.confirmable_5star_Mt_max} Mt; missing carbon moves ${Math.round((1 - R.missing_carbon_vs_baseline_p5_p95[0]) * 100)}% either way`]
    ];
    for (const [k, v] of rows) t3.append(el("tr", {}, el("td", {}, k), el("td", {}, v)));
    ev.append(el("div", {}, el("h3", {}, "Stress tests"), t3, el("p", { class: "source" }, "Scripts: web/scale.mjs, web/test_mixing.mjs, web/test_aluminium.mjs, web/test_imports.mjs, web/test_scrap.mjs, web/bench_depth.mjs, web/test_credits.mjs, web/test_yearend.mjs, robustness.py. Timings from one core of a cloud machine; they vary by machine.")));
  }
  function cbam() {
    const box = $("#cbamRows"), rows = results_default.cbam.filter((r) => r.year === 2026), max = 6.2;
    for (const r of rows) {
      const bar = (v, cls) => {
        const d = el("div", { class: `cb ${cls}` });
        d.style.width = `${v / max * 100}%`;
        d.append(el("span", {}, v.toFixed(2)));
        return d;
      };
      box.append(el(
        "div",
        { class: "crow" },
        el("div", { class: "cname", html: `${esc(r.unit)}<small>coil from a mill at ${f2(r.supplier_gei)} t/t</small>` }),
        el("div", { class: "cbars" }, bar(r.E_precursor_default, "def"), bar(r.E_invoice_carried, "car")),
        el("div", { class: "csave", html: `<b>EUR ${Math.round(r.save_vs_precursor_default_eur_t)}</b> less per tonne` })
      ));
    }
    box.append(el("p", { class: "slegend", html: '<i style="background:var(--line)"></i>Coil at India default value &nbsp; <i style="background:var(--coil)"></i>Coil value carried on the invoice, t CO2e per t of coated steel' }));
  }
  var CERTS = loadCerts(gsc_default);
  var nf = (x) => Math.round(x).toLocaleString("en-IN");
  var DL;
  var lastDraw = null;
  var orderN = 0;
  function deskReset() {
    DL = new Ledger();
    addCertPools(DL, CERTS);
    DL.addPlant(BUYER);
    lastDraw = null;
    orderN = 0;
    $("#orderOut").innerHTML = '<p class="hint">No order yet.</p>';
    $("#cheatOut").innerHTML = "";
    $("#invJ").value = "";
    $("#invOut").innerHTML = "";
    curJwt = null;
    $("#invSig").textContent = "none yet";
    regTable();
  }
  function regTable(drawn = /* @__PURE__ */ new Set()) {
    const fam = $("#oFam").value, tb = $("#regT tbody");
    tb.innerHTML = "";
    for (const c of CERTS.filter((c2) => c2.family === fam).sort((a, b) => a.I - b.I)) {
      const tr = el("tr", drawn.has(c.id) ? { class: "drawn" } : {});
      tr.innerHTML = `<td>${esc(c.unit)}<br><small>${esc(c.state)}</small></td><td>${esc(c.product)}</td><td class="n">${f3(c.I)}</td><td>${starText(c.starCalc)}</td><td class="n">${nf(c.qty)}</td><td class="n">${nf(remaining(DL, c.id))}</td>`;
      tb.append(tr);
    }
  }
  function deskOrder() {
    const o = placeOrder(DL, CERTS, {
      family: $("#oFam").value,
      minStar: +$("#oStar").value,
      tonnes: +$("#oT").value,
      state: $("#oState").value || null,
      buyer: BUYER.reg,
      maxPerSupplier: +$("#oMax").value || Infinity
    });
    orderN++;
    const out = $("#orderOut");
    out.innerHTML = "";
    if (!o.lines.length) {
      out.append(el("p", { class: "sum" }, "Nothing left on the register at that star for this product."));
      regTable();
      return;
    }
    out.append(el("p", { class: "sum" }, `Order ${orderN}: ${nf(o.filled)} t from ${o.lines.length} certificate${o.lines.length > 1 ? "s" : ""}, average ${f3(o.I)} t/t` + (o.short > 0 ? `. ${nf(o.short)} t could not be filled.` : ".")));
    const X = DL.index();
    const t = el("table");
    t.innerHTML = '<thead><tr><th>Supplier</th><th class="n">Tonnes</th><th class="n">t/t</th><th>Star</th><th>Invoice IRN</th><th>Buyer check</th></tr></thead>';
    const tb = el("tbody");
    for (const l of o.lines) {
      const v = DL.verifyInvoice(l.inv, X);
      const tr = el("tr");
      tr.innerHTML = `<td>${esc(l.cert.unit)}<br><small>${esc(l.cert.id)}</small></td><td class="n">${nf(l.t)}</td><td class="n">${f3(l.cert.I)}</td><td>${starText(l.cert.starCalc)}</td><td><code>${l.irn.slice(0, 12)}</code></td><td class="${v.ok ? "ok" : "bad"}">${v.ok ? "Passes" : esc(v.issues[0].msg)}</td>`;
      tb.append(tr);
    }
    t.append(tb);
    out.append(el("div", { class: "tablewrap short" }, t));
    lastDraw = o.lines[o.lines.length - 1].cert;
    $("#invJ").value = JSON.stringify(o.lines[0].inv, null, 2);
    $("#invOut").innerHTML = "";
    curJwt = null;
    $("#invSig").textContent = "signing...";
    const inv0 = o.lines[0].inv;
    irpKey.then((k) => k ? signInvoice(k, inv0) : null).then((j) => {
      curJwt = j;
      $("#invSig").textContent = j ? j.slice(0, 40) + "... (" + j.length + " characters)" : "not available in this browser";
    });
    regTable(new Set(o.lines.map((l) => l.cert.id)));
  }
  function deskCheat() {
    const box = $("#cheatOut");
    box.innerHTML = "";
    if (!lastDraw) {
      box.append(el("p", { class: "hint" }, "Place an order first."));
      return;
    }
    const c = lastDraw, q = DL.poolOf(c.id), t = remaining(DL, c.id) + 5e3;
    const ev = { n: ++DL.evN, id: DL.id("EV"), kind: "pool", reg: c.id, ownC: c.I * t, inputs: [], outputs: [] };
    q.usedT += t;
    q.usedC += c.I * t;
    const lot = DL._lot({ id: DL.id("L"), producer: c.id, owner: c.id, product: c.product, t, I: c.I, basis: "pool-shadow", event: ev.id, parents: [] });
    ev.outputs.push({ lot: lot.id, t, I: c.I });
    DL.events.set(ev.id, ev);
    const s = DL.invoice(lot.id, BUYER.reg, t);
    const v = DL.verifyInvoice(s.inv);
    box.append(el("p", { class: "sum" }, `${c.unit} invoices ${nf(t)} t of ${c.product} as ${starText(c.starCalc)}.`));
    box.append(el("p", { class: v.ok ? "ok" : "bad" }, v.ok ? "The buyer check passes." : "The buyer check refuses it:"));
    const ul = el("ul");
    v.issues.forEach((i) => ul.append(el("li", {}, i.msg)));
    box.append(ul);
    box.append(el("p", { class: "hint" }, "Start the register again to clear this."));
    regTable(/* @__PURE__ */ new Set([c.id]));
  }
  async function invCheck() {
    const box = $("#invOut");
    box.innerHTML = "";
    let inv;
    try {
      inv = JSON.parse($("#invJ").value);
    } catch (e) {
      box.append(el("p", { class: "bad" }, "That is not valid JSON, so no buyer system would accept it."));
      box.dataset.done = "1";
      return;
    }
    if (!inv || !inv.ItemList || !inv.ItemList[0]) {
      box.append(el("p", { class: "bad" }, "There is no item line in this invoice."));
      box.dataset.done = "1";
      return;
    }
    const k = await irpKey;
    if (k && curJwt) {
      const s = await verifySigned(k, curJwt);
      const d = s.valid ? diffFields(s.data, inv) : [];
      if (!s.valid) box.append(el("p", { class: "bad" }, "The IRP signature itself does not verify."));
      else if (d.length) {
        box.append(el("p", { class: "bad" }, "The IRP signature (RS256) is valid, but it covers a different invoice from this one:"));
        const ul = el("ul");
        d.forEach((x) => ul.append(el("li", {}, `${x.path}: signed ${JSON.stringify(x.signed)}, shown ${JSON.stringify(x.shown)}`)));
        box.append(ul);
      } else box.append(el("p", { class: "ok" }, "IRP signature (RS256, test key) verifies and covers exactly this invoice."));
    }
    const v = DL.verifyInvoice(inv);
    box.append(el("p", { class: v.ok ? "ok" : "bad" }, v.ok ? `Passes. ${v.path.length} lot${v.path.length > 1 ? "s" : ""} traced back to the certificate, ${f3(v.I)} t/t, ${starText(v.star)}.` : "The buyer check refuses it:"));
    if (!v.ok) {
      const ul = el("ul");
      v.issues.forEach((i) => ul.append(el("li", {}, i.msg)));
      box.append(ul);
    }
    if (DL.invoices.has(inv.Irn)) {
      const log = new Log().sync(DL), b = disclose(DL, log, inv.Irn);
      b.inv = inv;
      const G = new Map([...DL.plants].map(([k2, p]) => [k2, { gei: p.gei, pool: !!p.pool, name: p.name }]));
      const cb = checkBundle(b, G, log.root()), kb = (JSON.stringify(b).length / 1024).toFixed(1);
      const who = [...new Set(b.lots.map((x) => DL.plants.get(x.producer)?.name || x.producer))].join(", ");
      box.append(el("p", { class: "hint", id: "invBundle" }, `What this buyer is handed: ${b.lots.length} of the ${nf(DL.lots.size)} records in the registry (${kb} KB), each with a proof against the root the registry publishes. It names ${who} and no other buyer. With only that, the buyer's own check ${cb.ok ? "passes" : "refuses it (" + [...new Set(cb.issues.map((i) => i.code))].join(", ") + ")"}. The certificate cap and double sales are checked by the registry, which holds every record.`));
    }
    box.dataset.done = "1";
  }
  function desk() {
    const fams = [...new Set(CERTS.map((c) => c.family))], famT = Object.fromEntries(fams.map((f) => [f, CERTS.filter((c) => c.family === f).reduce((s, c) => s + c.qty, 0)]));
    fams.sort((a, b) => famT[b] - famT[a]);
    for (const f of fams) $("#oFam").append(el("option", { value: f }, `${f} (${(famT[f] / 1e6).toFixed(2)} Mt certified)`));
    $("#oState").append(el("option", { value: "" }, "Anywhere"));
    for (const st of [...new Set(CERTS.map((c) => c.state))].sort()) $("#oState").append(el("option", { value: st }, st));
    $("#oState").value = "Maharashtra";
    const tot = CERTS.reduce((s, c) => s + c.qty, 0), holders = new Set(CERTS.map((c) => c.unit)).size;
    $("#regN").textContent = `${CERTS.length} product certificates from ${holders} producers, ${(tot / 1e6).toFixed(1)} million tonnes`;
    const R = results_default.certs;
    $("#regNote").innerHTML = esc(`Intensity is read from the list's greenness level: I = 2.2 x (1 - greenness/100), which reproduces every star on the list except one row at exactly 2.0 t/t. ${(famT["TMT bars"] / tot * 100).toFixed(0)}% of certified tonnes are TMT bars for construction. Flat steel, the product the CBAM section above is about, has one certified producer, and its three quantities (400,000, 400,000 and 200,000 t) are the only round figures on the list. Stress test: ${R.runs} runs of ${R.orders / R.runs} random orders each, ${nf(R.invoices)} invoices, ${R.falseAlarms} false alarms; selling past a cap, claiming a better number than the certificate and reselling the same tonnes were each caught ${R.oversell}/${R.runs}, ${R.underclaim}/${R.runs} and ${R.resold}/${R.runs}. Source: nisst.org, Green Steel Certificates issued, FY 2026-27, as on 30.11.2026. Lots and buyers are illustrative; the certificates are real.`);
    $("#oFam").addEventListener("change", () => regTable());
    $("#oGo").addEventListener("click", deskOrder);
    $("#oReset").addEventListener("click", deskReset);
    $("#oCheat").addEventListener("click", deskCheat);
    $("#invGo").addEventListener("click", () => {
      $("#invOut").dataset.done = "";
      invCheck();
    });
    deskReset();
  }
  var AL;
  var AB;
  var VERD = { green: "Accept as green", ordinary: "Accept, not green", reject: "Reject" };
  function accReset() {
    AL = new Ledger();
    addCertPools(AL, CERTS);
    AL.addPlant(BUYER);
    AL.addPlant(BUYER2);
    AB = demoBatch(AL, CERTS, BUYER, BUYER2);
    $("#aOut").innerHTML = `<p class="hint">${AB.batch.length} invoices are waiting for the project at a 26% green share, 3-star or better.</p>`;
    $("#aFill").disabled = true;
    delete $("#aOut").dataset.done;
    ARet = null;
    $("#aRet").disabled = false;
  }
  function accRun() {
    const r = acceptBatch(AL, AB.batch, { gstin: BUYER.gstin, claimed: AB.claimed, share: 0.26, minStar: 3 });
    const out = $("#aOut");
    out.innerHTML = "";
    const pc = (x) => (x * 100).toFixed(1) + "%";
    out.append(el("p", { class: "sum" }, r.meets ? `The project meets the share: ${nf(r.greenT)} t of ${nf(r.totalT)} t checked green, ${pc(r.shareNow)}.` : `The project is ${nf(r.needT)} t of green steel short: ${nf(r.greenT)} t of ${nf(r.totalT)} t checked green, ${pc(r.shareNow)}.`));
    out.append(el("p", {}, `Counting the claims on paper gives ${nf(r.naive.greenT)} t of ${nf(r.naive.totalT)} t, ${pc(r.naive.share)}, which would pass.`));
    const tn = tierCheck(r, void 0, "nested"), ts = tierCheck(r, void 0, "separate");
    const short = (tc) => tc.tiers.filter((x) => x.needT > 0).map((x) => `${nf(x.needT)} t of ${x.star}-star or better`).join(" and ");
    out.append(el("p", { id: "aTier" }, tn.meets === ts.meets ? `The split reported for the Ministry's draft (20% 3-star, 5% 4-star, 1% 5-star) gives the same answer under both readings: ${tn.meets ? "it passes" : "short " + short(ts)}.` : `The split reported for the Ministry's draft (20% 3-star, 5% 4-star, 1% 5-star) decides this batch by a detail it does not state. If a 5-star tonne counts toward every tier it meets, the batch ${tn.meets ? "passes" : "is short " + short(tn)}; if each tonne counts once, it ${ts.meets ? "passes" : "is short " + short(ts)}.`));
    const t = el("table");
    t.innerHTML = '<thead><tr><th>Supplier</th><th class="n">Tonnes</th><th>Claims</th><th>Decision</th><th>Why</th></tr></thead>';
    const tb = el("tbody");
    for (const x of r.rows) {
      const tr = el("tr");
      tr.innerHTML = `<td>${esc(x.seller)}<br><small><code>${esc(String(x.irn).slice(0, 12))}</code></small></td><td class="n">${nf(x.t)}</td><td>${esc(x.claim)}</td><td class="${x.verdict === "reject" ? "bad" : x.verdict === "green" ? "ok" : ""}">${VERD[x.verdict]}</td><td>${esc(x.why)}</td>`;
      tb.append(tr);
    }
    t.append(tb);
    out.append(el("div", { class: "tablewrap short" }, t));
    if (ARet) out.append(el("p", { id: "aRetNote" }, `${ARet.seller} took back 400 t on credit note ${ARet.crn}. The project now counts that invoice at its quantity minus the 400 t, the credit note is refused as a delivery, and the 400 t go back to ${ARet.seller} at the same intensity without freeing any tonnes on its certificate, so they cannot be invoiced as green a second time.`));
    $("#aFill").disabled = r.meets;
    $("#aFill").dataset.need = r.needT;
    out.dataset.done = "1";
  }
  var ARet = null;
  function accReturn() {
    if (ARet) return;
    const first = AB.batch.find((i) => (i.ItemList[0].AttribDtls || []).length && AL.invoices.has(i.Irn));
    if (!first) return;
    const { doc } = creditNote(AL, first.Irn, 400, { why: "quality rejection" });
    ARet = { seller: first.SellerDtls.LglNm || first.SellerDtls.Gstin, irn: first.Irn, crn: doc.DocDtls.No };
    AB.batch.push(doc);
    $("#aRet").disabled = true;
    accRun();
  }
  function accFill() {
    const need = +$("#aFill").dataset.need;
    if (!need) return;
    const o = placeOrder(AL, CERTS, { family: "TMT bars", minStar: 3, tonnes: need, state: "Maharashtra", buyer: BUYER.reg, maxPerSupplier: Infinity });
    const ord = [...AB.batch].reverse().find((i) => !(i.ItemList[0].AttribDtls || []).length);
    if (ord) ord.ItemList[0].Qty = Math.max(0, ord.ItemList[0].Qty - o.filled);
    AB.batch.push(...o.lines.map((l) => l.inv));
    accRun();
  }
  function accept() {
    $("#aGo").addEventListener("click", accRun);
    $("#aReset").addEventListener("click", accReset);
    $("#aFill").addEventListener("click", accFill);
    $("#aRet").addEventListener("click", accReturn);
    accReset();
  }
  var XL;
  var XE;
  var XD;
  var XS = false;
  var XPICK = ["Geetai", "MS Metals", "German Green", "Bhagyalaxmi", "Gajkesari", "Rathi"];
  function extReset() {
    XL = new Ledger();
    XL.addPlant(BUYER);
    XE = addExtensions(XL, XPICK.map((k) => renewal_tmt_default.units.find((u) => u.unit.startsWith(k))));
    XD = deliver(XL, XE, BUYER.reg, 1e3);
    XS = false;
    extShow(false);
    $("#xRule").disabled = false;
    $("#xLate").disabled = false;
  }
  function extShow(settled) {
    const r = acceptBatch(XL, XD.map((x) => x.inv), { gstin: BUYER.gstin, share: 0.26, minStar: 3 });
    const out = $("#xOut");
    out.innerHTML = "";
    out.append(el("p", { class: "sum" }, settled ? `After the rating: ${nf(r.greenT)} t of the ${nf(r.totalT)} t delivered still counts as certified green. ${nf(r.totalT - r.greenT)} t lost its certificate after the project had already accepted it.` : `Delivered in April to June 2026: all ${nf(r.totalT)} t passes today, on certificates extended until the next rating. Every invoice says so in a field of its own.`));
    const t = el("table");
    t.innerHTML = '<thead><tr><th>Supplier (real certificate)</th><th class="n">Certificate for FY 2025-26</th><th class="n">Certificate for FY 2026-27</th><th>Decision</th><th>Why</th></tr></thead>';
    const tb = el("tbody");
    r.rows.forEach((x, i) => {
      const u = XD[i].u, tr = el("tr");
      tr.innerHTML = `<td>${esc(u.unit.split(",")[0])}</td><td class="n">${u.fy26_printed}-star, ${u.fy26_I.toFixed(3)}</td><td class="n">${settled ? `${u.fy27_printed}-star, ${u.fy27_I.toFixed(3)}` : "not rated yet"}</td><td class="${x.lapsed ? "bad" : x.verdict === "green" ? "ok" : ""}">${x.lapsed ? "No longer green" : VERD[x.verdict]}</td><td>${esc(x.why)}</td>`;
      tb.append(tr);
    });
    t.append(tb);
    out.append(el("div", { class: "tablewrap short" }, t));
    out.dataset.done = settled ? "2" : "1";
  }
  function extRule() {
    settleAll(XL, XE);
    XS = true;
    extShow(true);
    $("#xRule").disabled = true;
  }
  function extLate() {
    const k = XE.findIndex((x) => x.u.unit.startsWith("Rathi"));
    XD.push(...deliver(XL, [XE[k]], BUYER.reg, 1e3, "2026-08-10"));
    extShow(XS);
    $("#xLate").disabled = true;
  }
  function extension() {
    $("#xRule").addEventListener("click", extRule);
    $("#xLate").addEventListener("click", extLate);
    $("#xReset").addEventListener("click", extReset);
    const S2 = renewal_stats_default;
    $("#xNote").textContent = `Across the whole register: of ${S2.held} FY 2025-26 holders with tonnes, ${S2.renewed} were renewed with tonnes by 30 Nov 2026; ${S2.lowerPrinted} of those dropped a printed star in the same product (${S2.lowerBand} by the gazette bands), and ${S2.notListed} were not on the new list at all. ${S2.after30Jun} of ${S2.withDates} renewals were issued after 30 June, a median ${S2.medianDays} days after the extension window closed. Stars and intensities are from the NISST lists as on 31.03.2026 and 30.11.2026 (TMT bar rows); deliveries and the project are illustrative. Gajkesari's new row sits at 9.09% greenness, exactly 2.0 t/t: the register prints 4-star there and 3-star for Bhagyalaxmi at the same value, while the gazette band for 4-star is "below 2.0". We follow the printed star. Each certificate rates the year before it is issued: the one certificate we read in full (Ambica Steel Unit-2, No. GS0050/01) covers FY 2024-25 output, was issued 3 Dec 2025 and is valid to 31 Mar 2026. Across the 30.11.2026 list, the star a buyer sees describes steel made, at the middle of each certificate's window, a median of about 14 months earlier. The gazette text does not say whether a certificate issued in August covers steel made in July; at last year's output those gaps hold about ${(S2.gapT / 1e6).toFixed(1)} Mt across the ${S2.after30Jun} units. The ledger writes each certificate's window into the invoice and checks the sale date against it, so the buyer sees which rule was applied.`;
    extReset();
  }
  strip();
  cbam();
  desk();
  accept();
  extension();
  attackButtons();
  runChain();
  table();
  shadow();
  evidence();
  $("#run").addEventListener("click", runChain);
  $("#certI").addEventListener("change", runChain);
  $("#src").addEventListener("change", runChain);
  $("#yield").addEventListener("change", runChain);
  $("#q").addEventListener("input", table);
  $("#roleF").addEventListener("change", table);
})();
