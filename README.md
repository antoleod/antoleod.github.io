# Oryxen Labs website

The home page of [oryxen.cloud](https://oryxen.cloud/), plus the pages that belong to no app: themes, Mirada, notes and privacy policies.

## How the apps get their address

This repository holds the custom domain, so GitHub Pages serves every other public repository with Pages turned on at `https://oryxen.cloud/<repository>/`. Publishing an app in its own repository is enough; nothing is copied here.

- A new app: turn on Pages in its public repository. Leave the custom domain empty and add no `CNAME` file there.
- To show it on the home page, add it to `index.html` and `data/projects.json`.
- Do not create a folder here with the name of an app's repository.
- `404.html` lists the app names so that an address works whatever its capitals.
