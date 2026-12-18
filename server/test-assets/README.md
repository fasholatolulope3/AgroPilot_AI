# Test media

Used by `npm run test:smoke`. Nothing here is fabricated crop evidence.

| File | What it is | Licence |
|---|---|---|
| `tomato-septoria-1.jpg`, `tomato-septoria-2.jpg` | Real photos of tomato septoria leaf spot (Wikimedia Commons: *Tomato septoria leaf spot 3007 / 3026*), resized to 1600 px | CC0 (public domain) |
| `cassava.jpg` | Real photo of a cassava plant (Wikimedia Commons: *Forestryimages cassava.jpg*), resized to 1600 px | CC BY 3.0 US. Credit: Forestry Images / Bugwood |
| `tomato-video.mp4`, `.webm`, `.mov` | **Not real field footage.** An 8-second slideshow built with ffmpeg from the two CC0 tomato photos, to test video upload, frame extraction and format handling | CC0 (derived from CC0) |
| `blurry.jpg` | The first tomato photo with a heavy blur, to test unclear photos | CC0 (derived) |
| `fake-photo.jpg` | A ~4 KB text file named .jpg, to test content verification | n/a |
| `too-big.jpg` | The first tomato photo padded to ~11 MB, to test the size limit | CC0 (derived) |
| `too-long-35s.mp4` | A 35-second still video, to test the duration limit | CC0 (derived) |

Real phone-recorded footage (an actual crop field filmed on Android/iPhone) has **not** been tested here. Test that by hand.
