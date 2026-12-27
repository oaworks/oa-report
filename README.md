# README

## Running the site locally

Prerequisites:
- Running from the command line.
- Installing [Node.js](https://nodejs.dev/) and [Node Package Manager](https://www.npmjs.com/) or `npm`.

1. Clone this repository by typing in your terminal: `git clone https://github.com/oaworks/oa-report.git`
2. Change to its newly created directory: `cd oa-report/`
3. Install Eleventy for this project: `npm install @11ty/eleventy`
4. Set up environment variables so that you can access the API: 
   - Create a file named `.env` at the root of the project directory
   - Set `ELEVENTY_API_HOST_ORGS` and `ELEVENTY_API_HOST_WORKS` to `"api"` (live API endpoint), or a full host on a different domain, e.g. `"api.oaworks.dev"` (staging)
   - Set `ELEVENTY_BASE_URL` to your localhost
   - Set `ELEVENTY_NUMBER_REPORTS` to the number of reports you’d like to generate 
   - Optional: set `ELEVENTY_API_BASE_URL` to use a local API instead of the hosted ones, e.g. `"http://localhost:4080"` (no trailing slash). Leave it unset otherwise
   - Don’t forget to restart your local server whenever you make a change to this file
6. You can now run the server by entering `npm run start`
7. Direct your web browser to `http://localhost:8080/`
   - The full list of organisations will be found at `http://localhost:8080/orgs`
8. Always create a branch off `dev` when you make commits

## Environments

| | `dev` | `stg` | `main` |
|---|---|---|---|
| Site | [https://dev.oa.report](https://dev.oa.report) | [https://stg.oa.report](https://stg.oa.report) | [https://oa.report](https://oa.report) |
| API | `api.oaworks.dev` | `api.oa.works` | `api.oa.works` |
| Codespaces | [![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://github.com/codespaces/new?ref=dev&repo=360205065&skip_quickstart=true&machine=basicLinux32gb&devcontainer_path=.devcontainer%2Fdev%2Fdevcontainer.json&geo=EuropeWest) | [![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://github.com/codespaces/new?ref=staging&repo=360205065&skip_quickstart=true&machine=basicLinux32gb&devcontainer_path=.devcontainer%2Fstaging%2Fdevcontainer.json&geo=EuropeWest) | [![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://github.com/codespaces/new?ref=main&repo=360205065&skip_quickstart=true&machine=basicLinux32gb&devcontainer_path=.devcontainer%main%2Fdevcontainer.json&geo=EuropeWest) |
