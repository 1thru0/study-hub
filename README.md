# Study Hub

Study Hub is a public, static library for independent study apps. It uses plain HTML, CSS, and JavaScript and is hosted with GitHub Pages.

## Repository layout

- `index.html`, `style.css`, `app.js`: catalogue homepage
- `database/apps.json`: one unified catalogue, currently including the 20-element chemistry review app
- `apps/`: independent learning apps
- `assets/icons/` and `assets/images/`: shared artwork

## Add an app

1. Add the complete application folder under `apps/`, for example `apps/chemistry/periodic-table/`.
2. Add one object to `database/apps.json` with `id`, `name`, `subject`, `category`, `description`, `path`, `version`, `status`, and `dateAdded` fields. Use a relative `path` to the app folder.
3. Commit the changes to `main`. GitHub Pages deploys the updated hub automatically.

The catalogue is one shared list for all contributors. Study progress stays in each app’s browser storage; there is no account system or cloud database.

## GitHub Pages

Pages is deployed through the workflow in `.github/workflows/pages.yml` after each push to `main`.
