# 开发与验收

## 两条入口，别混用

- **试玩已交付版本**：下载或克隆仓库，用普通桌面浏览器打开 `play/index.html`。不需要 Node 或工作台。若本机不允许打开本地 HTML，可在仓库根执行 `python3 -m http.server 8000 --bind 127.0.0.1`，打开 `http://127.0.0.1:8000/play/`。GitHub 的文件预览显示源码，不运行游戏；本项目未开通 Pages。
- **试玩你正在开发的版本**：用仓库根的 `package.json` 启动 Vite。不要直接开根目录 `index.html`，也不要在 `play/` 或 `dist/` 中修改打包代码。

## 安装与构建

仓库声明 Node ≥18，建议使用 Node 22 + npm。首次开发依次执行：

```sh
npm ci
npm run dev
```

开发服务器地址以终端输出为准。独立的验证命令：

```sh
node tests/verify-handoff.mjs   # 无第三方依赖，核对实际素材、图集帧引用、成品快照
npm run check                  # 工程静检
npm run build                  # TypeScript 检查 + Vite 正式构建；产物为 dist/
```

在作者电脑的独立 GitHub 克隆中，未复制原 `node_modules`，用 Node 22、npm 10 已跑通安装、静检和生产构建。此验证可使用本机 npm 缓存，不等于验证了所有网络和平台。锁文件包含 npm 公共注册表及 npmmirror 的下载地址；安装遇到网络错误先核对访问与 Node 版本，不要把个人 npm 配置、认证信息或依赖目录提交进仓库。独立查看已交付成品不依赖安装成功。

## 问剑篇的最短实测

开场应可直接用键盘驱动地图小人。先在远处尝试交谈（不可触发），走近渡口后按 E；对话里确认仍显示地图，邀战后应仅显示越肩战场，暂停离开或结算返回后位置不变。手记可在原地翻阅。地图与遮挡在 `TrailMap.ts`，行走逐帧取样在 `TrailWalk.ts`，主状态在 `Game.ts`。当前可复跑的场景为 `tests/trail-map.mjs`；旧的 `ask-sword.mjs` 是上一版菜单入口的历史记录。

## 病刃与精力的当前回归

正式状态机 `DuelFlow.ts`：NPC 的防御方向在动作之前确定，不能按玩家本帧按键瞬时换守。主动攻击、格挡反击、主动/被动精力消耗和实际按血量缩放的伤害均可独立复核。`tests/sickblade.mjs` 为工作台实机回归；`tests/duel-rules.mjs` 配套 `npm ci` 后执行 `node tests/duel-rules.mjs`。持续病程不应被暂停、翻手记或练习推进；进入练习不应治疗实战伤势。

## 原版交锋的历史回归（问剑篇已替换线性剧情入口）

1. 打开**改后**的开发版，点「无伤练习」。上段、招架、拔刀依次输入。浪人由 3 格减到 2 格，主角仍为 5 格，练习进入完成态。
2. 对照 [桌面实测画面](qa/visual-baseline.jpg)：浪人中招是多帧的收肩、屈膝及恢复，不是等高拉伸。检查主角手与刀柄、前后人物脚底位置。只有切换状态或数值测试通过，不算动作目检通过。
3. 从练习进入正式对决，中央分步教学条应隐藏；仍可用动作、刀光、声音或底部控件判断。玄甲客的攻击若命中，玩家由 5 格降到 3 格；挥斩应为持刀整人动作，玩家受击要出现后续帧。

历史基线见 [baseline.json](qa/baseline.json)：桌面 1280×720 下，启动、练习、浪人受击、练习完成、正式模式隐藏教学、玩家受击均通过。该记录不代表已完整通关三场、完成手机专项或得到作者视觉终验。

### 可选：已有工作台时重跑相同场景

[tests/whole-film.mjs](../tests/whole-film.mjs) 是供引擎注入 `Liko.qa` 的测试场景，**不能用普通 `node` 直接运行**。在已登记的工作台工程中，从 `game` 目录执行下面命令；`--directory` 是 `game` 的父目录，`--js-file` 相对 `game`。

```sh
mkdir -p .reports/qa
cp tests/whole-film.mjs .reports/qa/handoff-whole-film.mjs
seastar-hub playtest --directory "$(cd .. && pwd)" --js-file .reports/qa/handoff-whole-film.mjs --viewport 1280x720 --input-mode mouse
```

脚本用正常操作完成无伤练习，再用已有的测试选敌入口直达玄甲客。这不是打通三场的脚本。无工作台的协作者用上面的 Vite + 手动步骤；不需要复制任何人的工作台登记文件。

## 动画与素材同步

角色实际怎么动，先读 [SwordActor.ts](../src/scripts/SwordActor.ts)，再查 [素材索引](../art-library/catalog.json)。`assets/*.json` 是引擎清单，`art-library/` 是原画/图集/帧表/MP3 文件副本，`src/scripts/` 中的像素数据才驱动当前角色。**只换素材库图片不会自动更新游戏。** [素材变更记录](assets-summary.md) 按历史叠加，最新整人帧方案在末段。

- `InkFilm.ts` 中按主角、浪人、白须剑客、玄甲客排列。上/下/左/右对应 `raise/lower/west/east`。每个 `Strip` 的 `slots` 指示播放顺序，`frames` 是去重后的帧。每帧 `Cell` 按顺序存宽、高、横偏移、纵偏移和游程编码像素。`.` 为透明，其余字符是 `PixelPrint.ts` 调色板的三十六进制索引，后跟十进制重复次数。
- 修改动作时沿用同一机位与首帧比例。保留帧表内裁切后的 `spriteSourceSize` 与相对原点，不要把不同帧逐张缩放到相同高度。中立/交剑可保持静姿；换势、挥斩、受击必须有可以辨认的中间帧。
- 白须剑客受击的自动配准未采用：同一人物、同一机位的源帧见 [受击原片帧表](../art-library/derived/elder-recoil/source-poses.jpg)，13 个投产姿态在 `ElderRecovery.ts`。`animations/inkplay-elder/` 中只有四向，不缺第五份 WebP。其他角色的受击从相应 `inkplay-*` 核对。

## 如何交接下一版

新建任务分支，小提交并提 PR。若改动运行时，提交源码与必要的素材/帧数据，写明操作、预期、实测与未测范围。只保留能解释变化的图或测试，不提交整套报告。普通 `npm run build` 只更新 `dist/`；有工作台时用 `seastar-hub preview-local --directory "<工作区根>"` 在 `dist-single/` 生成单文件，实测后再更新 `play/index.html` 及其基线校验。没有工作台时可交付源码与普通构建的测试结论，并明确 `play/` 仍是哪一版，勿手改压缩产物或用旧图冒充新验收。
