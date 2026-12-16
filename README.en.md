# Whale Ferry · 鲸渡

[中文](README.md)　 /　 [Board the ferry](https://odinzx.github.io/whale-ferry-pages/)　 /　 [Seven Seconds](https://odinzx.github.io/whale-ferry/?lang=en)　 /　 [Downloads](https://github.com/odinzx/whale-ferry/releases/tag/v1.0.0)

[![A city of light rides a humpback past the moon](docs/cover.jpg)](https://odinzx.github.io/whale-ferry-pages/)

**Seven seconds before midnight, an entire city came to life.**

Before going to sleep, Karma left an AI an open-ended challenge. *Surprise me.*

The night shift began at **23:59:53**. Six hours and forty-four minutes later, a whale came to shore with a city on its back. The original question made it aboard, too. Somewhere in the city, five Chinese characters and a question mark are waiting to be played.

Whale Ferry is an interactive artwork you can take apart. A railway follows the curve of a whale's back. A working train passes two postal workers. Three mechanical puzzles wind the city toward dawn. You can ride along, make music, or send someone a clockwork letter that plays when they wind it up.

## Give the world seven seconds

**If tomorrow were seven seconds away, what world would you make?**

<p align="center">
<a href="https://odinzx.github.io/whale-ferry/?lang=en#v1=让生命影响生命"><img width="252" src="guide/plates/ticket.jpg" alt="Karma's first ticket. Fourteen columns carry the music."></a>
</p>

The first ticket reads *让生命影响生命* — let one life touch another. Save the picture above. Drop it into [Seven Seconds](https://odinzx.github.io/whale-ferry/?lang=en), then press **Play**. The holes along the bottom carry the notes. No OCR, uploaded images or account required.

[Write a line of your own](https://odinzx.github.io/whale-ferry/?lang=en) · [Watch the seven-second film with sound](https://github.com/odinzx/whale-ferry/releases/download/v1.0.0/Seven-Seconds.mp4) · [Share your work](CONTRIBUTING.md)

The ticket maker is bilingual. The full voyage, workshop and production manual are in Chinese. Try **只看风景** to explore, **登鲸夜航** to play, or **守时** to turn the harbour into a clock.

## Choose your way in

| Time | Entry |
| --- | --- |
| 7 seconds | [Make a musical ticket](https://odinzx.github.io/whale-ferry/?lang=en) |
| 96 seconds | [Watch the film](https://odinzx.github.io/whale-ferry-pages/Whale-Film.mp4) · 19 shots, 2,304 frames |
| One quiet evening | [Board the ferry](https://odinzx.github.io/whale-ferry-pages/) or [explore the seven interactive workshop plates](https://odinzx.github.io/whale-ferry-pages/Whale-Book.html) |
| Offline | [Download the original, all-in-one HTML](https://github.com/odinzx/whale-ferry/releases/download/v1.0.0/Whale-Ferry.html) · about 185 MB |

The hosted voyage is a later personal edition. The source and offline release follow the original, including the film, music box and handbook. The sender's contact card and the separate station project are outside this edition.

## Run locally

Node.js **22.13+** and npm are enough. No model, API key, Blender or database is needed to open the harbour.

```sh
git clone https://github.com/odinzx/whale-ferry.git
cd whale-ferry
npm ci --ignore-scripts --no-audit --no-fund
npm run dev
```

Open [the harbour](http://127.0.0.1:4173/), [your letter](http://127.0.0.1:4173/Letter.html) or [the ticket maker](http://127.0.0.1:4173/Seven.html?lang=en). You can also run `npm run build` and open the HTML files in `output/` directly. Only explicit links to full-size extras require a connection in the light edition.

**First edit.** Change `to`, `from` and `line` in [examples/letter.json](examples/letter.json). Run `npm run letter`. Open `output/Letter.html`. Your words will have punched a new tune into the cylinder. Use a private file under `private/` for personal messages.

**Rebuild the optional full edition.** Download the original v1.0.0 HTML to a separate folder. Run `npm run restore -- "/path/to/Whale-Ferry.html"`, then `npm run edition`. The first command verifies the release and recovers 115 inputs without evaluating the HTML. The second assembles `output/Whale-Ferry.html` from source and the recovered media. [Detailed instructions](guide/MAKE.md)

## Under the hull

- [Mesh](engine/whale.mjs) → [rig](engine/rig.mjs) → [fin clearance](engine/currents.mjs). Try `npm run test:clearance -- --compare` to reproduce a collision in the control and test the corrected motion.
- [Railway](engine/rail.mjs) → [journey](app/voyage.mjs) → [puzzles](app/instruments/law.mjs) → [clockwork letters](parcel/stock.mjs).
- [Text](seven/score.mjs) → [sound synthesis](pier/sleeper.mjs) → [optical score](seven/card.mjs). [Read the ticket format](guide/SCORE.md).
- [Camera direction](film/director.mjs) → [score](music/composer.cpp) → [interactive book](manual/main.mjs). [Notes from the night shift](guide/NIGHT.md).

## Tests and limits

`npm test` checks the mechanisms, puzzle orders, sound, letters, static page and ticket round trips. With Google Chrome installed, run `npm run test:browser` and `npm run test:journey`. The release was exercised on macOS with Node 24.20.0 using desktop, simulated touch and the no-WebGL fallback. Each journey exported two PNGs and one WAV. Physical phones and in-app WeChat browsers remain unverified. Movie export and USDZ support vary by device.

[Report an issue](https://github.com/odinzx/whale-ferry/issues/new?template=bug.yml) · [Contribute](CONTRIBUTING.md)

## Credits and terms

Initiated and directed by [Karma郑](https://github.com/odinzx). Made in collaboration with AI, from concept and artwork through implementation and testing.

**Software is [MIT](LICENSE).** The original art, score, writing, film, models and marks have [separate terms](ARTWORK.md). The original explanatory prose of three named tutorials is CC BY 4.0. [Third-party notices](NOTICE.txt)
