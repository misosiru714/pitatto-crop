/* ぴたっとクロップ — 多言語（ja / en / ko）。各行は [日本語, English, 한국어] の順 */
const I18N = {
"title": [
"ぴたっとクロップ｜立ち絵の差分を同じ位置・サイズで切り抜くツール",
"Pitatto Crop | Crop character variants to match a reference",
"Pitatto Crop | 스탠딩 일러스트 차분을 같은 위치·크기로 자르기"
],
"metaDescription": [
"切り抜き済みの立ち絵を基準に、切り抜き前の立ち絵差分を同じ位置・同じサイズで切り抜く無料ツール。",
"Batch crop character variants and standing character images to match a cropped reference. Images stay in your browser.",
"이미 자른 스탠딩 일러스트를 기준으로 차분 이미지를 같은 위치·크기로 잘라내는 무료 도구."
],
"h1small": [
"PITATTO CROP ／ 立ち絵差分の位置合わせ切り抜きツール",
"PITATTO CROP / Position-matched cropping for character variants",
"PITATTO CROP / 스탠딩 일러스트 차분 위치 맞춤 크롭 도구"
],
"lead": [
"切り抜き済みの立ち絵を“型”にして、切り抜き前の差分を同じ位置・同じサイズで切り抜きます。画像は端末の外に送信されず、ブラウザの中だけで処理します。",
"Use your already-cropped character image as a template and crop the uncropped variants at the same position and size. Images never leave your device; everything runs in your browser.",
"이미 잘라낸 스탠딩 일러스트를 기준으로, 자르기 전 차분을 같은 위치·같은 크기로 잘라냅니다. 이미지는 기기 밖으로 전송되지 않고 브라우저 안에서만 처리됩니다."
],
"step1": [
"切り抜き済みの立ち絵を①に入れる",
"Drop the cropped character image into ①",
"자른 일러스트를 ①에 넣기"
],
"step2": [
"切り抜き前の差分を②に入れる（複数OK）",
"Drop the uncropped character variants into ② (multiple OK)",
"자르기 전 차분을 ②에 넣기 (여러 장 가능)"
],
"step3": [
"位置を確認して、PNG / ZIPで保存",
"Check the position, then save as PNG / ZIP",
"위치를 확인하고 PNG / ZIP으로 저장"
],
"dzRefB": [
"① 切り抜き済みの立ち絵（基準）",
"① Cropped character (reference)",
"① 자른 일러스트 (기준)"
],
"dzRefS": [
"1枚。ここをクリック、またはドロップ",
"One image. Click here or drop a file",
"1장. 여기를 클릭하거나 드롭"
],
"dzTgtB": [
"② 切り抜き前の立ち絵（差分）",
"② Uncropped characters (variants)",
"② 자르기 전 일러스트 (차분)"
],
"dzTgtS": [
"複数まとめてOK（最大 {0} 枚）。基準と同じ縮尺であること",
"Multiple OK (max {0}). Must be at the same scale as the reference",
"여러 장 가능 (최대 {0}장). 기준과 같은 배율이어야 합니다"
],
"selAll": [
"全選択 / 全解除",
"Select all / none",
"전체 선택 / 해제"
],
"clear2": [
"②をクリア",
"Clear ②",
"②비우기"
],
"fmtL": [
"保存形式",
"Format",
"저장 형식"
],
"webpO": [
"WebP（軽い・やや劣化）",
"WebP (smaller, slightly lossy)",
"WebP (가벼움·약간 손실)"
],
"sufL": [
"名前の末尾",
"Name suffix",
"파일명 끝"
],
"dEmpty": [
"左の一覧から画像を選ぶと、ここで位置を確認・微調整できます。<br>← → キーで前後に切り替え。",
"Select an image on the left to check and fine-tune its position here.<br>Use the ← → keys to switch images.",
"왼쪽 목록에서 이미지를 선택하면 여기서 위치를 확인·미세 조정할 수 있습니다.<br>← → 키로 이미지를 전환합니다."
],
"paneL": [
"切り抜き前（ピンク枠が一致位置）",
"Before cropping (pink frame = matched position)",
"자르기 전 (분홍 테두리가 일치 위치)"
],
"overlay": [
"重ね表示",
"Overlay",
"겹쳐 보기"
],
"saveOne": [
"この1枚を保存",
"Save this image",
"이 1장 저장"
],
"noteSum": [
"うまくいかないときは",
"If it doesn’t work",
"잘 안 될 때는"
],
"n1": [
"①と②は、同じ縮尺の画像である必要があります。拡大・縮小されていると位置が合いません。",
"① and ② must be at the same scale. Scaled images will not match.",
"①과 ②는 같은 배율의 이미지여야 합니다. 확대·축소되어 있으면 위치가 맞지 않습니다."
],
"n2": [
"一覧の丸印が「要確認」のときは、右のパネルで X / Y を直接調整できます。",
"If the dot says “needs check”, adjust X / Y in the right panel.",
"목록의 점이 「확인 필요」이면 오른쪽 패널에서 X / Y를 직접 조정하세요."
],
"n3": [
"「一致 ◯%」は、①と明るさがほぼ同じ画素の割合です。表情などが違う差分は、位置が合っていても100%になりません（目安：80%以上でぴったり、55%以上でたぶんOK）。",
"“Match N%” is the share of pixels with nearly the same brightness as ①. Variants with different expressions never reach 100% even when aligned (guide: 80%+ exact, 55%+ probably OK).",
"「일치 ◯%」는 ①과 밝기가 거의 같은 픽셀의 비율입니다. 표정 등이 다른 차분은 위치가 맞아도 100%가 되지 않습니다 (기준: 80% 이상 정확, 55% 이상 아마 OK)."
],
"n4": [
"背景が単色で輪郭の少ない画像は、位置がずれやすいことがあります。",
"Images with a plain background and few outlines may be misaligned.",
"배경이 단색이고 윤곽이 적은 이미지는 위치가 어긋나기 쉽습니다."
],
"n5": [
"右パネルのプレビューはドラッグで動かせます。Shift＋矢印キーで1px、Alt も押すと10pxずつ動きます。",
"Drag the preview in the right panel to move it. Shift+arrows move 1px; add Alt for 10px.",
"오른쪽 패널의 미리보기는 드래그로 움직일 수 있습니다. Shift＋방향키는 1px, Alt를 더하면 10px씩 이동합니다."
],
"n6": [
"保存形式（PNG / WebP）と名前の末尾は、上の設定で変えられます。",
"Format (PNG / WebP) and name suffix can be changed in the settings above.",
"저장 형식(PNG / WebP)과 파일명 끝은 위 설정에서 바꿀 수 있습니다."
],
"diagBtn": [
"診断情報を保存（JSON）",
"Save diagnostics (JSON)",
"진단 정보 저장 (JSON)"
],
"diagHint": [
"不具合は、X の <a href=\"https://x.com/misono_siru\" target=\"_blank\" rel=\"noopener\">@misono_siru</a> に DM で、このファイルを添えて教えてください。画像・ファイル名は含まれません。",
"Report bugs by DM to <a href=\"https://x.com/misono_siru\" target=\"_blank\" rel=\"noopener\">@misono_siru</a> on X with this file attached. It contains no images or file names.",
"버그는 X의 <a href=\"https://x.com/misono_siru\" target=\"_blank\" rel=\"noopener\">@misono_siru</a>에게 DM으로 이 파일을 첨부해 알려 주세요. 이미지·파일명은 포함되지 않습니다."
],
"credit": [
"制作：美園ハジメ",
"By 美園ハジメ",
"제작: 美園ハジメ"
],
"lvOk": [
"ぴったり",
"Exact",
"정확"
],
"lvMid": [
"たぶん合ってる（表情などの違い分は下がります）",
"Probably OK (expression differences lower the score)",
"아마 맞음 (표정 등의 차이만큼 낮아집니다)"
],
"lvBad": [
"怪しい。X / Y で調整するか、縮尺を確認してください",
"Doubtful. Adjust X / Y or check the scale",
"의심스러움. X / Y를 조정하거나 배율을 확인하세요"
],
"matchPct": [
"一致 {0}%：",
"Match {0}%: ",
"일치 {0}%: "
],
"needRef": [
"①の基準画像を入れると、探索を始めます。",
"Add the reference image in ① to start matching.",
"①에 기준 이미지를 넣으면 탐색을 시작합니다."
],
"searching": [
"一致する位置を探しています…",
"Searching for the matching position…",
"일치하는 위치를 찾는 중…"
],
"errBig": [
"基準（①）のほうが大きいので切り抜けません。②は①以上のサイズにしてください。",
"The reference (①) is larger, so it can’t be cropped. ② must be at least as large as ①.",
"기준(①)이 더 커서 자를 수 없습니다. ②는 ① 이상의 크기여야 합니다."
],
"errFail": [
"処理に失敗しました",
"Processing failed",
"처리에 실패했습니다"
],
"resultSize": [
"切り抜き結果 {0} × {1}",
"Cropped result {0} × {1}",
"자르기 결과 {0} × {1}"
],
"zipBtn": [
"ZIPで保存（{0}枚）",
"Save as ZIP ({0})",
"ZIP으로 저장 ({0}장)"
],
"zipMaking": [
"ZIPを作っています…",
"Building ZIP…",
"ZIP 생성 중…"
],
"sum": [
"ぴったり {0} ／ たぶんOK {1} ／ 要確認 {2}　（サムネ右上の丸の色）",
"Exact {0} / Probably OK {1} / Check {2} (dot at the thumbnail’s top right)",
"정확 {0} / 아마 OK {1} / 확인 필요 {2} (썸네일 오른쪽 위 점 색)"
],
"cnt": [
"{0} / {1} 枚",
"{0} / {1}",
"{0} / {1}장"
],
"cntLoad": [
"（読み込み中… 残り {0}）",
" (loading… {0} left)",
" (불러오는 중… {0}장 남음)"
],
"cntSkip": [
"（上限を超えた {0} 枚は読み込んでいません）",
" ({0} over the limit were not loaded)",
" (상한을 넘은 {0}장은 불러오지 않았습니다)"
],
"loadFail": [
"読み込めませんでした",
"Could not load",
"불러올 수 없습니다"
],
"ariaZip": [
"ZIPに含める",
"Include in ZIP",
"ZIP에 포함"
]
};
const LANGS = ['ja', 'en', 'ko'];
let LANG = (() => {
  try{ const s = localStorage.getItem('pitatto_lang'); if(LANGS.includes(s)) return s; }catch(e){}
  const n = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return LANGS.includes(n) ? n : 'en';
})();
function tr(key, ...a){
  const row = I18N[key]; let s = row ? (row[LANGS.indexOf(LANG)] || row[0]) : key;
  a.forEach((v, i) => { s = s.split('{' + i + '}').join(v); });
  return s;
}
function applyLang(){
  document.documentElement.lang = LANG; document.title = tr('title');
  const description = tr('metaDescription');
  const metaDescription = document.querySelector('meta[name="description"]');
  if(metaDescription) metaDescription.setAttribute('content', description);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if(ogTitle) ogTitle.setAttribute('content', tr('title'));
  const ogDescription = document.querySelector('meta[property="og:description"]');
  if(ogDescription) ogDescription.setAttribute('content', description);
  const twitterTitle = document.querySelector('meta[name="twitter:title"]');
  if(twitterTitle) twitterTitle.setAttribute('content', tr('title'));
  const twitterDescription = document.querySelector('meta[name="twitter:description"]');
  if(twitterDescription) twitterDescription.setAttribute('content', description);
  document.querySelectorAll('meta[property="og:locale"]').forEach(el => el.remove());
  const ogLocale = document.createElement('meta');
  ogLocale.setAttribute('property', 'og:locale');
  ogLocale.setAttribute('content', LANG === 'ja' ? 'ja_JP' : LANG === 'ko' ? 'ko_KR' : 'en_US');
  document.head.appendChild(ogLocale);
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = tr(el.dataset.i18n, MAX_TARGETS); });
  if(typeof onLangChange === 'function') onLangChange();
}
function setLang(l){ LANG = l; try{ localStorage.setItem('pitatto_lang', l); }catch(e){} applyLang(); }
