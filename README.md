# Hasaral and Rishini — wedding invitation
All website source and media are in dist/. No build step or external libraries are required.
Run locally: python -m http.server 8000 --directory dist
Open http://localhost:8000 or upload the contents of dist/ to any static host.
Edit index.html for wording and translations, style.css for appearance, invite.js and motion.js for interactions.
Music: dist/audio/wedding-song.mp3 contains an original instrumental placeholder. Replace it with your selected recording using the same filename. The player loops this local file and attempts playback at entry. Phones that block audible autoplay require a tap. The music button stays visible. Stop silences music until Play is pressed; leaving or hiding the page stops playback.
