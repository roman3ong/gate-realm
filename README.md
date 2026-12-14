# 万门之主 · 森林守卫战

中文版回合制塔防试玩版，使用原生 JavaScript、HTML Canvas 与 Web Audio。

## 游玩
- 双击离线版 GateRealm.html，或从源码目录运行 `python -m http.server 3000`，用浏览器打开 http://localhost:3000 。建议使用最新版 Chromium 浏览器，横屏游玩。
- 点门卡再点空位，或拖放建造。快捷键 1–6 选门，空格结束回合，Esc 取消或暂停。首次交互开启音频。暂停菜单可单独关闭配音、音乐与音效。
- 开局 6 行动力，每回合恢复 3。建造花费 2，移动 1，拆除按星级退回行动力。点已建造的门升星或切换时光门模式。升至三星触发分支，也可与另一扇配方内的三星门融合。
- 点击头像或关卡按钮选择战役，点击回合数查看敌情。每关 8 波，攻城后的敌军会退后再进攻。消灭全部敌军才会获胜。紫色标记预告下一波伏兵位置。
- 幼龙逆向迎敌，每条龙同时拦住一名敌人。相遇后两方停止移动，金色交叉标记表示正在交战。每回合最多交手两次，双方都存活时下一回合原地续战，胜者从下回合恢复移动。冻结期间敌人无法反击，传送或击退可使双方分离。未被拦住的敌人照常前进。幼龙通常驻场四回合，交战中可延长至对决结束，最多同时存在 36 只。推荐先在靠近入口的空位放置黑洞门，在下一个弯道附近放进化门，在其下游放召唤门。中后期留意侧翼伏兵。
- 每次通关可获得金币和通用碎片，星级按每关最佳成绩计算。局内升星、融合、赐福不带入下一局。60 关基于同一条主路线和不同的配色、敌群及伏兵规则生成。
- 成长与回合进度在布阵阶段保存在浏览器 localStorage 中。不同设备、浏览器、访问地址的存档互相独立。关闭隐私浏览或清除站点数据可能会删除进度。某些浏览器禁止本地文件保存进度，可使用本地服务器。

## 开发
- index.html 和 style.css 定义界面。game.js 管理战役、数值、结算、动画与本地存档。sound.js 负责音效合成、音乐和语音混音。
- 运行 `python build.py` 生成独立网页，无需额外安装包。内置字库是本版本使用的汉字子集，新增文字会回退到系统中文字体。
- 美术为本游戏生成的原创场景、角色与图标。旋律为本游戏编写，由 FluidSynth 和 TimGM6mb 音色渲染。中文台词采用 MeloTTS 模型通过 sherpa-onnx 合成。字库使用 Noto Sans SC。附带相关许可文件。
- 自动测试需要 Node.js、Playwright 和 Chromium。启动 3000 端口的本地服务器后，运行 `node test.cjs` 或 `node test.cjs GateRealm.html`。近战专项回归使用 `node melee.test.cjs`，可通过 GAME_URL 指定页面地址。可以用 CHROME_PATH 指向已有的 Chromium 可执行文件。

## 推送到 GitHub

新项目使用空仓库。创建时留空 README、许可证和 .gitignore，复制仓库的 HTTPS 地址。
如果下载了 GateRealm.bundle，在下载目录中执行以下命令，把第三行的地址换成目标仓库地址。

```sh
git clone --branch main GateRealm.bundle gate-realm
cd gate-realm
git remote set-url origin https://github.com/roman3ong/gate-realm.git
git push -u origin main
```

## GitHub Pages

本项目是静态网页，入口为根目录的 `index.html`，资源均使用相对路径。`.nojekyll` 让 GitHub Pages 直接提供静态文件。
要发布游戏，在独立仓库的 **Settings → Pages** 选择 **Deploy from a branch**，分支选择 **main**、目录选择 **/ (root)**，点击 **Save**。以后推送 main 会自动更新。部署完成后，使用该页面提供的 **Visit site** 链接。

仅推送源码无需开启 Pages。GitHub Free 的个人账号需要公开仓库才能使用 Pages。启用前确认发布范围，Pages 站点及发布目录中的文件可能公开可见。
