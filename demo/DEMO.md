# The 5-minute demo, with the screens

Four browser windows, side by side if the screen allows:

| Window | URL | Who it stands for |
|---|---|---|
| Registry | http://localhost:7000 | the public registry (keeps only hashes) |
| Mill | http://localhost:7101 | AM/NS India, Hazira |
| Coater | http://localhost:7103 | Uttam Galva Steels, Khopoli |
| EU importer | http://localhost:7200 | the importer in the EU |

JSW Vijayanagar (the second mill) runs at http://localhost:7102 and only needs to be open if someone asks.

## Before the audience arrives

```
bash demo/up.sh --fresh     # new ledger: keys, registry, nodes, bridges, EU checker; mills draw 1,000 t and 2,000 t
```

Open the four windows. Each screen opens on its first tab; a tab's name in the URL (for example `#plan`) opens that tab directly.

## 1. Plan and buy coil (coater, 60 s)

Coater → **Plan and buy** → leave 1000 t and 2026 → **Collect quotes and plan**.

- Point at the table: the two mills are *Proven* (hover to see the registry checked each claim proof in a few ms); the cheaper trader coil has *No ledger*.
- Point at the two bars: the plan costs about Rs 158 lakh less than the cheapest coil, because CBAM is €65/t on the proven figure against €245/t on India's default.
- Registry window → **Quote checks** tab shows the two claim checks that just happened.

Coater → **Send purchase orders**. Each mill's ERP raises a GST e-invoice; the bridges turn them into sales.

- Registry → **Decisions**: two new *Sale* rows appear, each "2 lot hashes". Hover *Kept*: only positions and a tree root.
- Coater → **Book**: 1,000 t and 50 t of HR coil arrive within about 2 seconds.

## 2. Galvanise (coater, 30 s)

Coater → **Galvanise** → tick both HR lots → **Process and prove**. The chip runs while the proof is made (about 1 to 3 s), then turns green. **Book** shows 1,000 t GI coil at about 2.57 t CO2/t.

## 3. Declare for export (coater, 30 s)

Coater → **Declare** → pick the GI lot → **Declare and prove**. The file appears under *Files for the EU importer*; click **Download**.

## 4. The EU importer checks it (60 s)

EU importer → drop the downloaded file on the page (or **Choose a file**).

- The four checks turn green one by one; big green tick.
- **CBAM cost**: €65/t proven against €245/t default on 1,000 t.
- **What you can see**: CN code, tonnes, intensity, shipping bill, exporter. No mill, no price, no volumes.

Now open the file in a text editor, change `"declaredIntensity"` to `1.5`, save, and drop it again: red cross, "Figures in the file are the ones the proof covers" fails.

## 5. Try to cheat (coater, 45 s)

Coater → **Rule tests**:

- **Declare the same lot twice** → *Refused by the registry: Already spent*. The registry window shows the refused row in rust.
- **Sell more than the lot holds** → *Refused by the rules*: no proof can be made, nothing reaches the registry.

## 6. Crash the registry (45 s)

```
bash demo/kill.sh registry
```

- The coater's pill turns to *Registry offline*. The registry window stops answering.
- Coater → **Declare** or **Galvanise** still works: the chip stays on *queued for the registry* in **Proofs**.

```
bash demo/up.sh
```

- The registry replays its log (hover its *Online since* pill for the replay time), the queued proofs go through, the chips turn green.

## After the demo

```
bash demo/down.sh
```

## Rebuilding the screens

The screens are React, built with esbuild into `registry/public`, `node/public` and `eu-checker/public`; the built files are committed, so the demo needs no build step. After editing anything under `ui/src`:

```
npm run ui
```
