import type { Locale } from "./types";

/**
 * Footer pages. These are plain-language drafts for the test version and have not been
 * checked by a lawyer. Keep them true to what the code actually does.
 */
export const INFO_SLUGS = ["safety", "rules", "terms", "privacy", "contact"] as const;
export type InfoSlug = (typeof INFO_SLUGS)[number];

export interface InfoSection {
  h?: string;
  p?: string;
  list?: string[];
}

export interface InfoPage {
  title: string;
  intro: string;
  sections: InfoSection[];
}

export const INFO: Record<Locale, { draft: string; pages: Record<InfoSlug, InfoPage> }> = {
  en: {
    draft: "Draft for testing. A lawyer hasn't checked it yet.",
    pages: {
      safety: {
        title: "Staying safe",
        intro: "We don't check identities or qualifications during testing, so please take the usual care.",
        sections: [
          { h: "Before you agree", list: ["Ask questions in the task thread or chat.", "Agree the price, the time and what's included.", "If the job needs a registered or licensed person, ask to see the registration."] },
          { h: "On the day", list: ["Tell someone where you'll be and who you're meeting.", "Have another adult with you if you can.", "Leave if something feels wrong."] },
          { h: "Money and personal details", list: ["The site doesn't take or hold payments.", "Don't pay a deposit to someone you haven't met.", "Never share bank logins, ID card numbers or one-time codes."] },
          { p: "In an emergency in Hong Kong, call 999." },
        ],
      },
      rules: {
        title: "What you can't post",
        intro: "The site is for everyday jobs. Some work has to go through your building management, your insurer or a registered contractor.",
        sections: [
          { h: "Please don't post", list: ["Structural work, or work on external walls, windows or common parts of a building.", "Repairs that your building management or an insurance claim should handle.", "Hiring a domestic helper.", "Anything illegal, dangerous or adult.", "Someone else's personal details."] },
          { h: "Registered or licensed people only", list: ["Fixed electrical work needs a registered electrical worker.", "Gas installation needs a registered gas installer working for a registered gas contractor.", "Some water pipe work needs a licensed plumber."] },
          { p: "If you're not sure, check with the Electrical and Mechanical Services Department or the Water Supplies Department before you post." },
        ],
      },
      terms: {
        title: "Terms of use",
        intro: "This is a test version. Using it means you accept the points below.",
        sections: [
          { h: "What the site does", p: "It lets people post tasks and receive offers. The agreement to do a job is between the person who posts it and the person who does it. The site doesn't employ helpers and isn't a party to that agreement." },
          { h: "Your responsibilities", list: ["Give true information and keep to what you agree.", "Hold any registration, licence or insurance your work needs.", "Sort out payment, damage and disputes directly with the other person.", "Follow Hong Kong law and the list of what you can't post."] },
          { h: "What we don't promise", p: "We don't check people, guarantee the work or promise the site will always be available. Test data may be changed or deleted at any time." },
          { h: "Removing content", p: "The site owner may remove posts or accounts that break these terms." },
        ],
      },
      privacy: {
        title: "Privacy",
        intro: "What the test version collects, and who can see it.",
        sections: [
          { h: "What we collect", list: ["Your mobile number, to log you in.", "Your display name.", "The tasks, offers, questions and messages you write.", "Your IP address and number, briefly, to limit repeated login attempts."] },
          { h: "Who can see it", p: "Anyone can see tasks, offers and questions, along with display names. Private chat is for the two people on an assigned task, and whoever runs the database can read it. Your mobile number isn't shown to other users." },
          { h: "Cookies and other services", list: ["One cookie keeps you logged in for up to 30 days.", "Maps load from OpenFreeMap, which receives your IP address.", "If translation is switched on and you ask for it, the task text goes to DeepL.", "The site and database run on third-party hosting."] },
          { h: "Your data", p: "You can ask the person running the test to see, correct or delete your information." },
        ],
      },
      contact: {
        title: "Contact",
        intro: "Tell us about a problem, a post that shouldn't be there, or your own data.",
        sections: [{ p: "During this test, message the person who sent you the link." }],
      },
    },
  },
  "zh-HK": {
    draft: "測試用草稿，未經律師審閱。",
    pages: {
      safety: {
        title: "安全須知",
        intro: "測試期間我哋唔會核實身分或者資歷，請保持警覺。",
        sections: [
          { h: "應承之前", list: ["喺任務留言或者傾偈度問清楚。", "講好價錢、時間同包啲乜。", "如果工作要註冊或者持牌人士做，請對方出示證明。"] },
          { h: "當日", list: ["話畀人知你去邊、見邊個。", "可以嘅話，搵多個大人喺度。", "覺得唔妥就離開。"] },
          { h: "金錢同個人資料", list: ["本網站唔收款，亦唔代管款項。", "未見過面唔好畀訂金。", "千祈唔好透露網上銀行登入資料、身分證號碼或者一次性密碼。"] },
          { p: "喺香港遇到緊急情況，請打 999。" },
        ],
      },
      rules: {
        title: "唔可以發佈嘅工作",
        intro: "本網站係做日常雜務。有啲工程要經管理處、保險公司或者註冊承辦商處理。",
        sections: [
          { h: "請唔好發佈", list: ["結構工程，或者外牆、窗戶、大廈公用部分嘅工程。", "應該由管理處或者保險索償處理嘅維修。", "聘請家庭傭工。", "任何違法、危險或者成人內容。", "其他人嘅個人資料。"] },
          { h: "只限註冊或持牌人士", list: ["固定電力裝置工程要由註冊電業工程人員做。", "氣體裝置工程要由受僱於註冊氣體工程承辦商嘅註冊氣體裝置技工做。", "部分水喉工程要由持牌水喉匠做。"] },
          { p: "如果唔肯定，發佈之前請向機電工程署或者水務署查詢。" },
        ],
      },
      terms: {
        title: "使用條款",
        intro: "呢個係測試版本。使用本網站即表示你接受以下條款。",
        sections: [
          { h: "本網站做啲乜", p: "讓用戶發佈任務同收取報價。工作協議係發佈者同做嘢嗰位之間嘅事。本網站唔會僱用幫手，亦唔係協議嘅一方。" },
          { h: "你嘅責任", list: ["提供真實資料，並遵守你應承嘅事。", "持有工作所需嘅註冊、牌照或保險。", "付款、損毀同爭議，請直接同對方處理。", "遵守香港法例，同埋唔好發佈清單上嘅工作。"] },
          { h: "我哋唔保證嘅事", p: "我哋唔會審查用戶，唔擔保工作質素，亦唔保證網站隨時可用。測試資料可能隨時更改或刪除。" },
          { h: "移除內容", p: "網站擁有人可以移除違反條款嘅帖子或者帳戶。" },
        ],
      },
      privacy: {
        title: "私隱",
        intro: "測試版本收集啲乜，同邊個睇到。",
        sections: [
          { h: "我哋收集啲乜", list: ["你嘅手提電話號碼，用嚟登入。", "你嘅顯示名稱。", "你寫嘅任務、報價、問題同訊息。", "你嘅 IP 地址同電話號碼，短暫保存，用嚟限制重複登入嘗試。"] },
          { h: "邊個睇到", p: "任何人都睇到任務、報價、問題同顯示名稱。私人傾偈供已指派任務嘅雙方使用，而管理資料庫嘅人可以讀取。其他用戶睇唔到你嘅電話號碼。" },
          { h: "Cookie 同其他服務", list: ["一個 cookie 令你保持登入，最長 30 日。", "地圖由 OpenFreeMap 載入，佢會收到你嘅 IP 地址。", "如果啟用咗翻譯而你要求翻譯，任務文字會傳送去 DeepL。", "網站同資料庫由第三方寄存。"] },
          { h: "你嘅資料", p: "你可以要求負責測試嘅人，畀你查閱、更正或者刪除你嘅資料。" },
        ],
      },
      contact: {
        title: "聯絡",
        intro: "想報告問題、唔應該出現嘅帖子，或者查詢你嘅資料，請聯絡我哋。",
        sections: [{ p: "測試期間，請聯絡傳連結畀你嗰位。" }],
      },
    },
  },
};
