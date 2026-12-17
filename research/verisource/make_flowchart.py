import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
steps = [("Public data", "CCTS gazette: 255 plants\nEU CBAM rules 2025/2620, 2025/2621"),
         ("Clean and label", "226 study plants, route,\nflag checks, sources"),
         ("Cost model", "Verified vs default cost per tonne,\n2026 to 2034"),
         ("Belief model", "Bayesian prediction of intensity\nfrom state, type, size"),
         ("Audit planner", "Pick next audit by value of\ninformation, update belief"),
         ("Sourcing optimiser", "Buy Q tonnes at least\nCBAM cost plus audit fees"),
         ("Evaluation", "Score vs real held-out intensities,\n6 baselines, 100 pools"),
         ("Outputs", "Plan, cost map, demo app,\npaper figures")]
fig, ax = plt.subplots(figsize=(6.5, 9)); ax.axis("off")
for i, (t, d) in enumerate(steps):
    y = 1 - i * 0.123
    ax.add_patch(FancyBboxPatch((0.15, y - 0.085), 0.7, 0.085, boxstyle="round,pad=0.01", fc="#e8f0fb", ec="#1f4e79", lw=1.2, transform=ax.transAxes))
    ax.text(0.5, y - 0.03, t, ha="center", va="center", fontsize=11, weight="bold", transform=ax.transAxes)
    ax.text(0.5, y - 0.064, d, ha="center", va="center", fontsize=8.5, transform=ax.transAxes)
    if i < len(steps) - 1:
        ax.annotate("", xy=(0.5, y - 0.123 + 0.002), xytext=(0.5, y - 0.088), xycoords="axes fraction", arrowprops=dict(arrowstyle="->", lw=1.3))
ax.annotate("", xy=(0.86, 1 - 3 * 0.123 - 0.04), xytext=(0.86, 1 - 4 * 0.123 - 0.04), xycoords="axes fraction",
            arrowprops=dict(arrowstyle="->", lw=1, ls="--", connectionstyle="arc3,rad=-0.6"))
ax.text(0.93, 1 - 3.5 * 0.123 - 0.04, "audit result\nupdates belief", fontsize=7.5, va="center", transform=ax.transAxes)
ax.set_title("VeriSource method flow", fontsize=13)
fig.savefig("figures/fig_flowchart.png", dpi=200, bbox_inches="tight")
