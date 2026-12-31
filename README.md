# 大学3Dマップ（展示サイト）

`npm install` のあと `npm run build` で、公開用のファイルが `docs/` にできます。GitHub Pagesは `main` ブランチの `docs/` を公開します。変更したらビルドして、`docs/` も一緒にコミットします。

## 大学のマップを追加する
1. `data/maps/<大学のID>/` を作る（IDは `data/universities.tsv` の1列目）
2. 3Dモデルを `model.glb` として置く。建物ごとに、オブジェクト名をIDにする
3. `map.json` に建物の `id`・`name`・`for`（学部／大学院）・`text` と、`credit`（出典）を書く。形は `data/maps/mihon/map.json` と同じ
4. `npm run build` して `docs/` ごとコミットする。その大学は自動で「公開中」に変わる

公立・私立の大学は `data/universities.tsv` に行を足す（6列目に `公立` または `私立`）。

`npm run preview` は、全ページを1枚にまとめた確認用を `preview/` に作ります。
