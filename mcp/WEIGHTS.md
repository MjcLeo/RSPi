# 遥感算法权重百度网盘清单

> 本文件只登记已收到的百度网盘分享链接、提取码、已知文件名与大小。权重本体、压缩包与模型文件**不入库**。各算法 MCP 正式接入后，仍应按 [`README.md`](./README.md) 第 3 节，把对应条目写入 `mcp/<tool-name>/weights/README.md`。

当前 `mcp/` 尚未收录可运行的算法 MCP 封装。下列三份分享按提供方原样登记，供下载与后续接入使用。未成功取得的校验值不补写。

## 总览

| 提供方 | 分享内容 | 百度网盘 | 提取码 |
| --- | --- | --- | --- |
| 主动局部精查 | `rs-local-inspection-weights.zip`（1562440243 字节） | https://pan.baidu.com/s/1cXyEX2LBeTWJLU8UKBQvaA?pwd=nh1v | `nh1v` |
| 变化复核小组 | 文件夹「变化复核小组工具权重」 | https://pan.baidu.com/s/1PloTsAwvsWgw9GSuJd0PhA?pwd=rspb | `rspb` |
| 建筑组 | 文件夹「DORA-weights」 | https://pan.baidu.com/s/1FEK-Z-yL2e-aTGBxjspTig?pwd=f67f | `f67f` |

下载后请将权重放到对应工具目录的 `weights/`（或通过 `RSPI_MCP_WEIGHTS_DIR` 指定的仓库外目录）。压缩包需先解压。Git 仓库继续忽略 `.zip`、`.pth`、`.safetensors` 等权重与归档文件。

---

## 1. 主动局部精查

- **文件**：`rs-local-inspection-weights.zip`
- **大小**：1562440243 字节
- **百度网盘**：https://pan.baidu.com/s/1cXyEX2LBeTWJLU8UKBQvaA?pwd=nh1v
- **提取码**：`nh1v`
- **SHA-256**：尚未登记（本次未提供校验值）

该分享对应仓库内 [主动局部精查示例](../examples/local-inspection/README.md) 所需的外部算法权重。示例本身不附带权重文件。

---

## 2. 变化复核小组

- **共享文件夹**：变化复核小组工具权重
- **百度网盘**：https://pan.baidu.com/s/1PloTsAwvsWgw9GSuJd0PhA?pwd=rspb
- **提取码**：`rspb`

分享内已观察到的文件：

| 文件名 | 大小 | SHA-256 |
| --- | --- | --- |
| `SceneC-53-weights.zip` | 7951271413 字节 | 尚未登记 |
| `SceneC-53-weights.zip.sha256` | 88 字节 | 尚未登记 |

`SceneC-53-weights.zip.sha256` 本次未能成功下载，因此这里不填写压缩包的 SHA-256。下载该校验文件后，可用其内容核对 `SceneC-53-weights.zip`。

---

## 3. 建筑组

- **共享文件夹**：DORA-weights
- **百度网盘**：https://pan.baidu.com/s/1FEK-Z-yL2e-aTGBxjspTig?pwd=f67f
- **提取码**：`f67f`

分享内已观察到的顶层内容：

- `checkpoints/`
- `SAMPolyBuild/`
- `LICENSE.md`
- `README.md`
- `SHA256SUMS.txt`

`checkpoints/` 含 13 个 `.safetensors` 文件及许可文件。`SAMPolyBuild/` 含 `auto_whumix.pth`（459166481 字节）与 `LICENSE`。

一份内容对应的说明记载共有 **14** 个权重文件，合计 **13126315793** 字节。下列 SHA-256 按该说明中的 `SHA256SUMS.txt` 原文抄录，便于下载后核对；百度分享页上的 `SHA256SUMS.txt` 仍应以下载到的文件为准。

| 相对路径 | SHA-256 |
| --- | --- |
| `checkpoints/seg_aerial.safetensors` | `71be780f1c9b570ce2ae36bc8bd7bdd88fd50143864c80d7b43b2024ec0ad7c8` |
| `checkpoints/seg_building_damage.safetensors` | `6bb5c61162f5856d92bdcafcd63854b6c1b87197de5b8b355ed90ae6a6920b45` |
| `checkpoints/seg_building_damage_opt_sar.safetensors` | `4f43fa7443485a997d3f488761bd0ba2c91b28f645c45f9775a6cbad4351a85c` |
| `checkpoints/seg_building_lowres.safetensors` | `2cf23ba1f908d888bfac8760228afd28500d3b460cfb7cbe882bd6f69d7931cc` |
| `checkpoints/seg_isaid.safetensors` | `19ae1231c12dddee03f503ccb160fdd202922e5213819a3beae8e81bd699cd38` |
| `checkpoints/seg_landcover.safetensors` | `0641a23a80fcca6a267521ad648f9799dec70f2dc03fb168190e9ef3ec027e1d` |
| `checkpoints/seg_landslide_bitemporal.safetensors` | `2ab331d873ff54ff28225fcb05292c6624f4bfb006c070603e69d2199506cd3a` |
| `checkpoints/seg_landslide_ms.safetensors` | `02c01364b04139a830ee405b2932ce2d25e8c92b91987204bc468bfad1de4f51` |
| `checkpoints/seg_lava.safetensors` | `1edc3bb26f0b9f7b08d19ccfc5bb36e92ca6bc7c70674de1e4ecc106e5c55fa7` |
| `checkpoints/seg_reconstruction_building.safetensors` | `9779b16074aacf1606ba5910f83b0c2802ba43a5056ca81eca9fb8750926ee17` |
| `checkpoints/seg_reservoir.safetensors` | `55dcb214c7b8418a56d97449d934aeaafb39560bcfc53933437f81cdec1847d6` |
| `checkpoints/seg_road_damage.safetensors` | `054adfbec37ce8c5edef8e315379cbbd2bfe909e8be593f1c101299cc827d8e1` |
| `checkpoints/seg_water.safetensors` | `c3cbb83fee9a4fe7b11809a612bd15c58b318f4468b6842032c315f0e1e5d7cf` |
| `SAMPolyBuild/auto_whumix.pth` | `fe8c61c1e79cf013401878b1da062a8db8ebc171f6f7d4d38e61794b58e0b9b0` |

解压或下载到本地后，可在权重根目录执行：

```bash
# Linux
sha256sum -c SHA256SUMS.txt

# macOS
shasum -a 256 -c SHA256SUMS.txt
```

---

## 存放约定

1. 不要把上述压缩包或权重文件提交到本仓库。
2. 算法 MCP 接入时，将本清单中的链接、提取码、大小与 SHA-256 同步到 `mcp/<tool-name>/weights/README.md`。
3. 服务默认从 `mcp/<tool-name>/weights/` 读取权重，并应支持 `RSPI_MCP_WEIGHTS_DIR` 覆写到仓库外目录。
