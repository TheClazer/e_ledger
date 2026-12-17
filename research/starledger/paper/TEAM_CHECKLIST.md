# StarLedger paper draft: what the team must fill in or check

Files here:
- starledger_paper.pdf: a draft render to read (made without LaTeX, so the layout is approximate).
- starledger_paper_overleaf.zip: the editable IEEE source. Upload it to Overleaf as a new project and compile; it uses IEEEtran, graphicx, amsmath, booktabs and hyperref.
- content.py and build_paper.py: the text, and the script that writes both the .tex and the PDF. If you edit the text in Python, run `python3 build_paper.py`. Citations are renumbered in order of first use. If you edit in Overleaf, keep that copy as the master from then on.

## Done (16 Dec)
- Authors: Rayyan, Mohith, Prajwal, Tentan, Sanjana. Guide: Dr. K. N. Subramanya, Principal, RVCE. No contact line, no placeholders left in the text.
- Reference details filled from the sources themselves: CEEW (K. Shetty, D. Yadav), Mundane et al. (all six authors, DOI), Jain et al. (all four authors), CPCB circular file number, CBIC Notification 60/2020 for the e-invoice schema. The CEEW 24 Mt figure is cited to the same CEEW article. DGFT SION C-469 named in the text.
- Code and demo: the paper says "available from the authors on request". Swap in a public link if you publish one.

## Check before anyone submits
- Aluminium sentence (Section III) says its values come from a third-party extraction. Check them against the official G.S.R. 25(E) PDF, or cut the sentence.
7. Spot-check 10 rows of data/ against the CCTS steel gazette PDF (draft G.S.R. 517(E), 26 Jun 2026).
8. Timings (0.8 ms, 45 ms, 60 s, 208 s) come from one cloud machine. Rerun `bash reproduce.sh` and `node --max-old-space-size=8000 web/scale.mjs` on your own laptop and update them if they differ.
9. Novelty: no Indian or WIPO patent search was done. Section II says plainly what is not new. Keep it that way. Do not widen the claim.
10. Journal choice: see PAPER_AND_CLAIM_NOTES.md. Check the current quartile on Scimago before you submit.

## Things that are true but easy to get wrong when presenting
- The steel targets are a draft rule. The procurement tiers are reported drafts, not notified.
- The IRP-side rule and the credits rule are proposals. They are not current law.
- 22 to 28 Mt is carbon missing from buyers' purchase claims, not from India's inventory.
- The demo signs with a test key. Only NIC holds the real one.
