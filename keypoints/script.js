import { phoneDur, readTime } from '../engine/src/engine/beatclock.js';
// 《一隻紙鳥的導覽：Cinematic Deck 重點》— one entry per scene, in play order. Words live here; scene files only draw.
// Story design: keypoints/STORY.md. Lint: node tools/lint-keypoints.mjs

const BEATS = () => [{ dur: 6, delay: 1.5, hold: 2 }, { dur: 11, hold: 3 }, { dur: 5, hold: 2 }];

export const SCRIPT = [
  {
    id: 'desk', title: '大綱醒了', place: '書房・講稿桌　深夜', core: '投影片負責說，電影負責演：大綱可以變成一部短片。',
    enterWith: 'fade', bed: 'title', heroBeat: 1, beats: BEATS(),
    headlines: ['', '投影片說，電影演', ''],
    captions: [
      '明天就要上台了。桌上只有一疊大綱，每一頁都是條列。',
      '檯燈一亮，最上面那頁自己摺了起來：翅膀、尾巴、一雙眼睛。是一隻紙鳥。',
      '牠歪著頭說：「大綱別只用唸的。我們來把它拍成一部片。」',
    ],
    notes: [
      '開場：每個講者都有過這種夜晚，手上只有條列式大綱。',
      'Cinematic Deck 的核心想法：投影片負責「說」，電影負責「演」。它把一份大綱、講稿或投影片，變成一部故事驅動的即時 3D 短片。',
      '接下來這隻紙鳥會帶我們看完整個流程，每一場牠都多學會一件事。',
    ],
    sources: [null, null, null], illustration: [false, true, false],
  },
  {
    id: 'paddy', title: '會長大的夥伴', place: '稻田小路　清晨', core: '一個主角、一個每場長出新能力的夥伴，成長就是課綱。',
    enterWith: 'dawn', bed: 'journey', heroBeat: 1, beats: BEATS(),
    headlines: ['', '夥伴的成長，就是課綱', ''],
    captions: [
      '清晨的稻田。田埂上有一排踏腳石，一路通到遠方。',
      '紙鳥跳上第一顆石頭，石頭亮了。再跳一顆，又亮一顆。每一顆，都是牠新學會的一件事。',
      '「主角是你，夥伴是我。我長出來的能力，就是你要講的重點。」',
    ],
    notes: [
      '第二個重點：故事骨架。整部片只有一個主角，通常代表台下的觀眾。',
      '再配一個會成長的夥伴，每一場長出一種新能力。夥伴的成長路線，就是你的課綱。一場一個重點，依序堆疊。',
      '這些要先寫進 story/STORY.md，再請第二個模型審一次故事，然後才寫程式。',
    ],
    sources: [null, null, null], illustration: [false, true, false],
  },
  {
    id: 'river', title: '停在投影片上', place: '溪邊渡口　上午', core: '每一場最後都是一張重點投影片，講多久就停多久。',
    enterWith: 'wash', bed: 'book', heroBeat: 1, beats: BEATS(),
    headlines: ['', '一場，只講一個重點', ''],
    captions: [
      '溪面上漂來一艘艘紙船，每艘船上只載一張卡片。',
      '一艘船靠岸停下。卡片站了起來，變成一張投影片。紙鳥守在旁邊，一動也不動。',
      '「你講多久，我就停多久。講完了，按一下，我們再出發。」',
    ],
    notes: [
      '第三個重點：重點投影片是教學的契約。每一場的最後一拍，固定是一張傳統投影片。',
      '手動模式會一直停在完整的投影片上，直到你按下一步。自動播放時，會依重點數量停留一段時間。',
      '按 K 可以暫停，按 S 跳到這一場的投影片，按 T 打開大綱，網址加上 #場景-拍數 可以直接分享到某一拍。',
    ],
    sources: [null, null, null], illustration: [false, true, false],
  },
  {
    id: 'rail', title: '九站製作線', place: '山間鐵道　午後', core: '從骨架到發布有九個階段，每一站都交出看得到的成果。',
    enterWith: 'wipe', cut: { dir: 1 }, bed: 'research', heroBeat: 1, beats: BEATS(),
    headlines: ['', '每一站，都交出成果', ''],
    captions: [
      '午後的山間鐵道。紙鳥站在小火車的車頂上，前面是一整排站牌。',
      '火車經過一站，站牌就亮一盞：故事、腳本、美術、場景、審查、教學層、效能，最後是發布。',
      '「每一站都要停下來給你看成果。你說可以，我們才開往下一站。」',
    ],
    notes: [
      '第四個重點：製作流程有九個階段，從 0 開始：骨架、故事、腳本與投影片、美術、場景、審查、教學層、效能、發布。',
      '每一站都有一個看得到的成果：STORY.md、script.js、圖片、場景檔、截圖、e2e 測試、效能報告、上線網址。',
      '關鍵是節奏：每一階段都先給使用者看，確認了才往下走，不要一口氣做完。',
    ],
    sources: [null, null, null], illustration: [false, true, false],
  },
  {
    id: 'gorge', title: '效能是一場考試', place: '峽谷吊橋　黃昏', core: '整部片在強、弱顯示卡上各實際播一次，掉格就修。',
    enterWith: 'mist', bed: 'pivot', heroBeat: 1, beats: BEATS(),
    headlines: ['', '掉格，就是不及格', ''],
    captions: [
      '黃昏的峽谷。吊橋上掛著一排燈籠，一盞燈就是一格畫面。',
      '紙鳥一盞一盞看過去。有一盞閃了一下，那就是掉格。牠飛過去，把那一場修好。',
      '「強的顯示卡考一次，弱的再考一次。兩次都過，才算數。」',
    ],
    notes: [
      '第五個重點：效能是一場考試。npm run perf 會在 Chrome 裡把整部片實際播一次。',
      '它看掉格比例、最久的一次卡頓、每一場的中位數耗時，還有播放中主執行緒的停頓，和 deck.json 裡的預算比。',
      '筆電要播的話，再用 npm run perf:igpu 模擬弱顯示卡考一次。沒過就修報告點名的那一場。',
    ],
    sources: [null, null, null], illustration: [false, true, false],
  },
  {
    id: 'lanterns', title: '一盞帶得走的燈', place: '老街夜空　夜', core: '整部片是一個離線 HTML 檔，不用伺服器也不用網路。',
    enterWith: 'blackout', bed: 'vision', heroBeat: 1, beats: BEATS(),
    headlines: ['', '一個檔案，到哪都能播', ''],
    captions: [
      '夜裡的老街。紙鳥把一路上的東西都收了起來：故事、場景、字型、音樂。',
      '全部摺進同一盞天燈。燈上只寫了一個名字：index.html。它慢慢升上夜空。',
      '「投影機、筆電、手機，打開就能播。沒有網路也沒關係。」',
    ],
    notes: [
      '第六個重點：成品是一個單一的 HTML 檔。字型、圖片、音樂都內嵌在裡面，不需要伺服器，也不需要網路。',
      '它在任何現代瀏覽器都能播，也會依照當下的機器自動調整畫質。',
      '要分享，就放上 GitHub Pages，或直接把檔案傳給別人。',
    ],
    sources: [null, null, null], illustration: [false, true, false],
  },
  {
    id: 'finale', title: '終章', place: '片尾', core: '六個重點收成一張地圖，帶得走。',
    enterWith: 'fade', bed: 'title', heroBeat: 1, finale: true,
    beats: [{ dur: 6, delay: 1.2, hold: 2 }, { dur: 10, hold: 4 }],
    headlines: ['', ''],
    captions: [
      '一份大綱、一隻紙鳥、六個重點。明天上台，你帶的是一部片。',
      '想做自己的那一部？從 GitHub 上的 Cinematic Deck 開始。',
    ],
    notes: [
      '收尾：六個重點排成一張地圖。',
      '專案在 GitHub：romanticamaj/cinematic-deck。在 Claude Code 安裝外掛，就能把自己的大綱做成電影感簡報。',
    ],
    sources: [null, null], illustration: [false, false],
  },
];

export const SLIDES = {
  desk: { title: 'Cinematic Deck 是什麼', points: ['把大綱、講稿或投影片，拍成 3D 短片', '可以一拍一拍講，也能自動播放', '最後輸出成一個離線 HTML 檔'],
    cap: '你拿出手機，記下今晚的第一個重點。', note: '收尾投影片：Cinematic Deck 把大綱變成電影感的 3D 短片，可講可播，輸出單一 HTML。' },
  paddy: { title: '故事骨架：主角與夥伴', points: ['一個主角，代表台下的觀眾', '夥伴每一場長出一種新能力', '一場一個重點，依序往上疊', '先寫 STORY.md，再請別的模型審'],
    cap: '你在田埂上停下來，把骨架記進手機。', note: '收尾投影片：主角＋會成長的夥伴；一場一個重點；先寫 STORY.md 並請第二個模型審。' },
  river: { title: '重點投影片：教學的契約', points: ['每一場的最後一拍，都是重點投影片', '手動模式：停到你按下一步為止', 'K 暫停、S 跳投影片、T 開大綱', '網址加 #場景-拍數，直接分享'],
    cap: '船靠了岸，你看著手機上的那一頁。', note: '收尾投影片：投影片固定在每場最後一拍；手動會停住；K、S、T 三個鍵；可用網址深連結。' },
  rail: { title: '九個階段的製作線', points: ['骨架 → 故事 → 腳本與投影片', '美術 → 場景 → 截圖審查', '教學層 → 效能 → 發布', '每一站都先給你看，再往下走'],
    cap: '火車進站的空檔，你把路線圖記下來。', note: '收尾投影片：九個階段，每一階段都有成果，確認後再往下。' },
  gorge: { title: '效能就是測試', points: ['npm run perf：整部片實際播一次', '看掉格、最久卡頓、每場耗時', '弱顯示卡用 perf:igpu 再考一次', '沒過就修那一場，不靠運氣'],
    cap: '橋上的燈都穩了，你在手機上記下考題。', note: '收尾投影片：perf 實播整部片並對照 deck.json 預算；弱顯示卡另考一次；沒過就修。' },
  lanterns: { title: '一個檔案，帶著走', points: ['字型、圖片、音樂都包進一個 HTML', '投影機、筆電、手機都能播', '會依機器自動調整畫質', '放上 GitHub Pages 就能分享'],
    cap: '天燈越飛越高，你收起手機。', note: '收尾投影片：單一離線 HTML；到處都能播；自動調整畫質；GitHub Pages 分享。' },
};

export const REFS = {};

for (const s of SCRIPT) {
  const sl = SLIDES[s.id]; if (!sl) continue;
  s.slide = sl; sl.refs = REFS[s.id] || null; s.phoneBeat = s.beats.length;
  s.beats.push({ dur: phoneDur(sl.points.length), hold: 0.8, phone: true, label: sl.title, read: readTime(sl.points.length) });
  s.headlines.push(''); s.captions.push(sl.cap); s.notes.push(sl.note); s.sources.push(null); s.illustration.push(false);
}
export const byId = (id) => SCRIPT.find((s) => s.id === id);
