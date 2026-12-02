# Piuarfil · site de prezentare (static)

Varianta fără bază de date: programările se fac în SPS Medical.

- Medicii: `data.js`. Linkul de programare online din SPS: `BOOKING_URL` din `data.js`.
- Publicare pe Vercel: Import → repo `piuarfil` → **Root Directory: `prezentare`** → Framework: Other → Deploy.
- Site-ul e indexabil. După publicare: adaugă în `index.html` `<link rel="canonical">` cu adresa finală, refă `sitemap.xml` cu ea și trimite site-ul în Google Search Console. La mutarea pe domeniul clinicii, pune redirect 301 de la adresa vercel.app.
