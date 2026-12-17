# Amaan Sayed · Developer portfolio

[Live portfolio](https://amaansayed.vercel.app/) · [Witty Prints](https://amaansayed.vercel.app/work/witty-prints) · [AR Navigator](https://amaansayed.vercel.app/work/ar-navigator) · [Web experiments](https://amaansayed.vercel.app/#play)

Scroll into the watch on my wrist and the dial opens into a map of my work. Each of the twelve markers around the edge links a technology to a project where I used it. Select **AWS Lambda** to visit the storefront or **Three.js** to follow a walking route through Mumbai.

[![Amaan Sayed’s portfolio homepage with a black-and-white portrait against a cobalt watch dial](docs/home.png)](https://amaansayed.vercel.app/)

## Selected work

**[Witty Prints](https://amaansayed.vercel.app/work/witty-prints)** — I rebuilt a personalized kidswear store for Royal Advertising Agency. The desktop and mobile walkthroughs show how shoppers switch collections and customize an outfit. The engineering section explains the AWS architecture and how consolidating 853 size charts into 31 shared files cut chart storage from 171 MB to 6 MB.

**[AR Navigator](https://amaansayed.vercel.app/work/ar-navigator)** — I built the 3D map and camera guidance for a college team project and connected them to our trip planner. The seven-chapter walkthrough follows a food walk through Juhu, from choosing a stop to seeing directions in the camera view.

The [web experiments gallery](https://amaansayed.vercel.app/#play) features Verdant, The Healthy Salads and The Multiverse. On desktop, hover over a project or focus it with the keyboard to load a live preview. Press **Esc** to close the preview.

## How the site works

- **Scroll and 3D** — [GSAP ScrollTrigger and Lenis](src/motion.ts) drive a single scroll position. [The scene calculations](src/journey.ts) place the portrait, watch, city, phone and compass at the same coordinates when you scroll back up. [React Three Fiber](src/Scene.tsx) renders the scene with Three.js on demand.
- **Motion controls** — The **Motion** button and the system reduced-motion preference let visitors read the site in a linear layout. When WebGL is unavailable, [lightweight images](src/poses.ts) follow the same scroll positions as the 3D objects.
- **Direct links** — [The build script](generate.mjs) prerenders the homepage and both case studies as HTML. [React](src/main.tsx) hydrates each page, and [the router](src/App.tsx) restores the scroll position when visitors return from a project.

## Run locally

Use Node.js 24 and npm. The portfolio runs without a backend or API keys.

```sh
git clone https://github.com/amaansayed184/amaan-portfolio.git
cd amaan-portfolio
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the production build, run the following commands and open [localhost:4175](http://localhost:4175/).

```sh
npm run build
npm run preview
```

The build type-checks the TypeScript source, bundles it with Vite and writes the static site to `dist/`. Vercel serves the site from the domain root. [vercel.json](vercel.json) configures clean URLs, caching for hashed assets and a noindex header for the résumé.

## Browser checks

Install Google Chrome and run these commands after building. Playwright starts its own local preview servers.

| Command | Coverage |
| --- | --- |
| `npm test` | Responsive layouts, keyboard navigation, reverse scrolling, motion controls, WebGL fallback and return positions |
| `npm run test:approved` | Case study walkthroughs, chapter seeking, screenshot galleries, live previews and the résumé download |

Live preview checks need network access to the three featured websites.

## Credits

Icons come from Simple Icons and Font Awesome through [React Icons](https://react-icons.github.io/react-icons/). Font licenses are included for [Anton](public/Anton-LICENSE.txt), [DM Sans](public/DM-Sans-LICENSE.txt), [IBM Plex Mono](public/Plex-Mono-LICENSE.txt) and [Instrument Sans](public/Instrument-Sans-LICENSE.txt).
