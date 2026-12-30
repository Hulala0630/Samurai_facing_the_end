import { type Scene, Script } from '@seastar/liko';

export class Game extends Script<Scene> {
  static instance = Script.useInstance<Game>();

  onStart(): void {}

  /** dt 单位为秒。 */
  onUpdate(dt: number): void {}
}
