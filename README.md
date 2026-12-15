# Concrete Decision Builders

**Live site: https://thuaks.github.io/Concrete-Decision/**

![Concrete Decision Builders preview](og.png)

A landing page for a builder working around Nanyuki and Laikipia, Kenya. It explains what the company builds, how a job runs from site visit to handover, and lets a visitor send an enquiry.

## Features

- **Interactive 3D house:** drag or use arrow keys to turn it, and switch between drawing and built views.
- **Scroll-driven build:** foundation, stone walls, roof trusses, iron sheets and finishes.
- **Typical builds:** 3D views of a bungalow, a rental block and a farm store. These are illustrations, not completed projects.
- **Enquiry form:** opens WhatsApp or the visitor's email app with the details filled in. Nothing is stored.
- **Accessible and responsive:** keyboard focus styles, reduced-motion support and phone layouts.

## Built with

HTML, CSS, vanilla JavaScript and [Three.js](https://threejs.org/) 0.170.0 from jsDelivr. Fonts: Big Shoulders Display and IBM Plex Sans. No build step.

## Run it locally

```bash
git clone https://github.com/Thuaks/Concrete-Decision.git
cd Concrete-Decision
start index.html
```

## Files

| File | Purpose |
|---|---|
| `index.html` | Content and SEO tags |
| `styles.css` | Colours, layout and motion |
| `main.js` | Hero house and scroll build |
| `projects.js` | Typical build views |
| `form.js` | Enquiry messages |

## Deployment

GitHub Pages serves the root of the `main` branch.
