"""EU CBAM cost model for iron and steel (definitive period, from 2026).

Every number here comes from a public source, listed in PARAM_SOURCES. Anything that is
our own modelling choice is marked ASSUMPTION and is swept in the sensitivity experiments.
"""
from dataclasses import dataclass, field

# India default value, hot-rolled flat products (CN 7208), direct emissions, tCO2e/t.
# Commission Implementing Regulation (EU) 2025/2621, Annex I (India table).
INDIA_DEFAULT_HR_DIRECT = 4.28

# Mark-up applied to default values: 10% in 2026, 20% in 2027, 30% from 2028.
DEFAULT_MARKUP = {2026: 0.10, 2027: 0.20}
DEFAULT_MARKUP_LATER = 0.30

# CBAM benchmarks for hot-rolled coil, tCO2e/t (Commission Implementing Regulation (EU) 2025/2620,
# as reported by Fastmarkets / Eurometal, 10 Dec 2025).
BENCHMARK = {"BF-BOF": 1.370, "DRI-EAF": 0.481, "Scrap-EAF": 0.072}

# Share of the benchmark still covered by free allocation (CBAM adjustment), Regulation (EU) 2023/956
# Art. 31 with the EU ETS phase-out (Directive 2003/87/EC as amended by 2023/959).
FREE_ALLOC_SHARE = {2026: 0.975, 2027: 0.95, 2028: 0.90, 2029: 0.775, 2030: 0.515,
                    2031: 0.39, 2032: 0.265, 2033: 0.14, 2034: 0.0}

# CBAM certificate price, EUR/tCO2e: first two quarterly prices of 2026 (75.36 and 75.28, Fastmarkets).
PRICE_2026 = 75.32

PARAM_SOURCES = {
    "INDIA_DEFAULT_HR_DIRECT": "Implementing Regulation (EU) 2025/2621 Annex I, India, CN 7208: 4.28 tCO2e/t direct",
    "DEFAULT_MARKUP": "Reg. (EU) 2025/2621: +10% 2026, +20% 2027, +30% from 2028",
    "BENCHMARK": "Implementing Regulation (EU) 2025/2620, hot-rolled coil: BF-BOF 1.370, DRI-EAF 0.481, scrap-EAF 0.072",
    "FREE_ALLOC_SHARE": "Reg. (EU) 2023/956 Art. 31 with ETS free allocation phase-out: 97.5% (2026) to 0% (2034)",
    "ARTICLE9": "Implementing Regulation (EU) 2026/2498 (adopted 5 Nov 2026, applies to 2026 emissions): carbon price effectively paid abroad cuts CBAM certificates pro rata; emissions below an intensity baseline count as rebated (Annex I, section 5)",
    "CCTS_PRICE": "No CCTS certificate had traded by Dec 2026 (first trades expected Q1 2027); analyst range Rs 400 to 1,200/tCO2e, about EUR 4 to 12 at the ECB rate of 100.75 INR/EUR (7 Dec 2026). Swept.",
    "PRICE_2026": "Average of the first two 2026 quarterly CBAM certificate prices (EUR 75.36, 75.28)",
}


@dataclass
class Scenario:
    year: int = 2026
    price: float = PRICE_2026                  # EUR per certificate
    direct_share: float = 0.90                 # ASSUMPTION: direct share of CCTS GEI (CCTS counts grid electricity, CBAM steel counts direct only)
    default_benchmark: str = "BF-BOF"          # ASSUMPTION: benchmark applied when default values are declared
    audit_fee: float = 15000.0                 # ASSUMPTION: EUR per installation-year (vendor quotes EUR 5k to 25k)
    default_direct: float = INDIA_DEFAULT_HR_DIRECT
    ccts_price: float = 0.0                    # EUR per tCO2e paid for CCTS certificates (no market price yet, swept)
    default_carbon_price: float = 0.0          # EUR per tCO2e, Commission default carbon price for India (not yet published)
    extra: dict = field(default_factory=dict)

    @property
    def markup(self):
        return DEFAULT_MARKUP.get(self.year, DEFAULT_MARKUP_LATER)

    @property
    def free_share(self):
        return FREE_ALLOC_SHARE[min(max(self.year, 2026), 2034)]

    def default_cost_per_t(self):
        """EUR per tonne owed when the default value is declared."""
        e = self.default_direct * (1 + self.markup)
        b = BENCHMARK[self.default_benchmark] * self.free_share
        ded = e * self.default_carbon_price / self.price if self.price > 0 else 0.0
        return self.price * max(0.0, e - b - ded)

    def article9_deduction_t(self, gei, target):
        """Certificates (tCO2e per tonne of steel) cancelled by the CCTS price, Reg. (EU) 2026/2498.

        CCTS charges only emissions above the plant's intensity target; emissions below it are rebated.
        Effective price per tonne of covered emissions = ccts_price * max(0, gei - target) / gei.
        It applies to the declared direct embedded emissions (direct_share * gei), converted at the EU price.
        """
        if target is None or gei <= 0 or self.price <= 0 or self.ccts_price <= 0:
            return 0.0
        p_eff = self.ccts_price * max(0.0, gei - target) / gei
        return self.direct_share * gei * p_eff / self.price

    def verified_cost_per_t(self, gei, route, target=None):
        """EUR per tonne owed with verified actual emissions. gei = CCTS GEI (tCO2e/t)."""
        e = self.direct_share * gei
        b = BENCHMARK[route] * self.free_share
        return self.price * max(0.0, e - b - self.article9_deduction_t(gei, target))
