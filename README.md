# Dhruv Bhatt — Engineering Portfolio

**Live site: [bhattdhruv05.github.io](https://bhattdhruv05.github.io/)**

Mechanical engineer studying for an M.Sc. in Intelligent Manufacturing at TU Clausthal. The portfolio presents seven projects across mechanical design, robotics and automation, simulation, data modelling and embedded sensing.

## Projects

| Project | Highlights |
| --- | --- |
| Smart Gripper Design and Robot Cell Simulation | Three-jaw scroll gripper, ABB GoFa cell in Siemens NX MCD, XGBoost models on 12,212 production cycles |
| Robotic Bending with FEM Springback Correction | Python tool that runs LS-DYNA remotely and predicts springback correction (grade 1.0) |
| Automated Visual Inspection of Terminal Links | Four-camera OK / NOT OK inspection at Elmex Controls |
| Automated Spring Insertion Prototype | Feeder, pneumatics and roller-press mechanism for terminal-link assembly |
| CAM Process Planning for a Gearbox Housing | Four-orientation, 3-axis milling plan simulated in Siemens NX |
| Copper Alloy Notch Support Modelling | FKM-compatible support-factor model for copper alloys (R² 0.953) |
| Real-Time Fatigue Damage Assessment | Arduino rainflow counting within 0.2% of a Python reference |

## Built with

Plain HTML, CSS and JavaScript with no build step. Animations use [Motion](https://motion.dev/) 14.14.0, checked in under `assets/vendor/motion`. Fonts are self-hosted under `assets/fonts` with their OFL licences.

## Run locally

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`. GitHub Pages serves the `main` branch from the repository root.

## Tests

```sh
node --test tests/media-playback.test.cjs
```

While the local server is running, `tests/map-browser.html`, `tests/playback-browser.html` and `tests/reduced-motion-browser.html` run the browser interaction checks.
