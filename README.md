[![DOI](https://zenodo.org/badge/github/1498954911.svg)](https://doi.org/10.5281/zenodo.25337014)
# TIB-LDM Assistant

A research interface for finding datasets, extracting dataset metadata from scientific papers and planning knowledge graphs with SDM-RDFizer.

[Upload to GitHub](docs/PUBLISH.md) · [Quick start](#quick-start) · [Architecture](#architecture) · [Research figures](#research-figures) · [Deployment](docs/DEPLOY.md) · [Data notes](docs/DATA.md)

![TIB-LDM Assistant homepage and three agents](docs/home.png)

## Quick start

Use Python 3.11 in the repository root. You can explore the figures without cloud credentials or a GPU.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r web/requirements.txt
python -m uvicorn server:app --app-dir web --host 127.0.0.1 --port 8080
```

Open [the interface](http://127.0.0.1:8080/) or [the interactive research page](http://127.0.0.1:8080/static/research/index.html). To run the agents, follow the [inference setup](docs/DEPLOY.md). The web service reads credentials from its environment.

| Agent | Try it | Output |
|---|---|---|
| Dataset Recommendation | Recommend datasets for knowledge graph link prediction. | Comparison table, interactive hasDataset graph and JSON |
| Publication Metadata | Upload a paper and ask which datasets were used for evaluation. | Dataset records, title matches and excerpts |
| Knowledge Graph | How can I map these datasets to RDF with SDM-RDFizer? | Mapping guidance and example RML |

The recommendation and extraction agents offer Researcher, Professor and Developer perspectives. The browser holds conversations in memory. Refresh to clear them. The application does not require sign-in.

## Architecture

[![Architecture of the research data management platform](web/static/arch.png)](web/static/ArchiTIBLDMAssistantWWW.pdf)

The architecture figure shows the broader research platform. This implementation uses a FastAPI frontend and a protected Modal endpoint. The extraction and recommendation routes use the MetaMine adapter. The graph assistant uses the underlying Llama instruction model. Its responses guide the user through [SDM-RDFizer](https://github.com/SDM-TIB/SDM-RDFizer). It does not execute mappings or publish graphs.

## Research figures

[![Interactive comparison of metadata extraction models](docs/research.png)](web/static/research/data.json)

Choose **Research** in the running app. Switch between precision, recall and F1, select a model, reorder field differences or inspect validation votes. The figure explorer opens the underlying sources. GitHub renders the expandable panels below. To make the interactive page available online without a backend, see [GitHub Pages](docs/DEPLOY.md#github-pages).

<details open>
<summary><b>Metadata extraction performance, inference time and model comparison</b></summary>

![Field F1, efficiency and the five-model results table](web/static/research/models.webp)

The ACM panel reports an overall F1 of 0.87 and 28 seconds per paper for TIB-LDM Assistant. The Keyword gain differs between the panel and the earlier CSV. [Read the provenance notes](docs/DATA.md) before citing these values.

</details>

<details>
<summary><b>Human evaluation and property-level validation</b></summary>

![Time, lifetime approval, workload and validation](web/static/research/human.webp)

[Annotation time](web/static/research/time.pdf) · [Approval rate](web/static/research/approval.pdf) · [Workload](web/static/research/workload.pdf) · [Property validation](web/static/research/validation.pdf)

</details>

<details>
<summary><b>Additional agreement analyses and original interface</b></summary>

[Agreement](web/static/research/agreement.pdf) · [Fleiss’ kappa](web/static/research/kappa.pdf) · [Interface figure](web/static/research/interface.pdf)

The supplementary agreement plots report just two complete multi-worker tasks per property. They should not be generalized to all individual judgments.

</details>

## Scope and reproducibility

- The metadata workflow reads the first 12,000 characters of a text-based PDF or UTF-8 TXT. Files are limited to 10 MB and PDFs to 150 pages. Scanned documents require OCR. The graph shows up to 12 records. Downloads include all parsed records.
- A title match links a record to an excerpt. It does not verify each metadata field. Recommendations are model-generated without live catalogue retrieval.
- The [figure data](web/static/research/data.json) support the displayed comparisons. This repository does not include raw annotator submissions, model weights or a training pipeline.
- Run `python -m unittest -v` after installing the dependencies. Tests use mock inference. The GitHub Actions workflow also checks the deployment script and JavaScript syntax.

## Team

M.Sc. Yashrajsinh Chudasama · M.Sc. Enrique Iglesias · Dr. Disha Purohit · Prof. Dr. Maria-Esther Vidal

[Scientific Data Management at TIB](https://www.tib.eu/en/research-development/research-groups-and-labs/scientific-data-management) · [Leibniz Data Manager](https://service.tib.eu/ldm/)

## Credits and reuse

See [sources and rights](docs/DATA.md). No software license has been selected for this distribution. The project owners should decide on licensing before inviting external reuse.
