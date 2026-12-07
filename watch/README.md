# Tithi Watch

A live panchang watch face that runs in any browser, phone or tablet, with
no server and no internet connection needed.

![dial](icon.svg)

**What it shows**

- The current **tithi** on a round dial: the Sun sits fixed at the top, the
  Moon rides the 30-tithi bezel at the true Sun–Moon angle, and the centre
  shows the Moon's phase, the tithi name, when it ends, and a live countdown.
- A list of the other limbs, each with its end time and what comes next:
  **nakshatra** (with pada), **yoga**, **karana**, **vara** (sunrise to
  sunrise), **masa** (amanta, with adhika detection), Moon and Sun **rashi**,
  sunrise and sunset, and **Rahu Kaal**.

Tap the dial to hide everything else and use it as a full-screen clock.

**Run it**

Open `index.html` in a browser. To install it on a phone home screen with
offline support, serve the folder over HTTPS (for example GitHub Pages) and
use the browser's "Add to Home Screen".

**Place**

The tithi, nakshatra, yoga and karana are the same moment everywhere on
Earth. The place only changes sunrise, sunset, vara and Rahu Kaal. Pick a
city, type a latitude and longitude, or use your device location. Times are
shown in the device's time zone.

**Accuracy**

`astro.js` computes Sun and Moon positions with the analytic theories in
Jean Meeus, *Astronomical Algorithms* (Sun ch. 25, Moon ch. 47) and the
Lahiri ayanamsa, the same ayanamsa as the Python engine (PyJHora / Swiss
Ephemeris). Checked against the Swiss Ephemeris for 2000–2040: tithi end
times agree within about a minute (usually seconds), nakshatra within half
a minute, sunrise and sunset within a minute (upper limb, standard
refraction).

`astro.js` also loads in Node:

```js
const Panchang = require("./astro.js");
const p = Panchang.compute(Date.now(), 23.18, 75.78, 330); // lat, lon, tz minutes east
console.log(p.tithi.paksha, p.tithi.name, new Date(p.tithi.end));
```
