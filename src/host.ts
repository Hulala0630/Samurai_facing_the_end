import type { Stage } from '@seastar/liko';
import { initialScenes } from './config';

export function mountGame(stage: Stage): void {
  for (const sceneId of initialScenes) {
    stage.show(sceneId);
  }
}
