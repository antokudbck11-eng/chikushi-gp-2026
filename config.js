window.GP_CONFIG = {
  tournament: {
    name: "筑紫グランプリ2026 速報",
    subtitle: "第4回 筑紫グランプリ2026 U-12 リアルタイム速報",
    dateText: "2027年1月16日（土）",
    venue: "太宰府市総合体育館（とびうめアリーナ）",
    address: "福岡県太宰府市大字向佐野21番地2（TEL 092-408-1354）",
    organizer: "筑紫リーグ（あいあいモンキーズ・安徳DBCK・福津フェニックス・リトルWink）",
    contact: "安徳 DBCK 合六（TEL 090-5473-5530）",
    feeNote: "参加料：1チーム 7,000円（受付時）／ 12人制・登録15名以内・全試合5分1セット",
    lunchNote: "お弁当の斡旋はありません。最寄：ほっともっと大野城旭が丘店（092-589-2188）",
    logoSrc: "img/logo.jpg",
    seatingSrc: "img/seating.png"
  },
  supabase: {
    url: "https://qrluohzkojdqaxrjjdhw.supabase.co",
    anonKey: "sb_publishable_9VhbgSzEQSH1Slr7OT7dUQ_MW4SOFih"
  },
  adminPin: "2027",
  courts: ["A", "B"],
  categories: ["U-12"],
  rules: {
    pointsWin: 2,
    pointsDraw: 1,
    pointsLoss: 0,
    note: "Excel注記採用：順位は ①勝ち点 → ②自チーム内野人数 → ③直接対決 → ④相手チーム内野人数"
  },
  theme: {
    primary: "#0B4A2E",
    accent: "#E5A910"
  },
  sponsors: [
    { tier: "特別協賛（仮）", name: "筑紫スポーツ企画", note: "大会運営サポート" },
    { tier: "協賛（仮）", name: "とびうめベーカリー", note: "応援グッズ協力" },
    { tier: "協力（仮）", name: "向佐野メディカルサポート", note: "救護・コンディショニング" }
  ],
  teams: [
    { no: 1, name: "RISING SUN", pref: "福岡県", group: "A", note: "前回大会優勝" },
    { no: 2, name: "大村BLAZE", pref: "長崎県", group: "A", note: "夏長崎県大会優勝" },
    { no: 3, name: "富任ドッジボールクラブ", pref: "山口県", group: "A", note: "夏山口県大会準優勝" },
    { no: 4, name: "周船寺エンジェルス", pref: "福岡県", group: "A", note: "夏福岡県大会ベスト8" },
    { no: 5, name: "あいあいモンキーズ", pref: "福岡県", group: "A", note: "筑紫リーグ" },
    { no: 6, name: "高蔵パワードリーム", pref: "福岡県", group: "B", note: "夏福岡県・全国大会優勝" },
    { no: 7, name: "勝山ドッジファイターズ", pref: "山口県", group: "B", note: "夏山口県大会優勝" },
    { no: 8, name: "三股ファイターズ", pref: "宮崎県", group: "B", note: "夏宮崎県大会準優勝" },
    { no: 9, name: "高取ファイターズ", pref: "福岡県", group: "B", note: "夏福岡県大会ベスト16" },
    { no: 10, name: "リトルWink", pref: "福岡県", group: "B", note: "筑紫リーグ" },
    { no: 11, name: "オオハタブレイカーズ", pref: "大分県", group: "C", note: "夏大分県大会優勝・全国3位" },
    { no: 12, name: "シュネル鍋島", pref: "佐賀県", group: "C", note: "夏佐賀県大会優勝" },
    { no: 13, name: "ゴールデンファイターズ亀山南", pref: "広島県", group: "C", note: "夏広島県大会ベスト8" },
    { no: 14, name: "香住丘", pref: "福岡県", group: "C", note: "筑紫リーグ新人戦優勝" },
    { no: 15, name: "福津フェニックス", pref: "福岡県", group: "C", note: "筑紫リーグ" },
    { no: 16, name: "飯倉シャイニングキッズ", pref: "福岡県", group: "D", note: "夏福岡県大会準優勝" },
    { no: 17, name: "ADVANCE☆西大村", pref: "長崎県", group: "D", note: "夏長崎県大会準優勝" },
    { no: 18, name: "八雲スターウォーカーズ", pref: "島根県", group: "D", note: "夏島根県大会ベスト4" },
    { no: 19, name: "添田フレンズ", pref: "福岡県", group: "D", note: "筑紫リーグ推薦" },
    { no: 20, name: "安徳フェニックス", pref: "福岡県", group: "D", note: "夏福岡県大会ベスト16" }
  ],
  seatingSummary: {
    top: ["RISING SUN", "オオハタブレイカーズ"],
    left: ["周船寺エンジェルス", "香住丘", "あいあいモンキーズ", "福津フェニックス", "リトルWink", "安徳フェニックス", "飯倉シャイニングキッズ", "高取ファイターズ"],
    right: ["大村BLAZE", "シュネル鍋島", "ゴールデンファイターズ亀山南", "富任ドッジボールクラブ", "ADVANCE☆西大村", "八雲スターウォーカーズ", "勝山ドッジファイターズ", "三股ファイターズ"],
    bottom: ["添田フレンズ", "高蔵パワードリーム"]
  }
};