# 吴逸杉 小Leo 的游戏乐园 · Leo's Game Park

专门为小Leo做的小游戏合集。 Little games made just for Leo.

- 🚽 [小Leo马桶大冒险 / Leo's Toilet Adventure](toilet-game/)

## 添加新游戏 / Adding a game
1. 新建一个文件夹，例如 `my-new-game/`，里面放 `index.html`。
2. 在根目录 `index.html` 的 `GAMES` 列表最前面加一条。
3. 提交并推送，GitHub Pages 会自动更新。

## 添加新视频 / Adding a video
同样新建文件夹（参考 `christmas-2026/`），再在根目录 `index.html` 的 `VIDEOS` 列表最前面加一条。
小Leo的英语科学演讲（Leo's Science Lab 展示版）加到 `LAB` 列表；网站是公开的，每一期都先征得家长同意再放。Cloudflare 单个文件最大 25MB，视频要先压缩。

## 添加成长瞬间和照片 / Adding moments and photos
- 照片：压缩后放进 `photos/`，在 `photos/photos.js` 里加一条（年月 + 分类标签），照片墙和时间轴都会出现；小Leo自己拍的写 `by:'leo'`。
- 故事：在 `growth/index.html` 的 `MOMENTS` 里加一条，会显示在对应月份。
- 旅行：在 `travel/stops.js` 里加一站（城市、年月、一到两张照片、小旗在地图上的位置），只写城市，不写具体地址。立体画面在 `travel/map3d.js`（Three.js，已打包成 `three.min.js`），新的一站没有专门的小地标时会显示一颗星星；地图上方可以切换 2D / 3D，设备不支持 3D 时只显示平面地图。

## 网址 / Sites
- GitHub Pages: https://fcbshanghai2007-leo.github.io/leo-games/ （推送后自动更新 / updates on push）
- Cloudflare Workers: https://leo-games.wuleo2025.workers.dev （运行 / run `./deploy-cloudflare.sh`）
