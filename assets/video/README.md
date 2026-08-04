# Videos

Drop MP4 files here using these exact names and they play automatically.
While a file is missing, the poster placeholder is shown instead.

| Filename | Where it appears | Notes |
| --- | --- | --- |
| `hero.mp4` | Home — full-screen hero background | Muted, autoplaying loop. Keep it short (8–15 s) and under ~5 MB. |
| `highlights.mp4` | Home + Gallery — highlight reel | Plays with controls. 30–90 s works well. |
| `clip-01.mp4` | Gallery — "Shadow footwork" tile | Opens in the lightbox. |
| `clip-02.mp4` | Gallery — "Smash technique" tile | Opens in the lightbox. |
| `clip-03.mp4` | Gallery — "Doubles rotation" tile | Opens in the lightbox. |

## Format

Use H.264 MP4 (`.mp4`) — it plays everywhere. To convert and compress with
ffmpeg:

```bash
ffmpeg -i input.mov -vcodec libx264 -crf 26 -preset slow -an hero.mp4
```

`-an` strips the audio track, which is what you want for the hero background
(it is muted anyway) and keeps the file small.

## Instagram clips

To reuse a reel from [@raqvictory_ba](https://www.instagram.com/raqvictory_ba/):
download it from your own account (Instagram → your post → ⋯ → Download, or via
Meta's "Download your information"), then rename the file to one of the names
above and drop it in this folder.
