# Oryxen Labs website

The home page of [oryxen.cloud](https://oryxen.cloud/), plus the pages that belong to no app: themes, Mirada, notes and privacy policies.

## How the apps get their address

This repository holds the custom domain, so GitHub Pages serves every other public repository with Pages turned on at `https://oryxen.cloud/<repository>/`. Publishing an app in its own repository is enough; nothing is copied here.

- A new app: turn on Pages in its public repository. Leave the custom domain empty and add no `CNAME` file there.
- To show it on the home page, add it to `index.html` and `data/projects.json`.
- Do not create a folder here with the name of an app's repository.
- `404.html` lists the app names so that an address works whatever its capitals.

## Rule for every new app: easy to find on Google

Do this before the app is linked from the home page. The source stays in its private repository; the public one only holds the built app.

1. **Google can read it.** No `noindex`, not blocked in `robots.txt`, and one main address: `<link rel="canonical" href="https://oryxen.cloud/<repository>/">`, with the final slash.
2. **Title and description of its own**, saying what the app does. Check the title again once the app has started: some frameworks replace it with a screen name.
3. **Text without JavaScript.** Put a heading and two short paragraphs inside the root element; the app replaces them when it starts.
4. **Share image** of 1200 x 630 in `assets/og/<repository in lowercase>.jpg` here, with the `og:` and `twitter:card` tags in the app.
5. **Sitemap and home page.** Add the address to `sitemap.xml`, `index.html` and `data/projects.json`.
6. **Phone and speed.** No sideways scrolling at 390 px, and a Lighthouse mobile run with SEO at 100.
7. **No personal data** in texts, tags, screenshots or sample content.
8. **Keep it in the source.** Make these changes in the private repository too, or the next build removes them.

Afterwards, ask for the address to be indexed in Google Search Console.
