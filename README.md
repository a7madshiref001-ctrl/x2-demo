# X2 GYM · System (demo)

Full system for **X2 GYM** in Beni Suef: men's floor upstairs, ladies' floor on the ground floor, both open at the same time. All data is sample data, generated in the browser around today's date and stored encrypted on the device. Prices are placeholders until X2 confirms them.

- `index.html` — overview page
- `app.html` — staff system (front desk per floor, members, money and shifts, classes, PT, leads, messages, lockers, equipment, team, reports, security, settings)
- `coach.html` — coach app (today, clients with programs and logged sets, program builder, earnings)
- `member.html` — member app, kept to the essentials (rotating QR entry card, plan status, renew and pay, classes, workout from the coach, progress)
- `gate.html` — check-in screen for each floor entrance (paired with a manager PIN)

Demo PINs: owner `1234` · manager `1111` · men's reception `2222` · ladies' reception `3333` · coach `6001` · ladies' coach `6006`.

Ladies' privacy: women's photos and medical notes are shown only to female staff and the owner.

No server, no external requests. Fonts: Tanker and Cabinet Grotesk (Fontshare), Estedad (OFL). QR: qrcode-generator (MIT), jsQR (Apache-2.0).

Built by ATHR.
