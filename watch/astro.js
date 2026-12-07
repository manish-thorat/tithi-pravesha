/*
 * Tithi Watch: astronomy and panchang engine
 * ==========================================
 * Self-contained JavaScript (no libraries, no network) that computes the
 * live panchang the watch face shows:
 *
 *   tithi, paksha, nakshatra + pada, yoga, karana, vara, rashis of Sun
 *   and Moon, amanta lunar month (with adhika detection), sunrise, sunset,
 *   Rahu Kaal, Lagna, moonrise and moonset, Samvatsara and Ritu, and the
 *   start and end time of every limb.
 *
 * Positions come from the classical analytic theories in Jean Meeus,
 * "Astronomical Algorithms" (Sun: ch. 25, Moon: ch. 47 main terms).
 * Sidereal positions use the Lahiri (Chitrapaksha) ayanamsa, the same
 * ayanamsa the Python engine (PyJHora / Swiss Ephemeris) uses.
 * Checked against the Swiss Ephemeris: tithi and nakshatra boundaries agree
 * to within about a minute, sunrise and sunset to within about a minute.
 *
 * Works in the browser (window.Panchang) and in Node (require).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Panchang = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const D2R = Math.PI / 180;
  const R2D = 180 / Math.PI;
  const sin = (d) => Math.sin(d * D2R);
  const cos = (d) => Math.cos(d * D2R);
  const norm360 = (d) => ((d % 360) + 360) % 360;
  const norm180 = (d) => { d = norm360(d); return d > 180 ? d - 360 : d; };

  // ── Names ─────────────────────────────────────────────────────────────────
  const TITHI = [
    "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami",
    "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
    "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima",
    "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami",
    "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
    "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Amavasya",
  ];
  const NAKSHATRA = [
    "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
    "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni",
    "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha",
    "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana",
    "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada",
    "Revati",
  ];
  const YOGA = [
    "Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda",
    "Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata",
    "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyan", "Parigha",
    "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra",
    "Vaidhriti",
  ];
  const KARANA_MOVABLE = ["Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti"];
  const RASHI = [
    "Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya",
    "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Mina",
  ];
  const VARA = [
    "Ravivara", "Somavara", "Mangalavara", "Budhavara",
    "Guruvara", "Shukravara", "Shanivara",
  ];
  const VARA_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MASA = [
    "Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada",
    "Ashwin", "Kartika", "Margashirsha", "Pausha", "Magha", "Phalguna",
  ];
  const SAMVATSARA = [
    "Prabhava", "Vibhava", "Shukla", "Pramoda", "Prajapati", "Angirasa",
    "Shrimukha", "Bhava", "Yuva", "Dhatu", "Ishvara", "Bahudhanya",
    "Pramathi", "Vikrama", "Vrisha", "Chitrabhanu", "Svabhanu", "Tarana",
    "Parthiva", "Vyaya", "Sarvajit", "Sarvadhari", "Virodhi", "Vikriti",
    "Khara", "Nandana", "Vijaya", "Jaya", "Manmatha", "Durmukhi",
    "Hevilambi", "Vilambi", "Vikari", "Sharvari", "Plava", "Shubhakrit",
    "Shobhakrit", "Krodhi", "Vishvavasu", "Parabhava", "Plavanga", "Kilaka",
    "Saumya", "Sadharana", "Virodhikrit", "Paridhavi", "Pramadi", "Ananda",
    "Rakshasa", "Nala", "Pingala", "Kalayukti", "Siddharthi", "Raudra",
    "Durmati", "Dundubhi", "Rudhirodgari", "Raktakshi", "Krodhana", "Akshaya",
  ];
  const RITU = ["Vasanta", "Grishma", "Varsha", "Sharad", "Hemanta", "Shishira"];
  // Rahu Kaal: which eighth of the daytime (1-based), Sunday first.
  const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];

  function karanaName(k) { // k = 0..59, half-tithi index from new moon
    if (k === 0) return "Kimstughna";
    if (k === 57) return "Shakuni";
    if (k === 58) return "Chatushpada";
    if (k === 59) return "Naga";
    return KARANA_MOVABLE[(k - 1) % 7];
  }

  // ── Time ──────────────────────────────────────────────────────────────────
  const msToJd = (ms) => ms / 86400000 + 2440587.5;   // UT Julian day
  const jdToMs = (jd) => (jd - 2440587.5) * 86400000;

  // Delta T (TT − UT) in seconds, Espenak & Meeus polynomials.
  function deltaT(jd) {
    const y = 2000 + (jd - 2451545) / 365.25;
    if (y >= 2005 && y < 2050) {
      const t = y - 2000;
      return 62.92 + 0.32217 * t + 0.005589 * t * t;
    }
    if (y >= 1986 && y < 2005) {
      const t = y - 2000;
      return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t ** 3 +
        0.000651814 * t ** 4 + 0.00002373599 * t ** 5;
    }
    if (y >= 1961 && y < 1986) {
      const t = y - 1975;
      return 45.45 + 1.067 * t - t * t / 260 - t ** 3 / 718;
    }
    if (y >= 1941 && y < 1961) {
      const t = y - 1950;
      return 29.07 + 0.407 * t - t * t / 233 + t ** 3 / 2547;
    }
    if (y >= 2050 && y < 2150) {
      return -20 + 32 * ((y - 1820) / 100) ** 2 - 0.5628 * (2150 - y);
    }
    const u = (y - 1820) / 100;
    return -20 + 32 * u * u;
  }

  const centuriesTT = (jdUT) => (jdUT + deltaT(jdUT) / 86400 - 2451545) / 36525;

  // ── Sun (Meeus ch. 25) ────────────────────────────────────────────────────
  // Geometric true longitude corrected for aberration, mean equinox of date
  // (no nutation). Accurate to ~0.01°.
  function sunLongitude(T) {
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M) +
      (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M);
    return norm360(L0 + C - 0.00569);
  }

  // ── Moon (Meeus ch. 47, longitude terms of table 47.A) ───────────────────
  // [D, M, M', F, coefficient in 1e-6 degrees]
  const MOON_TERMS = [
    [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314],
    [0, 0, 2, 0, 213618], [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332],
    [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066], [2, 0, 1, 0, 53322],
    [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720],
    [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528],
    [0, 0, 1, -2, 10980], [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034],
    [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888], [2, 1, 0, 0, -6766],
    [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036],
    [2, 0, 2, 0, 3994], [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665],
    [0, 1, -2, 0, -2689], [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390],
    [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236], [0, 1, 2, 0, -2120],
    [0, 2, 0, 0, -2069], [2, -2, -1, 0, 2048], [2, 0, 1, -2, -1773],
    [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1215], [0, 0, 2, 2, -1110],
    [3, 0, -1, 0, -892], [2, 1, 1, 0, -810], [4, -1, -2, 0, 759],
    [0, 2, -1, 0, -713], [2, 2, -1, 0, -700], [2, 1, -2, 0, 691],
    [2, -1, 0, -2, 596], [4, 0, 1, 0, 549], [0, 0, 4, 0, 537],
    [4, -1, 0, 0, 520], [1, 0, -2, 0, -487], [2, 1, 0, -2, -399],
    [0, 0, 2, -2, -381], [1, 1, 1, 0, 351], [3, 0, -2, 0, -340],
    [4, 0, -3, 0, 330], [2, -1, 2, 0, 327], [0, 2, 1, 0, -323],
    [1, 1, -1, 0, 299], [2, 0, 3, 0, 294],
  ];

  // Geocentric longitude, mean equinox of date (no nutation). ~10" accuracy.
  function moonLongitude(T) {
    const T2 = T * T, T3 = T2 * T, T4 = T3 * T;
    const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000;
    const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000;
    const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000;
    const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000;
    const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000;
    const A1 = 119.75 + 131.849 * T;
    const A2 = 53.09 + 479264.29 * T;
    const E = 1 - 0.002516 * T - 0.0000074 * T2;
    let sl = 0;
    for (const [d, m, mp, f, c] of MOON_TERMS) {
      let term = c * sin(d * D + m * M + mp * Mp + f * F);
      if (m === 1 || m === -1) term *= E;
      else if (m === 2 || m === -2) term *= E * E;
      sl += term;
    }
    sl += 3958 * sin(A1) + 1962 * sin(Lp - F) + 318 * sin(A2);
    return norm360(Lp + sl / 1e6);
  }

  // Nutation in longitude (degrees), short series.
  function nutationLon(T) {
    const om = 125.04452 - 1934.136261 * T;
    const L = 280.4665 + 36000.7698 * T;
    const Lp = 218.3165 + 481267.8813 * T;
    return (-17.2 * sin(om) - 1.32 * sin(2 * L) - 0.23 * sin(2 * Lp) + 0.21 * sin(2 * om)) / 3600;
  }

  // Moon's ecliptic latitude (Meeus table 47.B, main terms). ~0.01° accuracy.
  // [D, M, M', F, coefficient in 1e-6 degrees]
  const MOON_LAT_TERMS = [
    [0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693],
    [2, 0, 0, -1, 173237], [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271],
    [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198], [2, 0, 1, -1, 9266],
    [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324],
    [2, 0, 1, 1, 4200], [2, 1, 0, -1, -3359], [2, -1, -1, 1, 2463],
    [2, -1, 0, 1, 2211], [2, -1, -1, -1, 2065], [0, 1, -1, -1, -1870],
    [4, 0, -1, -1, 1828], [0, 1, 0, 1, -1794], [0, 0, 0, 3, -1749],
    [0, 1, -1, 1, -1565], [1, 0, 0, 1, -1491], [0, 1, 1, 1, -1475],
    [0, 1, 1, -1, -1410], [0, 1, 0, -1, -1344], [1, 0, 0, -1, -1335],
    [0, 0, 3, 1, 1107], [4, 0, 0, -1, 1021], [4, 0, -1, 1, 833],
  ];

  function moonLatitude(T) {
    const T2 = T * T;
    const Lp = 218.3164477 + 481267.88123421 * T;
    const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T2;
    const M = 357.5291092 + 35999.0502909 * T;
    const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T2;
    const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T2;
    const A1 = 119.75 + 131.849 * T;
    const A3 = 313.45 + 481266.484 * T;
    const E = 1 - 0.002516 * T - 0.0000074 * T2;
    let sb = 0;
    for (const [d, m, mp, f, c] of MOON_LAT_TERMS) {
      let term = c * sin(d * D + m * M + mp * Mp + f * F);
      if (m !== 0) term *= E;
      sb += term;
    }
    sb += -2235 * sin(Lp) + 382 * sin(A3) + 175 * sin(A1 - F) + 175 * sin(A1 + F) +
      127 * sin(Lp - Mp) - 115 * sin(Lp + Mp);
    return sb / 1e6;
  }

  function trueObliquity(T) {
    const om = 125.04452 - 1934.136261 * T;
    return 23.439291 - 0.0130042 * T + 0.00256 * cos(om);
  }

  function eclToEq(lam, beta, eps) {
    const ra = norm360(Math.atan2(sin(lam) * cos(eps) - Math.tan(beta * D2R) * sin(eps), cos(lam)) * R2D);
    const dec = Math.asin(sin(beta) * cos(eps) + cos(beta) * sin(eps) * sin(lam)) * R2D;
    return { ra, dec };
  }

  function moonEquatorial(jd) {
    const T = centuriesTT(jd);
    return eclToEq(moonLongitude(T) + nutationLon(T), moonLatitude(T), trueObliquity(T));
  }

  // Sidereal (Lahiri) ascendant, the Lagna, for a UT Julian day and place.
  function ascendant(jd, lat, lon) {
    const T = centuriesTT(jd);
    const eps = trueObliquity(T);
    const ramc = norm360(gmst(jd) + nutationLon(T) * cos(eps) + lon);
    const asc = Math.atan2(cos(ramc), -(sin(ramc) * cos(eps) + Math.tan(lat * D2R) * sin(eps))) * R2D;
    return norm360(asc - lahiriAyanamsa(T));
  }

  // Altitude (degrees) of a body with given RA/Dec at jd for a place.
  function altitude(jd, ra, dec, lat, lon) {
    const H = gmst(jd) + lon - ra;
    return Math.asin(sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(H)) * R2D;
  }

  // Moonrise and moonset between jd0 and jd1 (upper limb, refraction and
  // parallax: altitude +0.125°). Each is null if it doesn't happen.
  function moonRiseSet(jd0, jd1, lat, lon) {
    const h0 = 0.125;
    const f = (jd) => { const q = moonEquatorial(jd); return altitude(jd, q.ra, q.dec, lat, lon) - h0; };
    let rise = null, set = null;
    const step = 1 / 24;
    let a = jd0, fa = f(a);
    while (a < jd1 && (rise === null || set === null)) {
      const b = Math.min(a + step, jd1), fb = f(b);
      if ((fa < 0) !== (fb < 0)) {
        let lo = a, hi = b, flo = fa;
        for (let i = 0; i < 30; i++) {
          const mid = (lo + hi) / 2, fm = f(mid);
          if ((fm < 0) === (flo < 0)) { lo = mid; flo = fm; } else hi = mid;
        }
        if (fa < 0 && rise === null) rise = (lo + hi) / 2;
        if (fa >= 0 && set === null) set = (lo + hi) / 2;
      }
      a = b; fa = fb;
    }
    return { rise, set };
  }

  // ── Lahiri ayanamsa (mean, i.e. without nutation) ───────────────────────
  // Value at J2000 matched to the Swiss Ephemeris SIDM_LAHIRI, carried
  // forward with the IAU general precession in longitude.
  function lahiriAyanamsa(T) {
    return 23.857092 + (5028.796195 * T + 1.1054348 * T * T) / 3600;
  }

  // Sidereal (Lahiri) longitudes of Sun and Moon at a UT Julian day.
  function siderealSunMoon(jd) {
    const T = centuriesTT(jd);
    const ay = lahiriAyanamsa(T);
    return {
      sun: norm360(sunLongitude(T) - ay),
      moon: norm360(moonLongitude(T) - ay),
    };
  }

  // ── The five-limb "angles" whose divisions define each limb ──────────────
  const LIMBS = {
    tithi: { span: 12, count: 30, angle: (p) => norm360(p.moon - p.sun), rate: 12.19 },
    nakshatra: { span: 360 / 27, count: 27, angle: (p) => p.moon, rate: 13.18 },
    yoga: { span: 360 / 27, count: 27, angle: (p) => norm360(p.moon + p.sun), rate: 14.16 },
    karana: { span: 6, count: 60, angle: (p) => norm360(p.moon - p.sun), rate: 12.19 },
    sunRashi: { span: 30, count: 12, angle: (p) => p.sun, rate: 0.9856 },
    moonRashi: { span: 30, count: 12, angle: (p) => p.moon, rate: 13.18 },
  };

  // Find the UT Julian day near jdGuess where the limb's angle equals target.
  function solveAngle(limb, target, jdGuess) {
    let jd = jdGuess;
    for (let i = 0; i < 30; i++) {
      const a = limb.angle(siderealSunMoon(jd));
      const diff = norm180(target - a);
      // numerical rate (deg/day) over one hour
      const a2 = limb.angle(siderealSunMoon(jd + 1 / 24));
      let rate = norm180(a2 - a) * 24;
      if (!(rate > 0.05)) rate = limb.rate;
      const step = diff / rate;
      jd += step;
      if (Math.abs(step) < 1e-6) break; // < 0.1 s
    }
    return jd;
  }

  // Current division of a limb, plus when it started and when it ends.
  function limbAt(name, jd, p) {
    const limb = LIMBS[name];
    const a = limb.angle(p || siderealSunMoon(jd));
    const idx = Math.floor(a / limb.span) % limb.count;
    const into = a - idx * limb.span;
    const startTarget = idx * limb.span;
    const endTarget = norm360((idx + 1) * limb.span);
    const start = solveAngle(limb, startTarget, jd - into / limb.rate);
    const end = solveAngle(limb, endTarget, jd + (limb.span - into) / limb.rate);
    return { index: idx, fraction: into / limb.span, startJd: start, endJd: end };
  }

  // ── Sunrise / sunset ─────────────────────────────────────────────────────
  function sunEquatorial(jd) {
    const T = centuriesTT(jd);
    const om = 125.04 - 1934.136 * T;
    const lam = sunLongitude(T) + nutationLon(T);
    const eps = 23.439291 - 0.0130042 * T + 0.00256 * cos(om);
    const ra = norm360(Math.atan2(cos(eps) * sin(lam), cos(lam)) * R2D);
    const dec = Math.asin(sin(eps) * sin(lam)) * R2D;
    return { ra, dec };
  }

  function gmst(jd) {
    const T = (jd - 2451545) / 36525;
    return norm360(280.46061837 + 360.98564736629 * (jd - 2451545) +
      0.000387933 * T * T - T * T * T / 38710000);
  }

  // Rise (sign = -1) or set (sign = +1) of the Sun's upper limb, with standard
  // refraction (altitude −0.833°), nearest to jdGuess. Null if none that day.
  function sunEvent(jdGuess, lat, lon, sign) {
    const h0 = -0.8333;
    let jd = jdGuess;
    for (let i = 0; i < 10; i++) {
      const { ra, dec } = sunEquatorial(jd);
      const cosH = (sin(h0) - sin(lat) * sin(dec)) / (cos(lat) * cos(dec));
      if (cosH < -1 || cosH > 1) return null; // midnight sun / polar night
      const H0 = Math.acos(cosH) * R2D;
      const lha = norm180(gmst(jd) + lon - ra);
      const step = norm180(sign * H0 - lha) / 360.98564736629;
      jd += step;
      if (Math.abs(step) < 1e-6) break;
    }
    return jd;
  }

  // Sunrise and sunset for the local calendar date containing `ms`,
  // using tzOffsetMin (minutes east of UTC) to define "local".
  function sunTimesForLocalDate(ms, lat, lon, tzOffsetMin) {
    const localMs = ms + tzOffsetMin * 60000;
    const localMidnight = Math.floor(localMs / 86400000) * 86400000 - tzOffsetMin * 60000;
    const noonJd = msToJd(localMidnight + 12 * 3600000 - (lon / 15 - tzOffsetMin / 60) * 3600000);
    const rise = sunEvent(noonJd - 0.25, lat, lon, -1);
    const set = sunEvent(noonJd + 0.25, lat, lon, +1);
    return { rise, set, localMidnightMs: localMidnight };
  }

  // ── Lunar month (amanta) ────────────────────────────────────────────────
  function newMoonBefore(jd) {
    const el = LIMBS.tithi.angle(siderealSunMoon(jd));
    return solveAngle(LIMBS.tithi, 0, jd - el / 12.19);
  }

  function lunarMonth(jd) {
    const nm1 = newMoonBefore(jd);
    const nm2 = solveAngle(LIMBS.tithi, 0, nm1 + 29.53);
    const r1 = Math.floor(siderealSunMoon(nm1).sun / 30);
    const r2 = Math.floor(siderealSunMoon(nm2).sun / 30);
    // Month is named after the Sun's sign at the new moon that opens it:
    // new moon with Sun in Mina opens Chaitra, Mesha opens Vaishakha, ...
    const idx = (r1 + 1) % 12;
    return { index: idx, name: MASA[idx], adhika: r1 === r2, startJd: nm1, endJd: nm2 };
  }

  // ── Full panchang for a moment and place ─────────────────────────────────
  /**
   * @param {number} ms          epoch milliseconds (Date.now())
   * @param {number} lat         latitude, degrees north
   * @param {number} lon         longitude, degrees east
   * @param {number} tzOffsetMin minutes east of UTC (−new Date().getTimezoneOffset())
   */
  function compute(ms, lat, lon, tzOffsetMin) {
    const jd = msToJd(ms);
    const p = siderealSunMoon(jd);
    const elong = norm360(p.moon - p.sun);

    const t = limbAt("tithi", jd, p);
    const n = limbAt("nakshatra", jd, p);
    const y = limbAt("yoga", jd, p);
    const k = limbAt("karana", jd, p);
    const sr = limbAt("sunRashi", jd, p);
    const mr = limbAt("moonRashi", jd, p);
    const month = lunarMonth(jd);

    // The Hindu day runs sunrise to sunrise.
    let today = sunTimesForLocalDate(ms, lat, lon, tzOffsetMin);
    let dayStartMs = today.localMidnightMs;
    if (today.rise !== null && jd < today.rise) {
      dayStartMs -= 86400000;
      today = sunTimesForLocalDate(dayStartMs + 43200000, lat, lon, tzOffsetMin);
    }
    const tomorrow = sunTimesForLocalDate(dayStartMs + 86400000 + 43200000, lat, lon, tzOffsetMin);
    const weekday = new Date(dayStartMs + tzOffsetMin * 60000).getUTCDay();

    let rahu = null;
    if (today.rise !== null && today.set !== null) {
      const part = (today.set - today.rise) / 8;
      const s = today.rise + (RAHU_PART[weekday] - 1) * part;
      rahu = { start: jdToMs(s), end: jdToMs(s + part) };
    }

    const toMs = (x) => (x === null ? null : jdToMs(x));

    // Moonrise / moonset during the current local calendar date.
    const localMid = Math.floor((ms + tzOffsetMin * 60000) / 86400000) * 86400000 - tzOffsetMin * 60000;
    const moonRS = moonRiseSet(msToJd(localMid), msToJd(localMid + 86400000), lat, lon);

    // Samvatsara (60-year cycle) and Shaka year turn at Chaitra Shukla Pratipada.
    const gMonth = new Date(ms + tzOffsetMin * 60000).getUTCMonth(); // 0 = January
    const gYear = new Date(ms + tzOffsetMin * 60000).getUTCFullYear();
    const shaka = gYear - (gMonth <= 3 && month.index >= 9 ? 79 : 78);
    const samvatsara = SAMVATSARA[(((shaka - 1909) % 60) + 60) % 60];

    const lagnaLon = ascendant(jd, lat, lon);
    const tithiNum = t.index + 1;
    return {
      ms,
      sun: p.sun,
      moon: p.moon,
      elongation: elong,
      illumination: (1 - cos(elong)) / 2,
      tithi: {
        number: tithiNum,
        inPaksha: ((tithiNum - 1) % 15) + 1,
        name: TITHI[t.index],
        paksha: tithiNum <= 15 ? "Shukla" : "Krishna",
        fraction: t.fraction,
        start: toMs(t.startJd), end: toMs(t.endJd),
        next: TITHI[(t.index + 1) % 30],
      },
      nakshatra: {
        number: n.index + 1,
        name: NAKSHATRA[n.index],
        pada: Math.floor(n.fraction * 4) + 1,
        fraction: n.fraction,
        start: toMs(n.startJd), end: toMs(n.endJd),
        next: NAKSHATRA[(n.index + 1) % 27],
      },
      yoga: {
        number: y.index + 1, name: YOGA[y.index], fraction: y.fraction,
        start: toMs(y.startJd), end: toMs(y.endJd), next: YOGA[(y.index + 1) % 27],
      },
      karana: {
        number: k.index + 1, name: karanaName(k.index), fraction: k.fraction,
        start: toMs(k.startJd), end: toMs(k.endJd), next: karanaName((k.index + 1) % 60),
      },
      sunRashi: { name: RASHI[sr.index], index: sr.index, end: toMs(sr.endJd) },
      moonRashi: { name: RASHI[mr.index], index: mr.index, end: toMs(mr.endJd) },
      masa: { name: month.name, adhika: month.adhika, start: toMs(month.startJd), end: toMs(month.endJd) },
      vara: { index: weekday, name: VARA[weekday], english: VARA_EN[weekday] },
      sunrise: toMs(today.rise),
      sunset: toMs(today.set),
      nextSunrise: toMs(tomorrow.rise),
      rahuKaal: rahu,
      moonrise: toMs(moonRS.rise),
      moonset: toMs(moonRS.set),
      lagna: { lon: lagnaLon, rashi: RASHI[Math.floor(lagnaLon / 30)], degree: lagnaLon % 30 },
      samvatsara: { name: samvatsara, shaka },
      ritu: RITU[Math.floor(month.index / 2)],
    };
  }

  return {
    compute,
    siderealSunMoon,
    ascendant,
    moonRiseSet,
    moonLatitude,
    centuriesTT,
    sunTimesForLocalDate,
    lahiriAyanamsa,
    msToJd, jdToMs,
    names: { TITHI, NAKSHATRA, YOGA, RASHI, VARA, VARA_EN, MASA, SAMVATSARA, RITU },
  };
});
