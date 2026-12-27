# Cinnamon's Snack Dash

A cheerful, fully offline arcade and pet-care game for children ages 4 and up, by Level 29 Entertainment, Houston, TX.

Designed as a flat paid app ($0.99 or $1.99). There are no ads, in-app purchases, accounts, chat, or analytics. All stars are earned through play.

## Play

- **Snack Dash:** a friendly 60-second round.
- **Cozy Free Play:** endless bouncing with no timer.
- Tap to move Cinnamon, swipe left or right, and swipe up to flutter. Tap rainbow bubbles to pop them.
- On-screen buttons and keyboard arrows/Space also work. Escape or P pauses.
- Counters give a normal bounce, pillows bounce higher, and trampolines give a rainbow boost.
- Missing a platform brings a gentle cloud rescue. There are no lives or penalties.
- Spend stars in **Closet & Room** on 6 hats, 6 outfits, 5 interactive toys, and 4 room themes. Progress saves locally on the device.
- **Parents** opens a randomized multiplication gate. Only after solving it can a parent see privacy information, support, and external links.

## Development

Requires Node.js 24 or newer.

```sh
npm install
npm run dev
npm test
npm run build
npm run preview
```

The production web build is written to `dist/`.

Optional browser verification requires Playwright or Playwright Core and Google Chrome:

```sh
node scripts/browser-check.mjs
```

## Capacitor

App ID: `com.level29ent.cinnamonssnackdash`.

Native Android and iOS projects are included with the custom Cinnamon icon.

```sh
npm run cap:sync
npx cap open android
npx cap open ios
```

iOS builds require macOS and Xcode. If native assets need to be reapplied, run `python3 scripts/configure-native.py` (requires Pillow).

Before store submission, select the appropriate age ratings and complete the store's privacy declarations: Apple Kids Category, ages 5 and under (or the applicable Kids band), and Google Play Families, with no data collection and no advertising. Store review remains the publisher's responsibility.

## Support

Level 29 Entertainment  
Houston, TX  
admin@level29ent.com  
https://level29ent.com
