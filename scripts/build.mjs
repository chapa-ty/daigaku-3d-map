// サイトを docs/ に書き出す。--preview を付けると、全ページを1枚にまとめた確認用を preview/ に書き出す。
// --draft を付けると、map.json に "draft": true がある公開前のマップも入れて draft/ に書き出す(公開しない)。
import {readdirSync, readFileSync as rd, writeFileSync, mkdirSync, rmSync, existsSync, copyFileSync} from 'node:fs';
import {buildSync} from 'esbuild';
const P = process.argv.includes('--preview'), DR = process.argv.includes('--draft'), OUT = P ? 'preview' : DR ? 'draft' : 'docs', SITE = '大学3Dマップ';
const BASE = 'https://chapa-ty.github.io/daigaku-3d-map/'; // 公開先のURL。変わったらここを直す
const VERIFY = 'google7b6fb165868f1aba.html'; // Search Consoleの所有者確認。消すと確認が外れる
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSebcZFlAJdUtctJun-H3hl3iaQCZX7Fst9l7mJCFFIvORq60g/viewform';
const V = '?v=' + Date.now().toString(36); // 更新直後に古いCSSやJSと混ざらないように付ける
process.chdir(new URL('..', import.meta.url).pathname);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');

const AREAS = {'北海道・東北':'北海道 青森県 岩手県 宮城県 秋田県 山形県 福島県','関東':'茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県','中部':'新潟県 富山県 石川県 福井県 山梨県 長野県 岐阜県 静岡県 愛知県','近畿':'三重県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県','中国・四国':'鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県','九州・沖縄':'福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県 沖縄県'};
const KINDS = ['国立', '公立', '私立'];
// キャンパスを飛び回れる大学は campus.json、見本のような小さな模型は model.glb を置く
const isCampus = id => existsSync(`data/maps/${id}/campus.json`);
const loadMap = id => { const d = `data/maps/${id}`; if (!existsSync(`${d}/map.json`) || !(isCampus(id) || existsSync(`${d}/model.glb`))) return null;
  const m = JSON.parse(rd(`${d}/map.json`, 'utf8')); if (m.draft && !DR) return null;
  return isCampus(id) ? {...m, buildings: JSON.parse(rd(`${d}/campus.json`, 'utf8')).b.map(({id, name, text}) => ({id, name, text}))} : m; };
const mapFiles = id => isCampus(id) ? ['campus.json', 'town.json', 'ground.jpg'].filter(f => existsSync(`data/maps/${id}/${f}`)) : ['model.glb'];
// 2つ目からのキャンパスは data/maps/<大学ID>--<キャンパス>/ に置く。ページは u/<大学ID>/<キャンパス>/
const DIRS = readdirSync('data/maps').sort();
const loadMaps = id => [id, ...DIRS.filter(d => d.startsWith(id + '--'))].map(id => ({id, map: loadMap(id)})).filter(c => c.map);
// 列: ID / 大学名 / 都道府県 / 公式サイト / grad=大学院だけの大学 / 公立・私立（空欄は国立）
const unis = rd('data/universities.tsv', 'utf8').trim().split('\n').map(l => {
  const [id, name, pref, url, grad, kind] = l.split('\t');
  const area = Object.keys(AREAS).find(a => AREAS[a].split(' ').includes(pref));
  if (!area || !/^https?:\/\//.test(url)) throw new Error('データを確認してください: ' + l);
  return {id, name, pref, area, url, grad: grad === 'grad', kind: kind || '国立', maps: loadMaps(id)};
}).map(u => ({...u, map: u.maps[0]?.map}));
// 本部のキャンパスより先に、ほかのキャンパスだけを公開している大学。u/<大学ID>/ は公開中のキャンパスへの案内になる
const subOnly = u => u.maps.length > 0 && u.maps[0].id !== u.id, named = u => u.maps.length > 1 || subOnly(u);
for (const u of unis) if (u.id.includes('--') || ((u.maps.length > 1 || subOnly(u)) && !u.maps.every(c => isCampus(c.id)))) throw new Error('キャンパスの置き方を確認してください: ' + u.id);
const put = unis.flatMap(u => u.maps); // 公開するマップ全部
if (new Set(unis.map(u => u.id)).size !== unis.length) throw new Error('IDが重複しています');
const live = unis.filter(u => u.map);

const dl = (c, L) => `<dl class="${c}">${L.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
const steer = dl('c-pc', [['ドラッグ', '地図をつかんで移動'], ['つまむ・広げる', '拡大・縮小'], ['2本指で滑らせる', '画面の中央を中心に、上下左右へ回り込む'], ['クリック', '建物に近づいて紹介']])
  + dl('c-sp', [['1本指', '地図をつかんで移動'], ['つまむ・広げる', '拡大・縮小'], ['2本指で滑らせる', '画面の中央を中心に、上下左右へ回り込む'], ['建物をタップ', '近づいて紹介']]);
const viewer = (id, up) => `<div class="viewer" data-map="${id}" data-model="${up}maps/${id}/model.glb"><p class="load">3Dマップを読み込み中</p><span class="tip" hidden></span>
<button type="button" class="whole" data-zoom="0">全体</button></div>`;
const data = (id, m) => `<script type="application/json" id="map-${id}">${json(isCampus(id) ? {...m, buildings: undefined, note: undefined, credit: undefined} : m)}</script>`;
const tour = (id, m, up) => `<section class="tour" data-tour>${viewer(id, up)}<div class="side"><h2>操作方法</h2><p class="note"><span class="c-pc">最初に、模型を1回クリックします。</span><span class="c-sp">最初に、模型を1回タップします。</span></p>${steer}<h2>建物</h2><div class="seg" role="group" aria-label="見る人で建物を絞る">${[['', 'すべて'], ['学部', '学部'], ['大学院', '大学院']].map(([v, t]) => `<button type="button" data-use="${v}" aria-pressed="${!v}">${t}</button>`).join('')}</div>
<ul>${m.buildings.map(b => `<li><button type="button" data-b="${esc(b.id)}" aria-expanded="false">${esc(b.name)}<small>${esc((b.for || []).join('・'))}</small></button><p>${esc(b.text)}</p></li>`).join('')}</ul>
<p class="note">操作は、大学の3Dマップと同じです。この見本では、模型の外を押すと、ページのスクロールに戻ります。${esc(m.credit || '')}</p></div></section>`;
// 自由に飛び回れるキャンパス。動かすのは src/campus.js。credit と note は map.json に書いたHTMLをそのまま出す
const x = '<button type="button" class="c-x" aria-label="閉じる">×</button>';
const NOTE = '大学の公式サイトではありません。建物の形や位置は、実際と違うことがあります。';
const campus = (u, up) => { const {id, map: m} = u; return `<section class="campus" data-map="${id}" data-base="${up}maps/${id}/" data-v="${V}"><div class="c-v"><div class="c-msg" role="status">3Dマップを読み込み中</div><div class="c-labs"></div></div>
<div class="c-bar"><button type="button" class="c-menub" aria-expanded="false">メニュー</button><h1><small>${esc(u.name)}</small> ${u.maps.length > 1 ? `<select class="c-camp" aria-label="キャンパス" autocomplete="off">${u.maps.map(c => `<option value="${L.uni(c.id, up)}"${c.id === id ? ' selected' : ''}>${esc(c.map.campus)}</option>`).join('')}</select>` : esc(m.campus)}</h1><button type="button" class="c-findb" aria-expanded="false">検索</button></div>
<div class="c-tmw" hidden><select class="c-tm" aria-label="時間帯">${['昼', '夕方', '夜'].map((t, i) => `<option value="${i}">${t}</option>`).join('')}</select></div><div class="c-d" hidden aria-live="polite"></div>
<p class="c-cr">© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>・<a href="https://maps.gsi.go.jp/development/ichiran.html">国土地理院</a>のデータを加工</p>
<div class="c-guide" hidden><h2>操作方法</h2>${steer}<button type="button" class="c-gclose">閉じる</button></div>
<div class="c-panel c-find" hidden><form class="c-form" role="search"><label for="q-${id}">建物を検索</label><input class="c-q" id="q-${id}" type="search" placeholder="例：図書館" autocomplete="off">${x}</form><p class="c-none" hidden>その名前の建物は見つかりません。</p>
${Object.entries(m.zone).map(([z, t]) => `<section><h2>${esc(t)}</h2><ul>${m.buildings.filter(b => b.id[0] === z).map(b => `<li><button type="button" data-b="${esc(b.id)}" aria-pressed="false">${esc(b.name)}</button><p>${esc(b.text)}</p></li>`).join('')}</ul></section>`).join('')}</div>
<div class="c-panel c-menu" hidden>${x}<h2>見る場所</h2><div class="c-views" role="group" aria-label="見る場所"></div><div class="c-acts"><button type="button" class="c-help">操作方法</button><button type="button" class="c-lb">建物名を隠す</button></div>
<h2>このマップについて</h2><p>${NOTE}入試や見学の最新情報は、大学の公式サイトで確認してください。</p>
<details><summary>細かい操作</summary><p>パソコンでは、ドラッグで地図をつかんで動かします。タッチパッドでは、2本指をつまむ・広げると拡大・縮小します。2本指をそろえて滑らせると、画面の中央を中心に、上下左右へ回り込みます。マウスでは、ホイールで拡大・縮小、右ボタンのドラッグで回り込みます。</p><p>スマホでは、1本指で地図をつかんで動かします。2本指を広げる・つまむで拡大・縮小、そろえて滑らせると画面の中央を中心に、上下左右へ回り込みます。ひねっても左右に回ります。</p><p>建物か建物の名前を押すと、近くへ移動して紹介が出ます。建物名を隠している間は、建物を押しても動きません。</p></details>
<details><summary>実物との違い</summary>${m.note.map(t => `<p>${t}</p>`).join('')}</details><details><summary>出典</summary><p>${m.credit}</p></details>
<details><summary>大学の情報</summary><p>${u.kind}大学、本部は${u.pref}。${u.grad ? '大学院のみの大学です。' : '学部と大学院があります。'}<br><a href="${esc(u.url)}">${esc(u.name)}の公式サイト</a></p></details>
<p class="c-links"><a href="${L.list(up)}">大学一覧へ</a><a href="${L.about(up)}">このサイトについて</a></p></div></section>`; };
const plinth = `<svg viewBox="0 0 480 270" role="img" aria-label="まだ何も載っていない模型の台"><path d="M240 50 450 145 240 240 30 145z" fill="#fff"/><path d="M30 145v16l210 95v-16z" fill="#c4d3da"/><path d="M450 145v16L240 256v-16z" fill="#a3b8c2"/><g fill="none" stroke="#13242e" stroke-width="2" stroke-dasharray="7 6"><path d="m235 88 70 32-54 24-70-32zM140 128l58 26-44 20-58-26zM318 134l50 23-66 30-50-23z"/></g></svg>`;

const L = {home: up => P ? '#home' : up || './', list: up => P ? '#list' : `${up}list/`, about: up => P ? '#about' : `${up}about/`, sample: up => P ? '#sample' : `${up}sample/`, uni: (id, up) => P ? `#u-${id}` : `${up}u/${id.replace('--', '/')}/`};
const count = k => unis.filter(u => u.kind === k);

const home = up => `<section class="hero foam"><div><h1>大学のキャンパスを、3Dの模型で見る</h1><p>大学や大学院への進学を考えている人のための、全国の大学の3Dマップ展示サイトです。行く前に、建物の場所と広さがわかります。</p><div class="btns"><a class="btn" href="${L.list(up)}">大学を探す</a><a class="btn alt" href="${L.sample(up)}">見本で操作を試す</a></div><p class="note">表示中の模型は架空のキャンパスです。</p></div>${viewer('mihon', up)}</section>
<section class="band"><div class="in"><h2>学部・大学院別の建物案内</h2><div class="two">
<div><h3>大学をめざす人</h3><p>毎日通うことになる場所を、入学前に確かめられます。</p><ul><li>授業を受ける講義棟と、学部ごとの校舎</li><li>図書館、食堂など、ふだん使う建物</li><li>オープンキャンパスの前に、門からの道順</li></ul></div>
<div><h3>大学院をめざす人</h3><p>研究室のある建物と、その周りを確かめられます。</p><ul><li>研究科ごとの建物と研究棟</li><li>研究室訪問で向かう建物の場所</li><li>大学院だけの大学も、一覧から絞り込み</li></ul></div></div></div></section>
<section class="band pale"><div class="in"><h2 style="margin-bottom:12px">${live.length ? `${live.length}校の3Dマップを公開中` : '3Dマップの公開状況'}</h2>${live.length ? `<p>${live.map(u => named(u) ? esc(u.name) + '：' + u.maps.map(c => `<a href="${L.uni(c.id, up)}">${esc(c.map.campus)}</a>`).join('、') : `<a href="${L.uni(u.id, up)}">${esc(u.name)}</a>`).join('<br>')}</p>` : '<p>最初のマップを準備しています。国立大学から始めて、公立大学、私立大学の順に増やします。</p>'}
<ul class="plan">${KINDS.map((k, i) => { const c = count(k); return `<li><h3>${k}大学</h3><b>${c.length ? `${c.filter(u => u.map).length} / ${c.length}校` : 'これから'}</b>${c.length ? '公開した数と対象の数' : i === 1 ? '国立大学のあとに追加' : '知名度の高い大学から追加'}</li>`; }).join('')}</ul></div></section>`;

const list = up => `<section class="band"><div class="in"><h1>大学一覧</h1><div id="finder"><div><label for="q">大学名・都道府県</label><input id="q" type="search" placeholder="例：京都" autocomplete="off"></div><div><label for="area">地域</label><select id="area"><option value="">すべて</option>${Object.keys(AREAS).map(a => `<option>${a}</option>`).join('')}</select></div>
<div><span class="lab">設置者</span><div class="seg" role="group" aria-label="設置者">${['', ...KINDS].map(k => `<button type="button" data-kind="${k}" aria-pressed="${!k}">${k || 'すべて'}</button>`).join('')}</div></div>
<div><span class="lab">進学先</span><div class="seg" role="group" aria-label="進学先">${[['', 'すべて'], ['u', '学部がある大学'], ['g', '大学院だけの大学']].map(([v, t]) => `<button type="button" data-step="${v}" aria-pressed="${!v}">${t}</button>`).join('')}</div></div></div>
<p id="hits" aria-live="polite">${unis.length}校</p><p id="none" hidden></p>
${Object.keys(AREAS).map(a => `<div class="area" data-a="${a}"><h2>${a}</h2><ul>${unis.filter(u => u.area === a).sort((x, y) => KINDS.indexOf(x.kind) - KINDS.indexOf(y.kind)).map(u => `<li data-t="${esc(u.name + ' ' + u.pref)}" data-k="${u.kind}" data-s="${u.grad ? 'g' : 'u'}"><a href="${L.uni(subOnly(u) ? u.maps[0].id : u.id, up)}">${esc(u.name)}<small>${u.kind}・${u.pref}・<span${u.map ? ' class="open"' : ''}>${u.map ? '公開中' : '準備中'}</span>${named(u) ? '・' + u.maps.map(c => esc(c.map.campus.replace('キャンパス', ''))).join('、') : ''}</small></a></li>`).join('')}</ul></div>`).join('')}</div></section>`;

const uni = (u, up) => isCampus(u.id) && u.map ? campus(u, up) : `<section class="band" style="padding-bottom:36px"><div class="in"><p class="crumb"><a href="${L.list(up)}">大学一覧</a> ＞ ${u.area}</p><h1>${esc(u.name)}</h1></div></section>
${u.sub ? `<section class="band foam"><div class="in empty"><div class="stack"><h2>3Dマップ公開中</h2><p>${u.maps.map(c => esc(c.map.campus)).join('、')}の3Dマップを公開しています。ほかのキャンパスは準備中です。</p>${u.maps.map(c => `<a class="btn" href="${L.uni(c.id, up)}">${esc(c.map.campus)}の3Dマップ</a>`).join('')}</div>${plinth}</div></section>` : u.map ? tour(u.id, u.map, up) : `<section class="band foam"><div class="in empty"><div class="stack"><h2>3Dマップ準備中</h2><p>${u.grad ? '公開すると、研究科の建物や研究室のある棟を3Dで見られるようになります。' : '公開すると、学部の校舎と大学院の研究棟を3Dで見られるようになります。'}</p><a class="btn" href="${L.sample(up)}">見本で操作を試す</a></div>${plinth}</div></section>`}
<section class="band"><div class="in"><dl class="facts"><dt>設置者</dt><dd>${u.kind}</dd><dt>本部</dt><dd>${u.pref}</dd><dt>進学先</dt><dd>${u.grad ? '大学院のみ（学部はありません）' : '学部・大学院'}</dd><dt>公式サイト</dt><dd><a href="${esc(u.url)}">${esc(u.url)}</a></dd></dl><p class="note" style="margin-top:20px">入試や見学の最新情報は、大学の公式サイトで確認してください。</p></div></section>`;

const M = loadMap('mihon');
const sample = up => `<section class="band" style="padding-bottom:32px"><div class="in stack"><h1>見本のキャンパス</h1><p>建物を押すと名前と説明が出ます。「学部」「大学院」を選ぶと、関係する建物に色がつきます。</p></div></section>${tour('mihon', M, up)}`;
const about = () => `<section class="band"><div class="in stack"><h1>このサイトについて</h1><p>${SITE}は、全国の大学のキャンパスを3Dマップにして展示するサイトです。大学や大学院への進学を考えている人が、キャンパスの様子を知る手がかりになることをめざしています。</p>
<h2 style="padding-top:28px">公開の順番</h2><p>国立大学、公立大学、知名度の高い私立大学の順に、できたものから公開します。</p>
<h2 style="padding-top:28px">大学公式サイトとの関係</h2><p>大学の公式サイトではありません。各大学とは関係のない個人が作っています。建物の形や位置は実際と違うことがあります。入試、見学、構内への立ち入りについては、各大学の案内を確認してください。</p>
<h2 style="padding-top:28px">データの出典</h2><p>国立大学の一覧と公式サイトのリンクは、<a href="https://www.mext.go.jp/b_menu/link/daigaku1.htm">文部科学省の国立大学リンク集</a>をもとにしています。3Dマップの出典は、それぞれのマップの近くに書きます。</p>
<h2 style="padding-top:28px">お問い合わせ</h2><p>間違いの指摘、3Dマップの希望、その他のお問い合わせは、Googleフォームで受け付けています。</p><p><a class="btn" href="${FORM}">お問い合わせフォーム</a></p></div></section>`;

const FONT = 'https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap';
const css = rd('src/style.css', 'utf8');
// 検索結果に出ることがある紹介文。ページごとに変える
const DESC = {
  home: '大学や大学院への進学を考えている人のための、全国の大学の3Dマップ展示サイト。国立大学から順に公開。',
  list: `3Dマップを公開中・準備中の大学${unis.length}校の一覧。地域、設置者、学部のある大学・大学院だけの大学で絞り込み、大学名や都道府県で検索できます。`,
  sample: '架空のキャンパスで3Dマップの操作を試せる見本ページ。建物の説明や、学部・大学院別の建物の切り替えを体験できます。',
  about: 'サイトの目的、3Dマップの公開の順番、データの出典、お問い合わせ先。各大学の公式サイトではありません。',
};
const uniDesc = u => `${u.name}（${u.kind}・${u.pref}）` + (u.sub ? `の3Dマップの案内。${u.maps.map(c => c.map.campus).join('、')}を公開中です。` : u.map
  ? isCampus(u.id) ? `の${u.map.campus}を3Dマップで紹介。${u.map.buildings.length}棟の名前と紹介を見ながら、構内を自由に飛び回れます。` : `のキャンパスを3Dマップで紹介。${u.grad ? '研究科や研究室の' : '学部・大学院別に'}建物を確認できます。`
  : `の3Dマップは準備中です。${u.grad ? '大学院だけの大学' : '学部と大学院のある大学'}で、公式サイトへのリンクを掲載しています。`);
const head = (t, desc, extra = '') => `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>${esc(t)}</title>${extra}<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(desc)}"><link rel="stylesheet" href="${FONT}">`;
const top = (up, cur) => `<header><a class="logo" href="${L.home(up)}">${SITE}</a><nav>${[['list', '大学一覧'], ['sample', '見本'], ['about', 'このサイトについて']].map(([k, t]) => `<a href="${L[k](up)}"${cur === k ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav></header>`;
const foot = up => `<footer><div class="in"><p>${SITE}<br>各大学の公式サイトではありません。</p><div><a href="${L.list(up)}">大学一覧</a><a href="${L.about(up)}">このサイトについて</a><a href="${FORM}">お問い合わせ</a></div></div></footer>`;

rmSync(OUT, {recursive: true, force: true}); mkdirSync(OUT);
// three 0.128 は、シェーダーを1つ作るたびに終わるまで待つ。Windowsでは初回に画面が何十秒も固まるので、
// 待つのを最初に描くときまで遅らせる(新しい版の three と同じやり方)。campus.js の warm() と組で使う
const THREE = 'node_modules/.three128-lazy.mjs';
{
  let t = rd('node_modules/three128/build/three.module.js', 'utf8');
  const swap = (a, b) => { if (t.split(a).length !== 2) throw new Error('three128 の書き換え箇所が見つかりません: ' + a); t = t.replace(a, () => b); };
  swap('const progUniforms = program.getUniforms();\n\t\tconst uniformsList = WebGLUniforms.seqWithValue( progUniforms.seq, uniforms );', '');
  swap('materialProperties.uniformsList = uniformsList;', 'materialProperties.uniformsList = null;');
  t = t.replaceAll('materialProperties.uniformsList, ', '( materialProperties.uniformsList || ( materialProperties.uniformsList = WebGLUniforms.seqWithValue( materialProperties.currentProgram.getUniforms().seq, materialProperties.uniforms ) ) ), ');
  writeFileSync(THREE, t);
}
const js = (f, o) => buildSync({entryPoints: [f], bundle: true, minify: true, format: 'iife', charset: 'utf8', alias: {three128: './' + THREE}, outfile: `${OUT}/${o}`, legalComments: 'eof'});
js('src/viewer.js', 'viewer.js');
if (put.some(c => isCampus(c.id))) js('src/campus.js', 'campus.js');
for (const id of [...(P ? [] : ['mihon']), ...put.map(c => c.id)]) {
  const d = `data/maps/${id}`, o = `${OUT}/maps/${id}`; mkdirSync(o, {recursive: true});
  for (const f of mapFiles(id)) copyFileSync(`${d}/${f}`, `${o}/${f}`);
  // その大学だけの造形。campus.js より先に読み、window.CAMPUS_MODEL[ID] に入れる
  if (isCampus(id) && existsSync(`${d}/model.js`)) buildSync({stdin: {contents: `import m from './model.js';(window.CAMPUS_MODEL??={})[${JSON.stringify(id)}]=m`, resolveDir: d}, bundle: true, minify: true, format: 'iife', charset: 'utf8', outfile: `${o}/model.js`});
}
const scripts = (id, up) => isCampus(id) ? `${existsSync(`data/maps/${id}/model.js`) ? `<script src="${up}maps/${id}/model.js${V}"></script>` : ''}<script src="${up}campus.js${V}"></script>` : `<script src="${up}viewer.js${V}"></script>`;
const pages = [['home', '', SITE, home], ['list', 'list/', '大学一覧', list], ['sample', 'sample/', '見本のキャンパス', sample], ['about', 'about/', 'このサイトについて', about], ...unis.flatMap(u => [...(subOnly(u) ? [{id: u.id, sub: true}] : []), ...(u.maps.length ? u.maps : [u])].map(c => { const v = {...u, ...c}; return [`u-${v.id}`, `u/${v.id.replace('--', '/')}/`, named(u) && !v.sub ? `${u.name} ${v.map.campus}` : u.name, up => uni(v, up), uniDesc(v)]; }))];
if (P) {
  const maps = [['mihon', M], ...put.map(c => [c.id, c.map])];
  writeFileSync(`${OUT}/index.html`, head(SITE, DESC.home, `<meta name="claude:search" content="大学と大学院への進学を考える人に向けた、大学キャンパスの3Dマップ展示サイトの試作。架空のキャンパス模型を回転・拡大でき、国立大学85校の一覧を検索と絞り込みで探せる。白と水色の、建築模型のような見た目。キャンパスマップ、大学案内サイト。">`) + `<style>${css}</style></head><body>${top('')}<main>${pages.map(([id, , , f]) => `<div class="view" data-view="${id}" hidden>${f('')}</div>`).join('\n')}</main>${foot('')}
${maps.map(([id, m]) => data(id, m) + (isCampus(id) ? '' : `<script type="text/plain" id="glb-${id}">${rd(`data/maps/${id}/model.glb`).toString('base64')}</script>`)).join('')}
<script>{const show=()=>{const h=location.hash.slice(1),vs=[...document.querySelectorAll('.view')],v=vs.find(x=>x.dataset.view===h)||vs[0];vs.forEach(x=>x.hidden=x!==v);document.querySelectorAll('nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+v.dataset.view));scrollTo(0,0)};addEventListener('hashchange',show);show()}
${rd('src/list.js', 'utf8')}</script><script src="viewer.js"></script>${put.filter(c => isCampus(c.id)).map(c => scripts(c.id, '')).join('').replace(/(<script src="campus.js"><\/script>)(?=.*\1)/g, '')}</body></html>`);
} else {
  writeFileSync(`${OUT}/style.css`, css); copyFileSync('src/list.js', `${OUT}/list.js`); writeFileSync(`${OUT}/.nojekyll`, '');
  for (const [id, path, title, f, desc = DESC[id]] of pages) {
    const up = '../'.repeat(path.split('/').length - 1), body = f(up), m = body.match(/data-map="([^"]+)"/)?.[1];
    mkdirSync(`${OUT}/${path}`, {recursive: true});
    // マップのページは、CSSの読み込みだけ失敗して画面が崩れることがないように、HTMLに入れる
    writeFileSync(`${OUT}/${path}index.html`, head(id === 'home' ? SITE : `${title}｜${SITE}`, desc) + `${isCampus(m) ? `<style>${css}</style>` : `<link rel="stylesheet" href="${up}style.css${V}">`}</head><body>${isCampus(m) ? `<main>${body}</main>` : `${top(up, id)}<main>${body}</main>${foot(up)}`}${m ? data(m, loadMap(m)) + scripts(m, up) : ''}${id === 'list' ? `<script src="${up}list.js${V}"></script>` : ''}</body></html>`);
  }
  writeFileSync(`${OUT}/${VERIFY}`, `google-site-verification: ${VERIFY}`);
  writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(([, path]) => `<url><loc>${esc(BASE + path)}</loc></url>`).join('\n')}\n</urlset>\n`);
}
console.log(`${OUT}: ${pages.length}ページ、公開中 ${live.length}校 / ${unis.length}校、マップ ${put.length}枚`);
