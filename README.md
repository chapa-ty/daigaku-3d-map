# 大学3Dマップ（展示サイト）

`npm install` のあと `npm run build` で、公開用のファイルが `docs/` にできます。GitHub Pagesは `main` ブランチの `docs/` を公開します。変更したらビルドして、`docs/` も一緒にコミットします。

## 大学のマップを追加する
`data/maps/<大学のID>/` を作り(IDは `data/universities.tsv` の1列目)、次のファイルを置いて `npm run build` し、`docs/` ごとコミットする。`map.json` と `campus.json` がそろうと、その大学は自動で「公開中」に変わる。

| ファイル | 中身 |
|---|---|
| `campus.json` | 建物(`b`)、道や芝(`lay`)、木、塀、外灯などの配置。書き出しプログラムが作るので手で直さない |
| `map.json` | 手で書く情報。`name`、`campus`(キャンパス名)、`credit`(出典)、`note`(実物との違い)、`zone`(棟番号の頭文字ごとの区域名)、`area`(遠くから見たときの区域名と位置。5つ目が1なら低い所でも出す)、`view`(見る場所のボタン: 名前、カメラの位置、見る先、画角、縦長画面での位置)、`bound`(飛べる範囲 x0,x1,z0,z1)、`haze`(街が霞み始める距離と消える距離) |
| `ground.jpg` | 地面の分布。R=草、G=土、B=明るさ。範囲は `campus.json` の `gr` |
| `town.json` | 構外の街。単位は0.5m。無くてもよい |
| `model.js` | その大学だけの造形。無くてもよい。部品は `src/campus.js` の `KIT` |

移動、当たり判定、名前の表示、紹介、昼・夕方・夜、質感、壁や窓や木の作り方は `src/campus.js` にあり、全大学で共通。座標はメートルで、x=正門側、y=上、z=手前。

見本(`mihon`)だけは `model.glb` を読む簡単なビューア(`src/viewer.js`)を使う。

公立・私立の大学は `data/universities.tsv` に行を足す（6列目に `公立` または `私立`）。

`npm run preview` は、全ページを1枚にまとめた確認用を `preview/` に作ります。
