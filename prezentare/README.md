# Piuarfil · site de prezentare (static)

Varianta fără bază de date: programările se fac în SPS Medical.

- Medicii: `data.js`. Linkul de programare online din SPS: `BOOKING_URL` din `data.js`.
- Publicare pe Vercel: Import → repo `piuarfil` → **Root Directory: `prezentare`** → Framework: Other → Deploy.
- La lansare, pe domeniul clinicii: șterge linia `X-Robots-Tag: noindex` din `vercel.json` (acum oprește indexarea cât e în previzualizare), apoi adaugă site-ul în Google Search Console și trimite `sitemap.xml`.
