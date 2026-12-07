# Tithi Watch

A live panchang watch face that runs in any browser, phone or tablet, with
no server and no internet connection needed.

![dial](icon.svg)

**What it shows**

A square panchanga clock dial, laid out like a traditional astronomical
panchanga clock:

- **Fixed rings**, Mesha at the top and running clockwise: the 27
  **nakshatras** with their 108 **padas**, the 12 **rashis**, and the 12
  **masas**. The Moon's nakshatra and pada and the current masa are lit.
- **Sun and Moon hands** pointing to their true sidereal positions. The Moon
  shows its real phase.
- A **sky ring** that turns once a day. Its light half is the part of the
  zodiac above the horizon, with **East** on the **Lagna** and **West**
  opposite it.
- A **tithi wheel** that turns with the Sun so that Amavasya always sits on the
  Sun hand. The Moon hand points at the current tithi, which is lit in gold.
- An **LCD panel** with time, date, place, **Samvatsara**, **Ritu**, **Masa**
  (amanta) and **Paksha**.
- A table: **Chandra** (nakshatra, rashi, tithi), **Surya** (masa, rashi,
  next sankramana), **Sky** (lagna, suryodaya, chandrodaya) and **Day**
  (vara, yoga, karana, Rahu Kaal), each with its end time.

Tap the dial to hide everything else and use it as a full-screen clock.
Use "Show another moment" to see the clock at any date and time.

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
a minute, sunrise, sunset, moonrise and moonset within a minute (upper
limb, standard refraction), and the Lagna within 0.01°.

`astro.js` also loads in Node:

```js
const Panchang = require("./astro.js");
const p = Panchang.compute(Date.now(), 23.18, 75.78, 330); // lat, lon, tz minutes east
console.log(p.tithi.paksha, p.tithi.name, new Date(p.tithi.end));
```
