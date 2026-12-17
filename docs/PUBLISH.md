# Upload to GitHub

For a ZIP download extract the folder, open a terminal there and run the commands below. The ZIP is a clean source snapshot. It includes .github, .gitignore and .env.example. Preserve these files.

```bash
git init -b main
git add .
git status --short
git commit -m "Add TIB-LDM Assistant and interactive research figures"
gh auth login
gh repo create TIB-LDM_Assistant --private --source=. --remote=origin --push
```

If Git requests your identity, configure your own Git name and email. If you have cloned the Git bundle, the initial commit already exists. Run git remote remove origin to disconnect the local bundle, then run the two gh commands from the clone. The command creates a private repository in your personal account. To use an organization, replace the name with OWNER/TIB-LDM_Assistant and use an account with permission there.

Without the GitHub CLI, create an empty repository at https://github.com/new, skip adding a README or license, and use the remote URL GitHub provides.

```bash
git remote add origin https://github.com/OWNER/TIB-LDM_Assistant.git
git push -u origin main
```

Review the research data note and confirm rights for the figures and logos before making the repository public. Configure the optional gallery workflow following DEPLOY.md.
