# 一隻紙鳥的導覽：Cinematic Deck 重點

A seven-scene cinematic deck that explains Cinematic Deck itself, built with this repo's engine.
The paper magpie walks a presenter through six key points, and each scene ends on a recap slide.

| # | Scene | Recap slide |
|---|---|---|
| 1 | 書房・講稿桌（desk） | Cinematic Deck 是什麼 |
| 2 | 稻田小路（paddy） | 故事骨架：主角與夥伴 |
| 3 | 溪邊渡口（river） | 重點投影片：教學的契約 |
| 4 | 山間鐵道（rail） | 九個階段的製作線 |
| 5 | 峽谷吊橋（gorge） | 效能就是測試 |
| 6 | 老街夜空（lanterns） | 一個檔案，帶著走 |
| 7 | 終章（finale） | the six titles as one map |

**Watch it:** open `docs/keypoints/index.html` in Chrome, Edge or Safari (one offline file).
Click or → to advance, K to pause, S to jump to the slide, T for the outline, A for autoplay; `?auto` plays it as a film.

## Files

- `STORY.md`: premise, cast, scene table
- `script.js`: every word on screen (captions, headlines, speaker notes, slides)
- `scenes/*.js`: one file per scene; `scenes/lib/` is a copy of the showcase kits plus `kp.js` (shared helpers)
- `assets/keyart.webp`: a render of the lanterns scene; `assets/pov_phone.webp` is reused from the showcase
- `audio/`: music beds reused from the showcase (see `deck/audio/README.md` for their source)

## Build

Needs the fonts set up as in the main README (`fonts-src/` → `python -I engine/tools/make-fonts.py`).

```bash
npm run lint:keypoints
npm run build:keypoints   # → docs/keypoints/index.html
```
