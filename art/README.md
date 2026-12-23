# Art sources

- `collage.mjs`: the photocopier. Prints the photographs in `art/source` in
  hard black and white and writes them to `src/app/city` (the sheets, used as
  CSS backgrounds) and `public/pictures/collage` (the hand, the television
  and its Qingdao channel).
- `cuts.mjs`: the scissors. Every piece of paper as a list of points; writes
  `src/app/city/cuts.css`.
- `cutout.swift`: lifts a subject off its background with macOS Vision. It
  made `hand.png` and `tv.png` from the photographs, and is needed again only
  for a new cut-out: `swift art/cutout.swift in.jpg out.png`.
- `favicon.mjs`: draws the favicon and the touch icon.
- `crab.aseprite`: the crab, exported by hand (below).

The scripts run from the repository root with `node`.

# Photographs

`art/source` is not in the repository (34 MB). The printed results are, so a
build never needs it. To run `collage.mjs` again, download the photographs
under these names. Their credits are on the site at `/imprint/#photo-credits`;
a new photograph needs an entry there and here, and a licence that allows
commercial use and changes.

| File | Photograph | Licence |
| --- | --- | --- |
| `viaduct.jpg` | [新冠高架路部分路段与胶济铁路平行](https://commons.wikimedia.org/wiki/File:%E6%96%B0%E5%86%A0%E9%AB%98%E6%9E%B6%E8%B7%AF%E9%83%A8%E5%88%86%E8%B7%AF%E6%AE%B5%E4%B8%8E%E8%83%B6%E6%B5%8E%E9%93%81%E8%B7%AF%E5%B9%B3%E8%A1%8C.jpg), 又黑蜗壳 | CC BY-SA 4.0 |
| `oldtown.jpg` | [中山路最高楼——青岛百盛大厦](https://commons.wikimedia.org/wiki/File:%E4%B8%AD%E5%B1%B1%E8%B7%AF%E6%9C%80%E9%AB%98%E6%A5%BC%E2%80%94%E2%80%94%E9%9D%92%E5%B2%9B%E7%99%BE%E7%9B%9B%E5%A4%A7%E5%8E%A6.jpg), 又黑蜗壳 | CC BY-SA 4.0 |
| `depot.jpg` | [青岛地铁安顺路车辆基地](https://commons.wikimedia.org/wiki/File:%E9%9D%92%E5%B2%9B%E5%9C%B0%E9%93%81%E5%AE%89%E9%A1%BA%E8%B7%AF%E8%BD%A6%E8%BE%86%E5%9F%BA%E5%9C%B0.jpg), 又黑蜗壳 | CC BY-SA 4.0 |
| `neon.jpg` | [Qingdao at night](https://commons.wikimedia.org/wiki/File:Qingdao_at_night.jpg), hani.img | CC BY 2.0 |
| `hand.jpg` | [La main de Madame Hugo](https://commons.wikimedia.org/wiki/File:Auguste_Vacquerie_-_La_main_de_Madame_Hugo_-_Google_Art_Project.jpg), Auguste Vacquerie, about 1853 | public domain |
| `tv.jpg` | [Vintage television](https://www.rawpixel.com/image/5904973/vintage-television-free-public-domain-cc0-photo), rawpixel | CC0 |

The adapted CC BY-SA photographs (`viaduct`, `oldtown`, `depot`) stay under
CC BY-SA 4.0. That covers the pictures, not the code of this site.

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
