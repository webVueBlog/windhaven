# 风栖岛 · Windhaven

风车沿着溪流缓缓转动，羊群在木桥边吃草。拖动视角绕岛一圈，或切到星空，看看小屋里亮起的灯。

**[在线探索风栖岛 ↗](https://webvueblog.github.io/windhaven/)**　·　[下载离线网页](https://github.com/webVueBlog/windhaven/raw/main/Island.html)　·　[Blender 工程](https://github.com/webVueBlog/windhaven/raw/main/Island.blend)　·　[GLB 模型](./Island.glb)

[![点击进入风栖岛，晴天全景](./Island.png)](https://webvueblog.github.io/windhaven/)

| 星空 | 雨天 · 手机竖屏 |
| :---: | :---: |
| ![星空下的风栖岛](./Night.png) | <img src="./Mobile.png" alt="手机雨景" width="155"> |

## 操作方式

双击 Island.html 即可离线游览。浏览器需要支持 WebGL 2。全部几何体、配色和动画由代码生成，无需外部素材。

拖动转动视角，滚轮或双指缩放。右上角切换晴天、黄昏、星空和下雨。底部依次是暂停场景动画、自动环绕、缩小、放大和复位。自动环绕和场景动画可单独控制。

## 本地开发

使用 Node.js 24 和 npm，在本目录运行以下命令。

```sh
npm ci
npm run dev
```

修改后用 `npm run build` 重新生成单文件 Island.html。
安装了 Google Chrome 时，可用 `npm test` 测试该离线文件并重新生成三张截图和 Island.glb。

- world.js 生成地形、建筑、动物、天空以及运动函数。修改 seed 可改变植被分布和岩石形状。
- main.js 管理相机、灯光、天气、交互与模型导出。presets 定义四组天空和光照颜色。
- index.html 和 style.css 定义界面，build.mjs 将页面与依赖内联打包。
- Island.glb 是主岛的静态快照。Island.blend 用 Blender 4.5 的 bpy 模块导入快照并添加相机和灯光。可在安装了 bpy 的环境运行 `python blend.py` 重新生成。重新生成会覆盖同名文件，请将自行编辑的版本另存。
- 天空、远岛、热气球、飞鸟、天气与实时动画保留在网页中。Blender 中的修改不会自动同步回网页。
