import {
  afterEveryRender,
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from "@angular/core";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Icon } from "./icon";

type MacDownloads = { x64?: string; arm64?: string };
type GitHubRelease = {
  assets?: Array<{ name?: string; browser_download_url?: string }>;
};

@Component({ selector: "app-root", imports: [Icon], templateUrl: "./app.html" })
export class App {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private motion?: gsap.MatchMedia;
  private scanAnimation?: gsap.core.Animation;
  private scanTarget?: { page: number; slot: number };
  private revealPending = false;
  private scanPending = false;
  private scanCommitted = false;
  private reducedMotion?: MediaQueryList;

  readonly releasesUrl = "https://github.com/maurodam/memora/releases";
  readonly macDownloadUrls = signal<MacDownloads>({});
  readonly downloadsReady = signal(false);
  menuOpen = signal(false);
  page = signal(0);
  filled = signal([2, 2]);

  scanning = signal(false);
  count = computed(() => this.filled()[this.page()]);
  total = computed(() => this.filled().reduce((a, b) => a + b, 0));
  slots = [0, 1, 2, 3];
  pages = computed(() => this.filled().map((_, index) => index));
  capacity = computed(() => this.pages().length * this.slots.length);
  done = computed(() => this.total() === this.capacity() && !this.scanning());
  readonly macOptions = [
    {
      key: "arm64",
      title: "Apple Silicon",
      description: "Mac con chip M1, M2, M3 o successivi",
    },
    { key: "x64", title: "Intel", description: "Mac con processore Intel" },
  ] as const;

  constructor() {
    afterNextRender(() => {
      this.setupMotion();
      void this.loadMacDownloads();
    });
    afterEveryRender(() => {
      if (this.scanPending) {
        this.scanPending = false;
        this.startScan();
      }
      if (!this.revealPending || !this.scanTarget) return;
      this.revealPending = false;
      const image =
        this.host.querySelectorAll(".photo-slot img")[this.scanTarget.slot];
      if (!image || this.reducedMotion?.matches) {
        this.finishScan();
        return;
      }
      this.scanAnimation = gsap.fromTo(
        image,
        { opacity: 0, scale: 1.035 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.4,
          ease: "power2.out",
          onComplete: () => {
            gsap.set(image, { clearProps: "opacity,transform" });
            this.finishScan();
          },
        },
      );
    });
    this.destroyRef.onDestroy(() => {
      this.cancelScan();
      this.motion?.revert();
    });
  }

  private async loadMacDownloads(): Promise<void> {
    try {
      const response = await fetch(
        "https://api.github.com/repos/maurodam/memora/releases/latest",
        {
          headers: { Accept: "application/vnd.github+json" },
          signal: AbortSignal.timeout(8000),
        },
      );
      if (!response.ok) return;
      const release = (await response.json()) as GitHubRelease;
      const downloads: MacDownloads = {};
      for (const asset of release.assets ?? []) {
        if (!asset.name || !asset.browser_download_url) continue;
        const match = /^Memora-macOS-(x64|arm64)\.dmg$/.exec(asset.name);
        if (
          !match ||
          !asset.browser_download_url.startsWith(
            "https://github.com/maurodam/memora/releases/download/",
          )
        )
          continue;
        downloads[match[1] as keyof MacDownloads] = asset.browser_download_url;
      }
      this.macDownloadUrls.set(downloads);
    } catch {
      // The Releases page remains available when the GitHub API cannot be reached.
    } finally {
      this.downloadsReady.set(true);
    }
  }

  private setupMotion() {
    gsap.registerPlugin(ScrollTrigger);
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onPreferenceChange = () => {
      if (this.reducedMotion?.matches && this.scanning()) this.finishScan();
    };
    this.reducedMotion.addEventListener("change", onPreferenceChange);
    this.destroyRef.onDestroy(() =>
      this.reducedMotion?.removeEventListener("change", onPreferenceChange),
    );
    this.motion = gsap.matchMedia();
    this.motion.add(
      "(prefers-reduced-motion: no-preference)",
      (context) => {
        const intro = gsap.timeline({
          defaults: { duration: 0.85, ease: "power2.out" },
        });
        intro
          .from(".hero-copy", { opacity: 0, y: 12, duration: 0.55 })
          .from(".print", { y: -18, rotation: 0, stagger: 0.08 }, 0)
          .from(
            ".mini-album, .arrow",
            { opacity: 0, y: 14, duration: 0.45 },
            0.5,
          );

        // Keep every section readable; only small offsets follow native scrolling.
        this.host
          .querySelectorAll<HTMLElement>(
            ".section-intro, .why-copy, .comparison, .center-intro, .step-card, .files-copy, .folder-window, .faq-intro, .closing-inner",
          )
          .forEach((element) => {
            gsap.fromTo(
              element,
              { y: 18 },
              {
                y: -10,
                ease: "none",
                scrollTrigger: {
                  trigger: element,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.65,
                },
              },
            );
          });
        const listeners: Array<() => void> = [];
        context.add("hover", (button: HTMLElement, active: boolean) => {
          gsap.to(button, {
            y: active ? -3 : 0,
            duration: 0.25,
            ease: "power2.out",
            overwrite: "auto",
          });
        });
        this.host.querySelectorAll<HTMLElement>(".button").forEach((button) => {
          const enter = () => {
            if (
              window.matchMedia("(hover: hover)").matches &&
              !button.matches(":disabled")
            )
              context["hover"](button, true);
          };
          const leave = () => context["hover"](button, false);
          button.addEventListener("pointerenter", enter);
          button.addEventListener("pointerleave", leave);
          listeners.push(() => {
            button.removeEventListener("pointerenter", enter);
            button.removeEventListener("pointerleave", leave);
          });
        });
        return () => listeners.forEach((remove) => remove());
      },
      this.host,
    );
  }

  scan() {
    if (this.done() || this.scanning()) return;
    const selected =
      this.filled()[this.page()] < 4
        ? this.page()
        : this.filled().findIndex((n) => n < 4);
    this.page.set(selected);
    this.scanTarget = { page: selected, slot: this.filled()[selected] };
    this.scanCommitted = false;
    this.scanning.set(true);
    this.scanPending = true;
    if (this.reducedMotion?.matches) {
      this.finishScan();
    }
  }

  private startScan() {
    if (!this.scanTarget) return;
    if (this.reducedMotion?.matches) {
      this.finishScan();
      return;
    }
    const beam =
      this.host.querySelectorAll(".scan-light")[this.scanTarget.slot];
    if (!beam) {
      this.finishScan();
      return;
    }
    this.scanAnimation = gsap.fromTo(
      beam,
      { yPercent: -110, opacity: 0 },
      {
        yPercent: 560,
        opacity: 1,
        duration: 0.75,
        ease: "power1.inOut",
        onComplete: () => {
          gsap.set(beam, { clearProps: "transform,opacity" });
          this.commitScan();
          this.revealPending = true;
        },
      },
    );
  }

  private commitScan() {
    if (!this.scanTarget || this.scanCommitted) return;
    const selected = this.scanTarget.page;
    this.filled.update((values) =>
      values.map((value, index) => (index === selected ? value + 1 : value)),
    );
    this.scanCommitted = true;
  }

  private finishScan() {
    if (!this.scanTarget) return;
    this.scanAnimation?.kill();
    this.commitScan();
    let selected = this.scanTarget.page;
    if (this.filled()[selected] === 4 && this.total() < this.capacity())
      selected = this.filled().findIndex((n) => n < 4);
    this.cancelScan();
    this.turnPage(selected);
  }

  private cancelScan() {
    this.scanAnimation?.kill();
    this.scanAnimation = undefined;
    gsap.set(this.host.querySelectorAll(".scan-light"), {
      clearProps: "transform,opacity",
    });
    gsap.set(this.host.querySelectorAll(".photo-slot img"), {
      clearProps: "transform,opacity",
    });
    this.scanTarget = undefined;
    this.revealPending = false;
    this.scanPending = false;
    this.scanCommitted = false;
    this.scanning.set(false);
  }

  readonly photos = [
    { src: "images/holiday.jpg", alt: "Due bambini sulla spiaggia" },
    ...[
      [8, "Passeggiata sul lungolago"],
      [4, "Picnic in famiglia"],
      [11, "Vacanze in montagna"],
      [5, "Prima volta in bicicletta"],
      [6, "Fiori sul balcone"],
      [1, "Castello di sabbia"],
      [7, "Pranzo con i nonni"],
      [3, "Pasta fatta in casa"],
      [12, "Gioco con i nonni"],
      [2, "Compleanno in famiglia"],
      [10, "Lettura sul divano"],
    ].map(([id, alt]) => ({
      src: `images/demo/photo-${String(id).padStart(2, "0")}.jpg`,
      alt: String(alt),
    })),
  ];

  private turnPage(page: number) {
    if (page === this.page()) return;
    this.page.set(page);
    if (!this.reducedMotion?.matches) {
      this.host.querySelector(".photo-grid")?.animate(
        [
          {
            transform: "perspective(850px) rotateY(-14deg)",
            transformOrigin: "left",
            opacity: 0.5,
          },
          {
            transform: "perspective(850px) rotateY(0)",
            transformOrigin: "left",
            opacity: 1,
          },
        ],
        { duration: 350, easing: "ease-out" },
      );
    }
  }

  private swipeStart?: Touch;

  startSwipe(event: TouchEvent) {
    this.swipeStart = event.touches.length === 1 ? event.touches[0] : undefined;
  }

  endSwipe(event: TouchEvent) {
    const start = this.swipeStart;
    this.swipeStart = undefined;
    if (!start || this.scanning()) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(end.clientY - start.clientY)) return;
    const next = this.page() + (dx < 0 ? 1 : -1);
    if (this.pages().includes(next)) this.selectPage(next);
  }

  extend() {
    this.filled.update((values) => [...values, 0]);
    this.turnPage(2);
  }

  selectPage(page: number) {
    this.cancelScan();
    this.turnPage(page);
  }
  reset() {
    this.cancelScan();
    this.page.set(0);
    this.filled.set([2, 2]);
  }
  closeMenu() {
    this.menuOpen.set(false);
  }
}
