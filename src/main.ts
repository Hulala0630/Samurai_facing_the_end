import { App, installHostBridge, notifyHostReady, type LoadOptions } from '@seastar/liko';
import assetManifest from '@seastar/game-asset-manifest/virtual';
import { disposeRuntime, initializeRuntime } from '@seastar/seastar-runtime';
import { config, loadingBackground } from './config';
import { mountGame } from './host';
import './ui/base.css';

const DEFAULT_LOADING_BG = '#0c0f14';
const DEFAULT_TITLE_PATTERN = /^(?:liko|liko3d)[\s-]+game$/i;
const LOADING_STYLE_ID = 'liko-loading-style';
const LOADING_STYLE = `
.liko-loading-overlay{position:absolute;inset:0;z-index:2147483646;display:flex;flex-direction:column;align-items:center;justify-content:center;background:${DEFAULT_LOADING_BG};color:rgba(255,255,255,.92);font-family:system-ui,-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;touch-action:none;user-select:none;-webkit-user-select:none;transition:opacity .26s ease}
.liko-loading-overlay.is-light{color:rgba(17,24,39,.9)}
.liko-loading-scrim{position:absolute;inset:0;z-index:0;background:rgba(0,0,0,.55);pointer-events:none}
.liko-loading-inner{position:relative;z-index:1;width:min(480px,72%);display:flex;flex-direction:column;align-items:center;gap:14px}
.liko-loading-title{max-width:100%;font-size:16px;font-weight:500;line-height:1.4;letter-spacing:.04em;text-align:center;overflow-wrap:anywhere}
.liko-loading-track{width:100%;height:3px;border-radius:999px;background:rgba(255,255,255,.14);overflow:hidden}
.liko-loading-overlay.is-light .liko-loading-track{background:rgba(17,24,39,.12)}
.liko-loading-fill{height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#ff5e00,#ff7a2e);transition:width .25s ease}
.liko-loading-pct{font-size:12px;line-height:1.4;letter-spacing:.04em;font-variant-numeric:tabular-nums;opacity:.56}
.liko-loading-error{font-size:15px;font-weight:500;line-height:1.4;letter-spacing:.04em;text-align:center}
.liko-loading-reason{font-size:11px;line-height:1.4;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;opacity:.56;max-width:90%;word-break:break-all;text-align:center}
.liko-loading-retry{min-height:40px;padding:0 26px;border:1px solid rgba(255,94,0,.55);border-radius:999px;background:rgba(255,94,0,.14);color:inherit;font:inherit;font-size:13px;cursor:pointer;transition:background .2s ease}
.liko-loading-retry:hover{background:rgba(255,94,0,.24)}
.liko-loading-brand{position:absolute;left:0;right:0;bottom:max(32px,calc(env(safe-area-inset-bottom,0px) + 24px));z-index:1;display:flex;align-items:center;justify-content:center;gap:7px;padding:0 20px;pointer-events:none}
.liko-loading-brand-icon{width:24px;height:15px;flex-shrink:0;display:block}
.liko-loading-brand-text{font-size:12px;line-height:1.4;letter-spacing:.02em;white-space:nowrap}
.liko-loading-brand-muted{opacity:.48}
.liko-loading-brand-name{opacity:.96;font-weight:500}
`;

function isLightBackground(el: HTMLElement): boolean {
  const style = getComputedStyle(el);
  if (/\burl\(/i.test(style.backgroundImage)) return false;
  const stops = [...`${style.backgroundColor} ${style.backgroundImage}`.matchAll(
    /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)/g,
  )].filter(([, , , , a]) => a === undefined || Number(a) > 0.1);
  if (!stops.length) return false;
  return stops.reduce((s, [, r, g, b]) => s + (0.299 * +r + 0.587 * +g + 0.114 * +b) / 255, 0) / stops.length > 0.6;
}

function ensureLoadingStyle(): void {
  if (document.getElementById(LOADING_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = LOADING_STYLE_ID;
  style.textContent = LOADING_STYLE;
  document.head.appendChild(style);
}

function resolveLoadingTitle(explicit?: string): string {
  const brandTemplate = document.getElementById('seastar-loading-brand');
  const suffix = brandTemplate?.dataset.titleSuffix?.trim();
  let title = explicit?.trim() || document.title.trim();
  if (!explicit?.trim() && suffix) {
    const tail = ` - ${suffix}`;
    if (title === suffix) {
      title = '';
    } else if (title.endsWith(tail)) {
      title = title.slice(0, -tail.length).trim();
    }
  }
  return title && !DEFAULT_TITLE_PATTERN.test(title) ? title : '';
}

function createUnifiedLoadingOverlay(parent: HTMLElement, options: LoadOptions = {}) {
  ensureLoadingStyle();
  if (getComputedStyle(parent).position === 'static') {
    parent.style.position = 'relative';
  }
  const el = document.createElement('div');
  el.className = 'liko-loading-overlay';
  if (options.background) {
    el.style.background = options.background;
  }
  if (options.titleColor) {
    el.style.color = options.titleColor;
  }
  if (/\burl\(/i.test(el.style.backgroundImage)) {
    const scrim = document.createElement('div');
    scrim.className = 'liko-loading-scrim';
    el.appendChild(scrim);
  }

  const inner = document.createElement('div');
  inner.className = 'liko-loading-inner';

  const titleText = resolveLoadingTitle(options.title);
  if (titleText) {
    const title = document.createElement('div');
    title.className = 'liko-loading-title';
    title.textContent = titleText;
    inner.appendChild(title);
  }

  const track = document.createElement('div');
  track.className = 'liko-loading-track';
  if (options.progressTrackBackground) {
    track.style.background = options.progressTrackBackground;
  }
  const fill = document.createElement('div');
  fill.className = 'liko-loading-fill';
  fill.dataset.role = 'fill';
  track.appendChild(fill);

  const pct = document.createElement('div');
  pct.className = 'liko-loading-pct';
  pct.dataset.role = 'pct';
  pct.textContent = '0%';
  if (options.progressTextColor) {
    pct.style.color = options.progressTextColor;
    pct.style.opacity = '1';
  }

  inner.append(track, pct);
  el.appendChild(inner);

  const brandTemplate = document.getElementById('seastar-loading-brand');
  if (brandTemplate instanceof HTMLTemplateElement) {
    el.appendChild(brandTemplate.content.cloneNode(true));
  }

  parent.appendChild(el);
  if (!options.titleColor && isLightBackground(el)) {
    el.classList.add('is-light');
  }
  let attached = true;

  return {
    update(progress: number): void {
      const percent = Number.isFinite(progress) ? Math.round(Math.max(0, Math.min(1, progress)) * 100) : 0;
      fill.style.width = `${percent}%`;
      pct.textContent = `${percent}%`;
    },
    remove(): Promise<void> {
      if (!attached) return Promise.resolve();
      const immediate =
        import.meta.env.MODE === 'playtest' ||
        document.hidden ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (immediate) {
        el.remove();
        attached = false;
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        window.setTimeout(() => {
          el.style.pointerEvents = 'none';
          el.style.opacity = '0';
          window.setTimeout(() => {
            el.remove();
            attached = false;
            resolve();
          }, 280);
        }, 120);
      });
    },
    waitForRetry(reason?: string): Promise<void> {
      if (!attached) return Promise.resolve();
      return new Promise((resolve) => {
        inner.textContent = '';
        const heading = document.createElement('div');
        heading.className = 'liko-loading-error';
        heading.textContent = '加载失败';
        inner.appendChild(heading);
        if (reason) {
          const detail = document.createElement('div');
          detail.className = 'liko-loading-reason';
          detail.textContent = reason;
          if (options.progressTextColor) {
            detail.style.color = options.progressTextColor;
          }
          inner.appendChild(detail);
        }
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'liko-loading-retry';
        button.textContent = '重试';
        button.addEventListener(
          'click',
          () => {
            try {
              window.location.reload();
            } catch {
              // Fall back to rebuilding the overlay when reload is blocked.
            }
            window.setTimeout(() => {
              el.remove();
              attached = false;
              resolve();
            }, 300);
          },
          { once: true },
        );
        inner.appendChild(button);
      });
    },
  };
}

class UnifiedLoadingApp extends App {
  protected override createLoadingOverlay(parent: HTMLElement, options?: LoadOptions) {
    return createUnifiedLoadingOverlay(parent, options);
  }
}

function cleanupRuntime(): void {
  window.removeEventListener('pagehide', onPageHide);
  void disposeRuntime().catch((error: unknown) => console.warn('Platform cleanup failed', error));
}

function onPageHide(event: PageTransitionEvent): void {
  if (!event.persisted) {
    cleanupRuntime();
  }
}

window.addEventListener('pagehide', onPageHide);
import.meta.hot?.dispose(cleanupRuntime);

export class Game {
  readonly app = new UnifiedLoadingApp();

  async init(): Promise<void> {
    void initializeRuntime().catch((error: unknown) => console.warn('Platform capabilities unavailable', error));
    if (import.meta.env.MODE === 'playtest') {
      installHostBridge(this.app);
    }
    await this.app.init(config);
    await this.app.load(assetManifest, { background: loadingBackground });
    await mountGame(this.app.stage);
    notifyHostReady();
  }

  destroy(): void {
    cleanupRuntime();
    this.app.destroy();
  }
}

const game = new Game();
void game.init();
