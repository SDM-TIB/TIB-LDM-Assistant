# Figure sources and interpretation

The supplied ACM draft and later TIB-LDM figure panels use different naming and contain one known numerical discrepancy. The interactive page uses the later panels as its display source. No statistical significance or independent replication is implied.

| Asset | Source and transformation |
|---|---|
| Platform architecture | Supplied ArchiTIBLDMAssistantWWW(1).pdf, preserved as a PDF and rendered to PNG |
| Interface | Supplied TIB-LDM Assitant.pdf, preserved as interface.pdf with a PNG preview |
| models.webp | Supplied three-panel image(7).webp, including field differences and model metrics |
| human.webp | Supplied four-panel image(6).webp, covering annotation time, approval, workload and property-level validation |
| time, approval, workload, validation | Original PDFs 01–04 from the annotation analysis with PNG previews |
| agreement, kappa | Supplemental PDFs 05 and 06. Only two complete multi-worker tasks per property are shown. N/A means undefined. |
| data.json | Transcribed model rows and differences from the later panel. Validation counts reconstructed from the vector chart as described below. |

The earlier MetaMine evaluation CSV gives Keyword F1 of 0.85 versus 0.86 for the best baseline, a difference of −0.01. The later TIB-LDM panel shows +0.08. The cause is unresolved. Check the original experiment before reporting a definitive gain. The later figure also labels the fourth baseline Llama3.2-3B SFT. F1 values are reproduced as reported, not recomputed from rounded precision and recall. Llama3.2-3B and the SFT baseline overlap at 30 seconds and 0.65 F1. Select either table row to inspect the two models.

For each property in 04_metadata_validation.pdf the displayed denominator is 4,653 individual votes. The estimated correct count is the nearest integer to 4,653 times the green bar width divided by the combined green and orange widths. Incorrect votes are the complement. These are chart-derived estimates, not raw annotations. The downloadable JSON stores models as [name, precision, recall, F1, seconds per paper], gains as [field, difference] and validation as [field, estimated correct votes].

## Assets and rights

TIB-LDM logo, architecture and figures come from the supplied project materials. The LUH, L3S and TIB artwork comes from the earlier interface. [CAIMed artwork](https://www.l3s.de/wp-content/uploads/2023/11/CAIMed-ENG-RGB.jpg) comes from L3S. TrustKG is presented as styled text. The [Manrope license](../web/static/FONT-LICENSE.txt) accompanies the font. Logos, model repositories and figures remain subject to their respective terms. No publication DOI, conference acceptance or publication license is assumed.
