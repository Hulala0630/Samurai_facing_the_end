import { UiScript } from '@seastar/liko';
import './Hud.css';

export class HudUi extends UiScript {
  onMount(): void {
    this.on('click', '[data-action="restart"]', (_el, e) => {
      e.stopPropagation();
      this.broadcast('restart');
    });
  }

  onShow(): void {
    // 按 config.data 或 stage.data 全量刷新首帧 HUD
  }

  onDataChange(_key: string, _value: unknown): void {
    // 按变更字段局部更新 DOM
  }
}
