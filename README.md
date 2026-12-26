# Altode

**How high up are you right now?**

Altode answers that with one very large number. Under it you get the name of the place you're in, and behind it a sky that changes with your altitude and the time of day. Climb high enough and it starts fading to black.

There are two versions in this repo:

- **The mobile app** (`mobile/`), built with Expo and React Native. This is the main one.
- **The web app** (`src/`), built with Next.js. It's a simpler take on the same idea.

## What the mobile app does

- **Shows your altitude above sea level**, and whether you're climbing, descending or staying put.
- **Paints the sky you're under.** Colours follow solar time at your longitude, so sunset pink turns up around sunset, not whenever your phone's clock says so. Higher up, everything gets darker and greyer.
- **Keeps the small stuff small.** GPS accuracy, air pressure, your highest point since opening the app, and the weather sit quietly at the bottom.
- **Has a signal finder mode**, with a compass that points you towards a cell tower. It's only a demo for now (see below).

## Where the number comes from

Phone GPS is good at telling you where you are and fairly bad at telling you how high. On Android the raw altitude can also be tens of metres off, because it isn't measured from sea level.

So the mobile app ignores GPS altitude. It looks up the ground elevation at your coordinates, then uses the phone's barometer to follow small changes from there. A Kalman filter blends the two, and the accelerometer helps it work out whether you're actually moving. If your phone has no barometer, you still get the ground elevation.

The catch is that the starting point is the *ground*. On the 20th floor, or on a plane, don't expect it to be right.

The code is in [`mobile/lib/AltitudeEngine`](mobile/lib/AltitudeEngine), and the sky lives in [`mobile/lib/SkyEngine.ts`](mobile/lib/SkyEngine.ts).

The web version is simpler: it uses the altitude your browser reports, or the ground elevation if there isn't one.

## Running it

You'll need Node 20.9 or newer. There are no API keys to set up.

### Web

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000) and allow location access.

### Mobile

```bash
cd mobile
npm install
npm run android   # or: npm run ios
```

This makes a native build, so you'll need Android Studio, or Xcode on a Mac. Use a real phone if you can. Emulators don't have much of a barometer, and they rarely go up hills.

## What's not finished

- **The signal finder doesn't find real towers.** It picks a point a few hundred metres away and simulates the signal strength. The compass and distance maths are real; the tower isn't.
- **Satellite count** is always blank on mobile.
- **Some web numbers are placeholders.** In "More Info", only the pressure is live. Accuracy, highest point, satellites and coordinates are fixed values, and the up/down speeds stay at zero.
- **The app icon** is still Expo's default.

Please don't use Altode for anything where being wrong about your altitude could hurt you.

## Your location

Altode has no server or accounts of its own. It does send your coordinates to [Open-Meteo](https://open-meteo.com) for elevation and weather. To turn them into a place name, the web app asks [OpenStreetMap's Nominatim](https://nominatim.openstreetmap.org), and the mobile app uses your phone's built-in geocoder.

## Thanks to

- [Open-Meteo](https://open-meteo.com) for free elevation and weather data
- [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors for place names
- [Six Caps](https://fonts.google.com/specimen/Six+Caps), the tall, narrow typeface behind the big number
