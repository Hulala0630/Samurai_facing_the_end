# 一瞬居合

问剑篇是一款像素叙事 RPG。驿道地图使用新绘的短身地图人偶、石铺河街与茶屋关所，人物交谈采用头顶名签纸框；不在地图界面引用实机截图。开场直接在芒原地图上行走：方向键 / WASD 或点击地面移动，靠近人物按 E 交谈，J 翻开手记。日常互动始终是斜俯视；只有切磋或无伤练习才使用越肩镜头。无名武士带病来到芒原，自选顺序拜访斗笠浪人、白须剑客和玄甲客。与人说话、一道做件小事，或相邀切磋，带着三份见闻写下自己的答案。剧情与流派台词在 `src/scripts/Journey.ts`；角色动作与原版共用。

## 先玩，再改

| 想做什么 | 从哪里开始 |
| --- | --- |
| 直接试玩，不安装引擎 | 克隆或下载仓库后，用桌面浏览器打开 **[play/index.html](play/index.html)**。这是已构建的游戏；GitHub 文件页本身不是在线试玩页。根目录的 `index.html` 则是源码入口。 |
| 让另一个 agent 接手 | 先读 **[AGENTS.md](AGENTS.md)**：当前动画入口、不能回退的视觉约束、分支协作方式。 |
| 改代码、运行验证 | **[开发与验收指南](docs/DEVELOPMENT.md)**：依赖、启动命令、手动验收及可选的工作台实测。 |
| 找实际素材 | **[art-library](art-library/README.md)**：原画、背景、角色动作图集、帧表和音频；[本地素材索引](art-library/catalog.json) 可供脚本读取。 |
| 对照上次画面 | **[桌面试玩基线图](docs/qa/visual-baseline.jpg)**、[当次六项检查结果](docs/qa/baseline.json)。这是对照，不是用户已最终验收的声明。 |

### 第一次上手

地图小人采用低分辨率有限色，场景以细像素、斜光和纵深表现。对决中 X 可主动出刀；看对方持刀方向，避开守势，或诱其格挡后再招架反击。出刀、格挡、换向要花精力，短暂停手可恢复。行路与实战会渐耗气血，病势越重刀势越强；阅读、练习和暂停不耗血。看朱色气血、青色精力两条连续量表，界面不报数字。

### 开发者快速开始

```sh
git clone https://github.com/Hulala0630/Samurai_facing_the_end.git
cd Samurai_facing_the_end
node tests/verify-handoff.mjs    # 只需 Node，不安装 npm 包即可核对素材、图集与试玩快照
npm ci
npm run dev                     # 打开终端打印的本机地址
```

依赖与锁文件均随仓库提交。修改源码后看开发服务器，不要双击旧的 `play/index.html` 判断修改是否生效。交付前运行 `npm run check` 和 `npm run build`。无需为了试玩而配置工作台、GitHub Pages 或云端账号。

本仓库保留历史迭代；`docs/game-spec.md` 是初建蓝图及后续条款，不表示每一版动画都同时生效。**当前成品以 `Game.ts`（战斗）和 `SwordActor.ts`（角色显示）为准。**
