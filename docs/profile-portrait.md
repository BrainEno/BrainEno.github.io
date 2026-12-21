# Intro portrait · uncropped silverpoint self-portrait on pure black

`public/images/profilephoto.jpg` (1200×1260) is a deterministic derivative of
the uncropped green-ink-on-white self-portrait (`IMG_2848.jpeg`, 1008×1058)
supplied directly by the author. Every hair strand and shoulder curve stays
inside the frame so the figure floats directly on the dark stage instead of
reading as a cropped photograph.

## Processing (deterministic, no redrawn lines)

1. Scale the 1008×1058 source cleanly (`lanczos3`, fit `inside`) to 1080×1134
   and pad onto a 1200×1260 pure white canvas (60 px horizontal margin, 46 px
   top, 80 px bottom) so outer strokes are never clipped.
2. Convert dark-green pen strokes on white paper into luminous chalk-ivory
   (`#eaeff8`) over pure `#000000` using perceived luminance (`(246 - lum) / 182`,
   gamma `0.88`), mapping pure paper cleanly to exact `#000000`.
3. Gently taper only the outermost lower shoulder tips (`y > 72%`, outer 9%
   horizontal band) into `#000000` so the line art dissolves naturally into the
   background.
4. Export at 1200×1260 JPEG (quality 92, `4:4:4` chroma subsampling) and run
   `npm run images` to regenerate the WebP variants in `public/images/opt/`.

On the page, `.story-photo-mask` keeps a transparent background with
`overflow: visible` and renders `.story-photo` with `object-fit: contain` and
`mix-blend-mode: screen` (with `water={false}`), so the black ground vanishes
completely and only the luminous ink lines drift, scale, and rotate with scroll.
