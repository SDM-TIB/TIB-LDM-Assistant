# Deployment

## Existing TIB-LDM service

If the inference backend is already configured, deploy just the web directory from the repository root using the existing Google Cloud project.

```bash
gcloud config get-value project
gcloud run deploy tib-ldm-assistant --source ./web --region europe-west1
```

## Local inference configuration

Install the Modal CLI in your virtual environment with `python -m pip install modal`. Authenticate with `python -m modal setup`. Use the intended workspace and environment. The main environment should have a Modal secret called metamine-hf containing HF_TOKEN with access to meta-llama/Llama-3.2-3B-Instruct and SDM-TIB/MetaMine. Deploy with `python -m modal deploy --env main modal_model.py`. The app uses the metamine-cache volume and requests A10 followed by L4. Model access and GPU availability depend on your account.

If the endpoint is missing from the terminal output, retrieve it with

```bash
python -c "import modal; print(modal.Cls.from_name('tib-ldm-inference','Assistant',environment_name='main')().generate.get_web_url())"
```

Create a Modal proxy token for that workspace. Copy .env.example to .env and set MODAL_URL, MODAL_KEY and MODAL_SECRET locally. Keep .env private. To run locally with Docker use

```bash
docker build -t tib-ldm-assistant ./web
docker run --rm --env-file .env -p 127.0.0.1:8080:8080 tib-ldm-assistant
```

## New Cloud Run service

Authenticate gcloud and enable Cloud Run, Cloud Build, Artifact Registry and Secret Manager. In Secret Manager store the Modal proxy key and secret under metamine-modal-key and metamine-modal-secret. Grant the runtime account access to those two secrets. The deployment identity must be able to deploy source builds and use the runtime service account. Set PROJECT_ID and RUN_ACCOUNT explicitly. To reuse an endpoint export MODAL_URL. Without it, the script deploys the Modal app and prompts for the endpoint.

```bash
export PROJECT_ID='YOUR_PROJECT_ID'
export RUN_ACCOUNT='YOUR_RUNTIME_SERVICE_ACCOUNT_EMAIL'
export REGION='europe-west1'
export MODAL_URL='https://YOUR-ENDPOINT.modal.run'
bash deploy.sh
```

The script permits unauthenticated web access. Each visitor can trigger GPU work. Configure quotas and monitoring before public use. PDF processing may use temporary files. Providers may retain logs. Never upload secrets, private papers, model weights or worker-level records to GitHub.

## GitHub Pages

A manual workflow publishes only the research gallery and its assets. In the GitHub repository select Settings → Pages → Source → GitHub Actions. Under Actions run **Publish research gallery**. The resulting URL opens the figures without inference or a backend. Pages availability depends on repository visibility and account plan. The main application requires the Python backend.

For a local gallery-only preview use the repository root command `python -m http.server 8000 --directory web/static` and open http://localhost:8000/research/. For the complete interface use the README quick start.
