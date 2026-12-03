# Ina Baru, Interactive Portfolio

A static site: no build step, no server, no dependencies. Open `index.html` in a browser.

## Folder structure

```
ina-portfolio/
├── index.html          Home page and portfolio overview
├── about.html          About and quick facts
├── skills.html         Interactive skills explorer
├── projects.html       Project cards and detail dialogs
├── journey.html        Experience and education timeline
├── lab.html            Interactive terminal and Egg Catcher game
├── contact.html        Contact links
├── cv.html             CV viewer with open and download actions
├── css/style.css       Shared design system, responsive layout and character styling
├── js/data.js          EDIT THIS: all your content lives here
├── js/main.js          Shared page rendering, interactions and theme
├── js/character.js     Animated guide with scripted dialogue and controls
├── js/game.js          Egg Catcher game
├── js/loading-screen.js First-visit loading screen and real readiness progress
├── assets/
│   ├── favicon.svg     Browser tab icon
│   ├── ina-baru-portrait.png  Home page portrait
│   ├── agriconnect-preview.png  AgriConnect development preview
│   └── Inashem_Baru_CV_final.pdf  Latest CV linked from cv.html
└── README.md
```

## What you must edit

1. `js/data.js` -> `contact`: update your email, phone, GitHub or LinkedIn if they change.
2. `js/data.js` -> `skills` and `skillGroups`: add or remove software skills, assign each to a group, and update the group's learning notes.
3. `js/data.js` -> `projects`: update verified project details, status, technologies, and live or repository links.

Portfolio content is managed in `js/data.js`. The CV page links to the supplied PDF in `assets/Inashem_Baru_CV_final.pdf`.

## Features

The AgriConnect image is a screenshot of its public development preview; the website's featured product and farm feeds may be unavailable while its APIs are down.

- Light and dark theme (remembers your choice)
- Separate Home, About, Skills, Projects, Journey, Lab and Contact pages
- Responsive accessible menu button on smaller screens; GitHub and LinkedIn links with icons live in the footer
- Editorial midnight-blue design with selective electric-blue accents
- Personal portrait on the home page using `assets/ina-baru-portrait.png`
- Restrained Three.js loading intro on the first page visited in a browser session, with a skip action and reduced-motion support
- Procedural Three.js portfolio guide with a custom articulated character, section-aware dialogue, optional click-to-speak voice, hide/show control and reduced-motion support
- The guide loads a pinned Three.js ES module from jsDelivr; an internet connection is needed to display the 3D character
- Expandable skill and education groups with learning notes (no proficiency scores)
- Project case studies distinguish live work, prototypes, concepts and projects in development; the AgriConnect image is an actual screenshot of its current public preview
- Experience and Education timeline
- Validated contact form that opens the visitor's default email app
- Lab chooser for switching between the working terminal and Egg Catcher
- Working terminal: `help`, `about`, `skills`, `projects`, `experience`, `education`, `contact`, `cv`, `game`, `theme`, `clear`
- Egg Catcher game (mouse, touch or keyboard), high score saved in the browser
- CV PDF viewer and download

## Put it online (free)

- **GitHub Pages**: push this folder to a repo, then Settings, Pages, deploy from the main branch.
- **Netlify**: drag the folder onto app.netlify.com/drop.

Project screenshots can be added when genuine captures from the projects are available.
