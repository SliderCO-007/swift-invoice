# ScanGo Invoice — Mobile App Install Video (Remotion)

Vertical **9:16 (1080×1920 @ 30fps, 36s)** instructional video showing users how to install ScanGo Invoice as a full-screen mobile web app (PWA) on **iPhone (Safari)** and **Android (Chrome)**—no App Store required.

## Output
- `out/scango-mobile-install-guide.mp4`
- Copied to `../../public/scango-mobile-install-guide.mp4`

## Storyboard (36s)
1. **Intro (0:00–0:04):** Brand hook, "No App Store Required", app icon reveal.
2. **iPhone • Safari (0:04–0:18):** Share button → Add to Home Screen → Confirm "Add" → iPhone Home Screen payoff.
3. **Android • Chrome (0:18–0:31):** `⋮` menu → Add to Home screen / Install app → Confirm "Install" → Android Home Screen payoff.
4. **Outro CTA (0:31–0:36):** Standalone full-screen app preview, benefits, and `scangoinvoice.com` CTA.

## Commands
```bash
npm install        # Install dependencies
npm run sfx        # Regenerate procedural UI sound effects (public/sfx/*.wav)
npm run dev        # Open interactive Remotion Studio preview
npm run render     # Render full 1080x1920 H.264 + AAC MP4 to out/scango-mobile-install-guide.mp4
```
