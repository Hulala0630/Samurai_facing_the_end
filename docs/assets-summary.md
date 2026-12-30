# 《一瞬居合》越肩像素版素材

原作的芒原、三番与人物身份保留。正式画面使用五张新制原画：pixel-shoulder-hero（背面近景）、pixel-facing-ronin、pixel-facing-elder、pixel-facing-armor（正面中景）及 pixel-marsh-dusk。原画合成检查在 .reports/qa/images-WGAugq。渲染使用由原画重采样出的 20 色像素版：人物实际画布 44–106 像素宽，最近邻放大；地景实际画布为 320×181。像素颜色和透明度数据位于 src/scripts/PixelPrint.ts，属于可离线读取的本地构建输入。原画及旧版素材描述留作历史，不在启动时预加载。

刀、手柄、交锋火星与刀光为游戏引擎生成；两刀共享一个交点。招架、空振、命中音分别由游戏内即时合成，无需外部音频。原作角色动画和风声仍可从项目历史还原，本版不依赖它们。

本轮新增八段角色表演：主角、斗笠浪人、白须剑客、玄甲客各有 draw（14 帧位）与 recoil（12 帧位）。新版源为 pixel-hero-acting、pixel-ronin-acting、pixel-elder-acting、pixel-armor-acting。已核对完整动作帧表：主角从越肩位送臂、披袖展开，受挫时肩颈收缩；浪人沉膝，白须剑客收臂防护，甲士缩肩后再站稳。动作按原像素调色板离线内置于 BodyPrint.ts；Performer.ts 维持原机位，以中立帧为配准基准，并随帧更新手部刀柄位置。命中以正式动作状态机触发，不以素材加载或播放完成回调计算。
