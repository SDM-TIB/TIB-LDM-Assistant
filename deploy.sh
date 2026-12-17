#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
project="${PROJECT_ID:?Set PROJECT_ID to your Google Cloud project ID}"
region="${REGION:-europe-west1}"
account="${RUN_ACCOUNT:?Set RUN_ACCOUNT to your Cloud Run runtime service account email}"
[[ -n "$account" ]] || { echo 'Set RUN_ACCOUNT to an existing Cloud Run service account with access to the two Modal secrets.'; exit 1; }
if [[ -z "${MODAL_URL:-}" ]]; then
  python -m modal deploy --env main modal_model.py
  read -rp 'Paste the new Assistant.generate HTTPS endpoint from the deployment above: ' MODAL_URL
fi
[[ "$MODAL_URL" =~ ^https://[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)?\.modal\.run/?$ ]] || { echo 'Expected an HTTPS modal.run URL.'; exit 1; }
gcloud run deploy tib-ldm-assistant --source "$PWD/web" --project "$project" --region "$region" \
  --allow-unauthenticated --service-account "$account" --memory 1Gi --cpu 1 --max-instances 1 \
  --concurrency 2 --timeout 900 --update-env-vars "MODAL_URL=$MODAL_URL" \
  --update-secrets "MODAL_KEY=${KEY_SECRET:-metamine-modal-key}:latest,MODAL_SECRET=${TOKEN_SECRET:-metamine-modal-secret}:latest"
