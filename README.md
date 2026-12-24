# Pascal's Triangle Visualizer

A dependency-free web app that builds and animates Pascal's Triangle.

## Use

Open `index.html` in a browser, enter a positive integer row count, and select
**Build triangle**. Use the speed control (**0.25x to 20x**) to adjust animation
speed, the theme button to switch between dark and light mode, and the rebuild
form to generate another triangle. Invalid inputs show an error without
replacing the current triangle.

Hover, focus, or tap any visible tile to highlight it with its parent tiles
and track its row on the left-hand scale. The triangle scales to fit narrow or
short screens, and starting a new build cancels any animation in progress.

## Project files

- `index.html` — page structure and controls
- `style.css` — layout, themes, responsive styling, and animation effects
- `script.js` — exact `BigInt` row calculation, validation, hover logic, and animation
- `logo.png` — transparent browser tab icon
