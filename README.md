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

## Running tests

Unit tests use [Vitest](https://vitest.dev/) and run automatically on pull requests to `dev`, `staging` and `main`.

- `npm test` runs the tests and re-runs them whenever you save a file
- `npm run test:ui` opens the tests and their code coverage in your web browser
- `npm run coverage` prints the code coverage in your terminal

When writing tests:
- Put each test file next to the file it tests, e.g. `mailto.test.js` next to `mailto.js`
- Add `// @vitest-environment jsdom` as the first line of a test file whose code uses the page, e.g. `document`
- Use real data from the API wherever possible, such as real titles, author names and DOIs

## Environments

| | `dev` | `stg` | `main` |
|---|---|---|---|
| Site | [https://dev.oa.report](https://dev.oa.report) | [https://stg.oa.report](https://stg.oa.report) | [https://oa.report](https://oa.report) |
| API | `api.oaworks.dev` | `api.oa.works` | `api.oa.works` |
| Codespaces | [![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://github.com/codespaces/new?ref=dev&repo=360205065&skip_quickstart=true&machine=basicLinux32gb&devcontainer_path=.devcontainer%2Fdev%2Fdevcontainer.json&geo=EuropeWest) | [![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://github.com/codespaces/new?ref=staging&repo=360205065&skip_quickstart=true&machine=basicLinux32gb&devcontainer_path=.devcontainer%2Fstaging%2Fdevcontainer.json&geo=EuropeWest) | [![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://github.com/codespaces/new?ref=main&repo=360205065&skip_quickstart=true&machine=basicLinux32gb&devcontainer_path=.devcontainer%2Fmain%2Fdevcontainer.json&geo=EuropeWest) |
