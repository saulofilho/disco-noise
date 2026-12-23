# DISCO NOISE

Vinyl noise to play next to your music. Start a track in Spotify (or anywhere else), drop the needle here, and hear both.

- **Your record has its own scratches.** The album name is the seed: it sets the sleeve colour, the label and where the vinyl is scratched. The same name always gives the same record.
- **You hear what you see.** Each scratch clicks as it passes the needle, once per turn: every 1.8 seconds, at 33⅓ rpm.
- **A side lasts 20 minutes.** Then the needle stays in the locked groove until you flip the record. Side B has different scratches.
- **Dust, Wear, Hum.** Crackle, surface hiss and motor rumble.
- **Sleeve.** Pick another colour for the album you are playing. It is remembered for that album; click it again to go back to the album's own colour.

Click the grooves to place the needle, or the label to drop and lift it. The space bar does the same.

It does not connect to Spotify: there is no login, and your computer mixes the two sounds. On phones, the browser may stop the noise when the screen locks.

## Run

No build and no dependencies. All sound is generated with Web Audio, without samples.

```bash
python3 -m http.server 9263
```

`index.html` is the page, `disco.js` the sound and drawing, and `moodboard.html` the original mood board (in Portuguese).
