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
Use "Show another moment" to see the clock at any date and time. Every
term on the clock is explained in the [glossary](#glossary) below.

The same guide is built into the page: press **How to read this clock**
under the dial, tap any label in the table (Nakshatra, Lagna, Karana...), or
tap the LCD panel to jump to the matching explanation. After editing the
glossary here, run `python3 build_guide.py` (needs `pip install markdown`)
to copy it into `index.html`.

## How to read the clock

Example: Pittsburgh, 25 July 2026, 6:32 pm.

1. **Find the Moon hand** on the outer rings. It points into *Jyeshtha*
   nakshatra, pada 4, inside *Vrishchika* rashi. That is the Moon's
   nakshatra and rashi.
2. **Find the Sun hand.** It points into *Pushya* nakshatra, in *Karka*
   rashi. That is the Sun's position. The masa ring under it reads roughly
   *Ashadha*, the current lunar month.
3. **Read the tithi wheel.** It turns with the Sun, so Amavasya always sits
   on the Sun hand. Follow the Moon hand inward: it crosses *Dwadashi* on the
   Shukla side, so the tithi is **Shukla Dwadashi**, the 12th day of the
   bright half.
4. **Read the sky ring.** *West* sits next to the Sun, so the Sun is about to
   set. *East* and the yellow *Lagna* tag point at early *Dhanu*: Dhanu is
   rising.
5. **Read the panel** for the year name (*Parabhava Samvatsara*), the season
   (*Grishma Ritu*), the month and the paksha.

## Glossary

### The sky underneath it all

**Ecliptic.** The Sun's yearly path through the stars. The Moon and planets
travel close to it. Every ring on the dial is this one circle, divided in
different ways. Positions on it are measured in degrees, 0° to 360°, which
astrologers call *longitude*.

**Sidereal (nirayana) zodiac.** Indian astronomy measures the ecliptic from
a fixed star point, so a rashi always lines up with the same stars. Western
astrology uses the *tropical* zodiac, measured from the spring equinox, which
slowly drifts against the stars.

**Ayanamsa.** The gap between the two zodiacs, about 24° in 2026, growing
about 50 arc-seconds a year. The clock uses the **Lahiri (Chitrapaksha)**
ayanamsa, India's official standard. It is why the Sun enters sidereal Mesha
around 14 April, not 21 March.

**Surya.** The Sun: the yellow hand with the sun disc.

**Chandra.** The Moon: the hand with the moon ball. The ball shows the
Moon's real phase, lit on the right while waxing and on the left while
waning (as seen from the northern hemisphere).

### Outer ring: nakshatras and padas

**Nakshatra** (lunar mansion). The ecliptic cut into 27 equal parts of
13°20′. The Moon crosses about one a day, so the nakshatra mostly describes
the Moon: *the* nakshatra of a day or a birth (janma nakshatra) is the one
the Moon is in. Each is named after a star or star group inside it, for
example Rohini (Aldebaran), Krittika (the Pleiades) or Chitra (Spica).

**Pada** (quarter). Each nakshatra splits into 4 padas of 3°20′, giving the
108 small numbered cells on the gold band. Nine padas make one rashi, which
is why the rashi borders fall in the middle of some nakshatras.

| # | Nakshatra | Starts at | # | Nakshatra | Starts at | # | Nakshatra | Starts at |
|---|---|---|---|---|---|---|---|---|
| 1 | Ashwini | 0°00′ Mesha | 10 | Magha | 0°00′ Simha | 19 | Mula | 0°00′ Dhanu |
| 2 | Bharani | 13°20′ Mesha | 11 | Purva Phalguni | 13°20′ Simha | 20 | Purva Ashadha | 13°20′ Dhanu |
| 3 | Krittika | 26°40′ Mesha | 12 | Uttara Phalguni | 26°40′ Simha | 21 | Uttara Ashadha | 26°40′ Dhanu |
| 4 | Rohini | 10°00′ Vrishabha | 13 | Hasta | 10°00′ Kanya | 22 | Shravana | 10°00′ Makara |
| 5 | Mrigashira | 23°20′ Vrishabha | 14 | Chitra | 23°20′ Kanya | 23 | Dhanishta | 23°20′ Makara |
| 6 | Ardra | 6°40′ Mithuna | 15 | Swati | 6°40′ Tula | 24 | Shatabhisha | 6°40′ Kumbha |
| 7 | Punarvasu | 20°00′ Mithuna | 16 | Vishakha | 20°00′ Tula | 25 | Purva Bhadrapada | 20°00′ Kumbha |
| 8 | Pushya | 3°20′ Karka | 17 | Anuradha | 3°20′ Vrishchika | 26 | Uttara Bhadrapada | 3°20′ Mina |
| 9 | Ashlesha | 16°40′ Karka | 18 | Jyeshtha | 16°40′ Vrishchika | 27 | Revati | 16°40′ Mina |

### Middle ring: rashis

**Rashi** (sign). The ecliptic cut into 12 equal parts of 30°. "The Sun is in
Karka" means the Sun's longitude is between 90° and 120°. The Sun spends about
a month in each rashi; the Moon about 2¼ days.

| Rashi | Symbol | Western name | Sun is there (approx.) |
|---|---|---|---|
| Mesha | ram | Aries | 14 Apr – 14 May |
| Vrishabha | bull | Taurus | 15 May – 14 Jun |
| Mithuna | twins | Gemini | 15 Jun – 16 Jul |
| Karka | crab | Cancer | 16 Jul – 16 Aug |
| Simha | lion | Leo | 17 Aug – 16 Sep |
| Kanya | maiden | Virgo | 17 Sep – 16 Oct |
| Tula | scales | Libra | 17 Oct – 15 Nov |
| Vrishchika | scorpion | Scorpio | 16 Nov – 15 Dec |
| Dhanu | archer / bow | Sagittarius | 16 Dec – 13 Jan |
| Makara | sea-creature | Capricorn | 14 Jan – 12 Feb |
| Kumbha | water pot | Aquarius | 13 Feb – 14 Mar |
| Mina | fishes | Pisces | 15 Mar – 13 Apr |

**Chandra rashi** is the Moon's rashi (often called the *moon sign*);
**Surya rashi** is the Sun's.

**Sankramana / Sankranti.** The moment the Sun moves into the next rashi.
There are 12 a year. The best known is *Makara Sankranti*, around 14
January. The table shows the next one.

### Inner ring: masas

**Masa** (lunar month). The time from one new moon to the next, about 29.5
days. A month is named after the rashi the Sun is in at the new moon that
opens it: a new moon with the Sun in Mina opens Chaitra, one with the Sun in
Mesha opens Vaishakha, and so on. On the dial each month name sits under the
rashi the Sun mostly passes through during that month, so the Sun hand points
at or near the current month.

| Masa | Roughly | Masa | Roughly |
|---|---|---|---|
| Chaitra | Mar – Apr | Ashwin (Ashwayuja) | Sep – Oct |
| Vaishakha | Apr – May | Kartika | Oct – Nov |
| Jyeshtha | May – Jun | Margashirsha | Nov – Dec |
| Ashadha | Jun – Jul | Pausha (Pushya) | Dec – Jan |
| Shravana | Jul – Aug | Magha | Jan – Feb |
| Bhadrapada | Aug – Sep | Phalguna | Feb – Mar |

**Amanta.** Months that end at Amavasya (new moon). Used in Maharashtra,
Gujarat, Karnataka, Andhra Pradesh, Telangana and much of the south, and by
this clock.

**Purnimanta.** Months that end at Purnima (full moon), used in most of
north India. The Krishna paksha (waning fortnight) gets the *next* month's
name, so for half of every month the two systems' month names differ by one.
The Shukla paksha names always agree.

**Adhika masa** (extra month). Twelve lunar months are about 11 days shorter
than a solar year. When a lunar month passes with no sankranti in it, it is
repeated as an *adhika* month, about once every 32½ months. That keeps the
festivals in their seasons. The clock labels such a month "Adhika".

### Sky ring: horizon and lagna

**Lagna** (ascendant). The point of the ecliptic rising on the eastern
horizon at this moment and place. Because the Earth turns, every rashi rises
once a day, so the lagna moves round the whole zodiac in a day, about one
rashi every two hours (faster or slower depending on the rashi and the
latitude). It is the basis of a birth chart and of muhurta timing. Unlike the
tithi it depends strongly on the place.

**East and West.** *East* marks the lagna; *West* marks the point setting
opposite it (the descendant). The **light half** of the sky ring is the part
of the zodiac above the horizon, the **dark half** the part below it. A Sun
in the light half means daytime.

**Suryodaya / Suryasta.** Sunrise and sunset: when the top edge of the Sun
touches the horizon, allowing for the atmosphere bending the light.

**Chandrodaya / Chandrasta.** Moonrise and moonset. The Moon rises about 50
minutes later each day, so about once a month there is a calendar day with no
moonrise; the table then says "none today".

### Centre wheel: tithi and paksha

**Tithi** (lunar day). The Moon gains about 12° a day on the Sun. Each 12° of
that gap is one tithi, 30 in a lunar month. Because the Moon's speed varies,
a tithi lasts anywhere from about 19 to 26 hours, so it doesn't follow clock
days. On the dial the tithi is simply the wedge the Moon hand is in. In a
traditional calendar the tithi *of a day* is the one current at sunrise; the
clock always shows the one current now.

**Kshaya and vriddhi.** Because tithis and solar days have different lengths,
a tithi sometimes begins and ends between two sunrises and is "lost" from
the calendar (*kshaya*), or spans two sunrises and is counted twice
(*vriddhi*).

**Paksha** (fortnight). The 15 tithis of the waxing Moon form the **Shukla
paksha** (bright half), ending at Purnima. The 15 tithis of the waning Moon
form the **Krishna paksha** (dark half), ending at Amavasya. On the dial
Shukla wedges are light, Krishna wedges dark.

| No. | Tithi | Meaning |
|---|---|---|
| 1 | Pratipada | first |
| 2 | Dwitiya | second |
| 3 | Tritiya | third |
| 4 | Chaturthi | fourth (Ganesh Chaturthi, Sankashti) |
| 5 | Panchami | fifth |
| 6 | Shashthi | sixth |
| 7 | Saptami | seventh |
| 8 | Ashtami | eighth (Janmashtami) |
| 9 | Navami | ninth (Ram Navami) |
| 10 | Dashami | tenth (Vijaya Dashami) |
| 11 | Ekadashi | eleventh, a common fasting day |
| 12 | Dwadashi | twelfth |
| 13 | Trayodashi | thirteenth (Pradosh) |
| 14 | Chaturdashi | fourteenth |
| 15 | **Purnima** (Shukla) | full moon, the open white circle on the dial |
| 15 | **Amavasya** (Krishna) | new moon, the dark circle on the dial |

**Purnima** is when the Moon stands opposite the Sun (180°), **Amavasya**
when the two line up (0°). That is why the Amavasya / Pratipada border always
sits on the Sun hand.

### Panel: year and season

**Samvatsara** (year name). Years run in a cycle of 60 names, Prabhava to
Akshaya. The new year starts on Chaitra Shukla Pratipada, celebrated as Ugadi
and Gudi Padwa. 2025–26 was *Vishvavasu*, 2026–27 is *Parabhava*, and
2027–28 is *Plavanga*. The clock uses the reckoning of south and west India
(as on the clock it is modelled on). The north Indian (Barhaspatya) count can
give a different name for the same year.

**Shaka year.** The national calendar's year count, which turns over at the
same moment: Shaka 1948 began in March 2026.

**Ritu** (season). Six seasons of two lunar months each:

| Ritu | Season | Months |
|---|---|---|
| Vasanta | spring | Chaitra, Vaishakha |
| Grishma | summer | Jyeshtha, Ashadha |
| Varsha | monsoon | Shravana, Bhadrapada |
| Sharad | autumn | Ashwin, Kartika |
| Hemanta | early winter | Margashirsha, Pausha |
| Shishira | late winter | Magha, Phalguna |

Some almanacs count ritus by the Sun's rashi instead, which can shift a
season by up to a month.

### Day table: the five limbs

A **panchanga** (*five limbs*) lists five readings for each day: tithi,
vara, nakshatra, yoga and karana. Tithi and nakshatra are covered above.

**Vara** (weekday). Runs from one sunrise to the next, not midnight to
midnight, so just after midnight the clock still shows the previous vara.

| Vara | Day | Named for |
|---|---|---|
| Ravivara | Sunday | Ravi, the Sun |
| Somavara | Monday | Soma, the Moon |
| Mangalavara | Tuesday | Mangala, Mars |
| Budhavara | Wednesday | Budha, Mercury |
| Guruvara | Thursday | Guru, Jupiter |
| Shukravara | Friday | Shukra, Venus |
| Shanivara | Saturday | Shani, Saturn |

**Yoga.** Add the Sun's and the Moon's longitudes and cut the total into 27
parts of 13°20′. The 27 yogas are: Vishkambha, Priti, Ayushman, Saubhagya,
Shobhana, Atiganda, Sukarma, Dhriti, Shula, Ganda, Vriddhi, Dhruva,
Vyaghata, Harshana, Vajra, Siddhi, Vyatipata, Variyan, Parigha, Shiva,
Siddha, Sadhya, Shubha, Shukla, Brahma, Indra and Vaidhriti. Vyatipata and
Vaidhriti are traditionally avoided for new beginnings.

**Karana.** Half a tithi (6° of the Sun–Moon gap), 60 in a lunar month.
Seven *movable* karanas (Bava, Balava, Kaulava, Taitila, Garaja, Vanija,
Vishti) repeat eight times from Shukla Pratipada's second half to Krishna
Chaturdashi's first half. Four *fixed* karanas fill the rest: Shakuni,
Chatushpada and Naga at the end of the month, and Kimstughna in the first
half of Shukla Pratipada. **Vishti**, also called **Bhadra**, is considered
inauspicious.

**Rahu Kaal.** One eighth of the daytime (sunrise to sunset), traditionally
avoided for starting new work. Which eighth depends on the weekday: Monday
the 2nd, Saturday the 3rd, Friday the 4th, Wednesday the 5th, Thursday the
6th, Tuesday the 7th, Sunday the 8th. Because it is a fraction of the actual
daylight, it is only about 1½ hours long and moves with the seasons and
the place.

### Other words on the screen

**Tithi Pravesha.** The lunar birthday: the moment each year when the Sun
and Moon return to the same angle (your birth tithi) while the Sun is back
in the rashi it was in when you were born. The Python app in the parent
folder calculates it.

**Muhurta.** An auspicious window of time chosen from these readings.

## Using it

**Run it**

Open `index.html` in a browser. To install it on a phone home screen with
offline support, serve the folder over HTTPS (for example GitHub Pages) and
use the browser's "Add to Home Screen".

**Share it as one file**

`python3 build_single.py` writes `dist/tithi-watch.html`: the whole clock,
engine and guide in a single file of about 70 KB. Send it by email, chat or
USB; the other person opens it in a browser. It needs no internet (the
decorative fonts fall back to built-in ones offline). Install-to-home-screen
and offline caching only work on a website, not from a file.

**Place**

The tithi, nakshatra, yoga and karana are the same moment everywhere on
Earth. The place changes the Lagna and the sky ring, sunrise, sunset,
moonrise, moonset, vara and Rahu Kaal. Pick a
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
