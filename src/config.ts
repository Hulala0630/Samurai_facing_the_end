import { defineGameConfig } from '@seastar/liko';
import gameScene from './scenes/game.json';
import { Game } from './scripts/Game';
import hudHtml from './ui/Hud.html?raw';
import { HudUi } from './ui/Hud';

/** 首屏加载界面背景（供 HTML Loading 覆盖层使用，可为纯色、CSS 渐变或完整 https:// URL，严禁写 assets://） */
export const loadingBackground = '#0c0f14';

/** 启动后自动显示的场景 / 常驻 UI ID 列表（按叠加顺序） */
export const initialScenes: readonly string[] = ['game', 'hud'];

export const config = defineGameConfig({
  app: {
    /** 视口宽高用数值或本文件顶层常量，并同步首屏场景的根尺寸。竖屏常用 1088×1920。 */
    width: 1920,
    height: 1088,
    /** PixiJS 渲染器纯色底色（须与画风匹配且为合法纯色，勿将 CSS 渐变或 url(...) 传给此处） */
    backgroundColor: '#000000',
    scaleMode: 'contain',
    autoResize: true,
    physics: { enabled: false },
  },
  fragments: {},
  /** 注册键与场景节点的 script 路径一致。 */
  scripts: { 'scripts/Game.ts': Game },
  scenes: {
    game: { id: 'game', scene: gameScene },
    hud: { id: 'hud', html: hudHtml, script: HudUi },
  },
  popups: {},
  /** 跨脚本或界面共享事件名时，可将常量独立出来以避免循环引用。 */
  events: {},
  /** 仅放扁平、可序列化的薄响应式状态（phase / score / hp / paused / muted 等），禁放实体坐标或对象池 */
  data: { mode: 'title', stageNo: 0, storyPage: 'road', nearby: -1, talkAnchor: '960,490', walked: false, speakerNo: 0, replyNo: 0, seenMask: 0, bondMask: 0, winMask: 0, memoryLine: '', endingNo: 0, life: 60, foeLife: 86, stamina: 100, foeStamina: 100, duelSignal: '', facing: 'up', notice: '', muted: false, note: '', exchanges: 0, deflects: 0, lesson: 0, cue: '', tip: '', wanted: '', phase: 'idle' },
  dataSchema: {},
});
