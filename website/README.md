# Memora · website

Landing italiana indipendente dall'app desktop. Angular **22.2.1**, Tailwind CSS **4**, output statico. Non importa codice Electron e non richiede servizi backend.

## Sviluppo

Node.js 24.15 o successivo della serie 24 e npm. Eseguire i comandi da questa cartella:

```bash
nvm use
npm ci
npm start
```

Anteprima: http://127.0.0.1:4300. `npm run build` produce il sito statico in `dist/browser/`.

## Palette e contenuti

- `src/tokens.css`: palette semantica, font, raggi, ombre e larghezza. Modificare i token per cambiare tema; i colori dei componenti derivano da questi valori.
- `src/styles.css`: Tailwind e layout responsive. `@theme inline` espone i token alle utility Tailwind.
- `src/app/app.html`: testi e struttura della pagina.
- `src/app/app.ts`: stato dell'anteprima album e menu mobile.
- `src/index.html`: titolo, descrizione e metadata. Aggiornare `theme-color` insieme al token brand.
- `public/favicon.svg`: marchio dimostrativo; aggiornare i due colori insieme ai token.

Il sito propone il download per macOS 13+ (Apple Silicon e Intel). I collegamenti ai DMG provengono dall’ultima release GitHub. Se la richiesta fallisce, il selettore rimanda alla pagina delle release.

L’anteprima “Estate ’98” parte con due pagine da quattro foto, ciascuna già compilata per metà. Quattro scansioni simulate completano l’album. Si può aggiungere una terza pagina, sfogliare le pagine con pulsanti o scorrimento orizzontale e ripristinare lo stato iniziale. La demo non usa lo scanner e non salva dati.

## Pubblicazione su Vercel

1. Importare il repository.
2. Impostare **Root Directory** sulla radice di questo repository e Node.js su **24.x**.
3. Build: `npm run build`. Output: `dist/browser`.

`vercel.json` contiene la configurazione di build. Il sito usa una pagina unica e collegamenti ad ancore, quindi non necessita di rewrite SPA. Su altri hosting statici pubblicare il contenuto di `dist/browser`, con gli asset allo stesso livello di `index.html`.

Nessuna pubblicazione remota è stata eseguita. Anteprima locale e build non equivalgono a un sito pubblicato.

## Asset

`public/images/holiday.jpg` è una fotografia dimostrativa generata appositamente con imagegen: scena immaginaria di due bambini in vacanza, stile snapshot analogico anni '90. Non raffigura l'autore né una famiglia reale fornita dall'utente. Asset originale 1536×1024, esportato in JPEG 1200×800 per ridurre il peso.

Il layout si ispira a https://sites.keydesign.xyz/social-marketing/ (gerarchia tipografica, verde scuro/lime, spaziatura e superfici). Contenuti, marchio e asset sono specifici di Memora. Sostituire logo e fotografia se si desidera usare materiale definitivo del prodotto.

## Verifica della prima versione

- Build production completata: 157,63 kB iniziali, circa 45,76 kB di trasferimento stimato (fotografia esclusa).
- Layout verificato a 1440, 375 e 320 px: nessun overflow orizzontale o immagine mancante.
- Provati scansione simulata, cambio pagina automatico, completamento delle 12 foto e reset.
- Verificati apertura FAQ, menu mobile, navigazione ad ancore e chiusura del menu dopo la selezione.
- Nessun errore rilevato nella console del browser; HTML e asset della build presenti.

## Animazioni GSAP

GSAP e ScrollTrigger animano l’ingresso della copertina, piccoli spostamenti delle sezioni legati allo scorrimento naturale e la risposta dei pulsanti al puntatore. Non ci sono sezioni bloccate o scorrimento sostituito. La scansione dimostrativa mostra un fascio luminoso, poi rivela la foto prima di passare alla pagina successiva.

`src/app/app.ts` gestisce animazioni e pulizia al termine del ciclo di vita del componente. `prefers-reduced-motion` disattiva ingresso, movimenti allo scroll e hover; la scansione diventa immediata. Reset e cambio pagina interrompono la scansione; i clic ripetuti sono bloccati durante l’effetto.

Riferimenti: [GSAP matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/) e [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/).

Verifica della versione animata: build production completata (280,79 kB iniziali; 88,15 kB di trasferimento stimato, fotografia esclusa), completamento delle 12 foto, passaggio automatico di pagina, reset e interruzione della scansione verificati nel browser. Nessun overflow orizzontale a 1440 e 375 px.

Le 12 foto della simulazione in `public/images/demo/` sono state generate con imagegen: vacanze, compleanno, cucina con la nonna, picnic, bicicletta, fiori sul balcone, pranzo della domenica, passeggiata sul lago, Natale, lettura sul divano, montagna e gioco con i nonni. Persone e scene sono immaginarie, con uno stile uniforme da fotografia analogica familiare anni ’90. I JPEG a 600×400 px sono asset locali; il sito non contatta servizi fotografici esterni. Prompt e scene sono documentati in `docs/demo-photo-prompts.md`. La copertina apre anche la demo. La foto natalizia è esclusa dalla sequenza estiva.
