# jellyqda Converter

Convert MAXQDA, ATLAS.ti or NVivo projects (REFI-QDA, `.qdpx`) into a [jellyqda](https://github.com/thedivingshellyfish/jellyqda) project file – entirely in your browser, no upload.

- **English:** https://thedivingshellyfish.github.io/jellyqda-converter/
- **Deutsch:** https://thedivingshellyfish.github.io/jellyqda-converter/de/

Each page is a single, self-contained HTML file without external libraries. Your project data never leaves your computer. *MAXQDA & Co. → jellyqda, komplett im Browser, ohne Upload.*

## Structure

```
src/
  shell-head.html      HTML head + shared CSS (only the part up to </style> is used)
  converter-body.html  converter-specific CSS + page markup
  converter.js         texts (EN/DE) and conversion logic (.qdpx → .jellyqda)
build.py               builds index.html (EN) and de/index.html (DE)
index.html             generated – do not edit by hand
de/index.html          generated – do not edit by hand
```

## Develop

```bash
python3 build.py              # rebuild index.html and de/index.html
python3 -m http.server 8000   # then open http://localhost:8000/
```

Edit only the files in `src/`, then run `build.py` and commit the generated pages as well.

## Deploy

`.github/workflows/pages.yml` builds and publishes the site to GitHub Pages on every push to `main`.
One-time setup: **Settings → Pages → Source: GitHub Actions**.

## License

MIT – see [LICENSE](LICENSE).
