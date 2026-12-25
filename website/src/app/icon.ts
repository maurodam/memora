import { Component, input } from '@angular/core';
@Component({
  selector: 'app-icon',
  template: `<svg viewBox="0 0 24 24" [attr.fill]="name() === 'apple' ? 'currentColor' : 'none'" [attr.stroke]="name() === 'apple' ? 'none' : 'currentColor'" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">@for (path of paths[name()] || paths['album']; track $index) {<path [attr.d]="path"/>}</svg>`,
  styles: [':host { display: inline-flex; width: 1.35em; height: 1.35em; flex-shrink: 0; } svg { width: 100%; height: 100%; }']
})
export class Icon {
  name = input('album');
  paths: Record<string, string[]> = {
    download: ['M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'],
    apple: ['M17.05 12.54c.03 3.2 2.81 4.27 2.84 4.28-.02.08-.45 1.52-1.47 3.01-.88 1.29-1.8 2.58-3.24 2.61-1.42.03-1.87-.84-3.49-.84-1.61 0-2.11.81-3.46.87-1.39.05-2.45-1.4-3.34-2.68-1.82-2.63-3.21-7.44-1.34-10.69a5.2 5.2 0 0 1 4.4-2.66c1.37-.03 2.67.92 3.5.92.84 0 2.4-1.14 4.04-.98.69.03 2.63.28 3.88 2.11-.1.06-2.32 1.35-2.29 4.05ZM14.4 4.63c.74-.9 1.24-2.14 1.1-3.39-1.07.04-2.37.72-3.14 1.62-.69.79-1.3 2.06-1.14 3.28 1.19.09 2.4-.61 3.18-1.51Z'],
    album: ['M4 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4V3Z', 'M8 3v18', 'M12 8h4M12 12h4'],
    scan: ['M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4', 'M4 12h16'],
    folder: ['M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7Z'],
    check: ['m5 12 4 4L19 6'],
    image: ['M3 3h18v18H3Z', 'm3 16 5-5 4 4 3-3 6 6', 'M16 7h.01'],
    lock: ['M6 10h12v11H6Z', 'M8 10V6a4 4 0 0 1 8 0v4'],
    plus: ['M12 5v14M5 12h14'],
    reset: ['M3 10a9 9 0 1 1 2 8', 'M3 4v6h6'],
    chevron: ['m7 10 5 5 5-5'],
    menu: ['M4 7h16M4 12h16M4 17h16'],
    close: ['m6 6 12 12M18 6 6 18'],
    play: ['m9 5 11 7-11 7V5Z'],
    spark: ['m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z']
  };
}
