# Art sources

- `collage.mjs`: the photocopier. Prints the photographs in `art/source` in
  hard black and white and writes them to `src/app/city/<city>` (the sheets,
  used as CSS backgrounds) and `public/pictures/collage` (the hand, the
  television and each city's channel on it). The portrait
  (`public/pictures/portrait.webp`) is cut the same way but keeps its colours.
- `cuts.mjs`: the scissors. Writes every piece of paper, a list of points, and
  the print each city's room is folded from to `src/app/city/cuts.css`. It
  needs no photographs, and CI fails when the file is not up to date.
- `eyes.mjs`: the eyes on VailNote's plate, for the same two tools.
- `cities`: what the two tools above work on, one file per city: the crops,
  how each is printed, and the corners of every piece. After changing a crop,
  run both.
- `cutout.swift`: lifts a subject off its background with macOS Vision
  (below).
- `favicon.mjs`: draws the favicon and the touch icon.
- `crab.aseprite`: the crab, exported by hand (below).

The scripts run from the repository root with `node`.

# Photographs

The cities are Kiel (the English pages) and Qingdao (the Chinese ones) in
Emil's own photographs, taken with a phone in 2026.
`art/source` is not in the repository: the originals are his, and they carry
the time, the place and the device they were taken with. The scripts drop all
of it, so only the printed results are published, and a build never needs the
sources. To run `collage.mjs` again, copy the photographs to `art/source`
under the names below and lift the hand and the television off their backgrounds:

```sh
swift art/cutout.swift art/source/hand.jpg art/source/hand.png
swift art/cutout.swift art/source/tv.jpg art/source/tv.png
```

`node art/collage.mjs kiel/tower qingdao/pier` prints only those
photographs.

The credits are on the site at `/imprint/#photo-credits`; a new photograph
needs an entry there and here, and a found one needs a licence that allows
commercial use and changes.

| File | Photograph | Rights |
| --- | --- | --- |
| `kiel/university.jpg` | The tower block of Kiel University and the brick house in front of it | © Emil Krebs |
| `kiel/campus.jpg` | A brick building at the science park | © Emil Krebs |
| `kiel/railing.jpg` | The quay by night, with its railing and the harbour behind it | © Emil Krebs |
| `kiel/quay.jpg` | The other end of the railing, at dawn | © Emil Krebs |
| `kiel/promenade.jpg` | The promenade by night | © Emil Krebs |
| `kiel/harbour.jpg` | The harbour by night | © Emil Krebs |
| `kiel/tower.jpg` | The building at the harbour where TypeFox has its office | © Emil Krebs |
| `kiel/wheel.jpg` | The view from the TypeFox office: the bridge and the Ferris wheel | © Emil Krebs |
| `qingdao/city.jpg` | The city under the Laoshan mountains | © Emil Krebs |
| `qingdao/metro.jpg` | Stairs into the metro | © Emil Krebs |
| `qingdao/towers.jpg` | Towers behind the beach at dusk | © Emil Krebs |
| `qingdao/skyline.jpg` | The skyline from the water | © Emil Krebs |
| `qingdao/shore.jpg` | The walkway on the shore | © Emil Krebs |
| `qingdao/pier.jpg` | Zhanqiao pier at night | © Emil Krebs |
| `portrait.png` | Emil, cut out by hand in Affinity, the empty margin trimmed off | © Emil Krebs |
| `eyes/pierson.jpg` | [Scherzo di Follia](https://www.metmuseum.org/art/collection/search/285608), Pierre-Louis Pierson, 1861-67, printed about 1930, The Metropolitan Museum of Art | CC0 |
| `hand.jpg` | [La main de Madame Hugo](https://commons.wikimedia.org/wiki/File:Auguste_Vacquerie_-_La_main_de_Madame_Hugo_-_Google_Art_Project.jpg), Auguste Vacquerie, about 1853 | public domain |
| `tv.jpg` | [Vintage television](https://www.rawpixel.com/image/5904973/vintage-television-free-public-domain-cc0-photo), rawpixel | CC0 |

# Crab sprite

`crab.aseprite` is the editable source of the footer easter egg
(`src/app/components/crab-sprite.tsx`). The shipped runtime asset is the
exported strip `public/pictures/easter-egg/crab-sprite.png`; the component
reads only that PNG, never this file. Keep this folder out of `public/` so
the source is in the repo but not served to visitors.

## Sheet contract

- 8 frames, 32x40 each, one horizontal row (256x40), exported at 1x with no
  trim and no padding.
- Frame order is the component's `FRAMES` index map: 0 sit, 1 sit-blink,
  2 stand, 3 stand-blink, 4 wave-1, 5 wave-2, 6 walk-1, 7 walk-2. The second
  frame of sit/stand is the closed-eye blink variant.
- Aseprite tags mirror the poses: sit = 0-1, stand = 2-3, wave = 4-5,
  walk = 6-7.
- One layer ("crab") with a black outline.

## Re-export

```sh
aseprite -b art/crab.aseprite \
    --sheet public/pictures/easter-egg/crab-sprite.png \
    --sheet-type horizontal --sheet-columns 8 --sheet-rows 1
```

(On macOS the CLI lives at
`/Applications/Aseprite.app/Contents/MacOS/aseprite`.)

The component picks poses by index, so reordering frames or resizing the
canvas silently swaps or breaks poses; keep the contract above. Sanity-check
the export before committing:
`sips -g pixelWidth -g pixelHeight public/pictures/easter-egg/crab-sprite.png`
must report 256x40. The PNG is served as-is (CSS background); `npm run build`
refreshes the responsive variants like any other picture.
