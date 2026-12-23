/**
 * More invented sample tasks. Every task, person and message is made up.
 * `tr` is the title and description in the other language. It's pre-written sample
 * data that stands in for automatic translation.
 */
export interface TaskSeed {
  id: string;
  slug?: string;
  title: string;
  description: string;
  lang: "zh-HK" | "en";
  /** [title, description] in the other language */
  tr?: [string, string];
  categoryId: string;
  districtId: string;
  area: string;
  dx?: number;
  dy?: number;
  remote?: boolean;
  timing: { type: "on" | "before" | "flexible"; inDays?: number };
  timeOfDay?: "morning" | "afternoon" | "evening" | "anytime";
  budget: number;
  status?: "open" | "assigned" | "completed";
  postedMinutesAgo: number;
  posterId: string;
  access?: { floor?: number; lift?: boolean; loadingBay?: boolean };
  offers: number;
}

/** Translations for sample tasks that don't carry their own `tr`. Every sample task reads in both languages. */
export const EXTRA_TRANSLATIONS: Record<string, [string, string]> = {
  t04: ["Assemble an IKEA PAX wardrobe (200cm)", "I've bought the full PAX set, including the doors and inside drawers, and need someone to come and assemble it. I'm on the third floor with no lift, and I'll carry it upstairs myself."],
  t07: ["平日朝早幫手放狗，小型貴婦狗", "一隻 5 公斤嘅友善玩具貴婦狗，平日朝早大約 8 點需要散步 30 分鐘。喺香港仔海濱附近。有需要可以將鎖匙留喺大廈管理處。"],
  t08: ["西貢影全家福", "一家五口，包括兩個小朋友，想喺海邊影一個鐘戶外全家福。希望一星期內收到大約 30 張修好嘅相。"],
  t10: ["為小型咖啡店設計標誌同餐牌", "新一年開一間小型咖啡店，需要一個簡單標誌同一張 A4 中英對照餐牌。可以全程網上做。報價時請附上以往作品。"],
  t12: ["每星期家居清潔，每次兩小時", "600 呎單位定期每週清潔，包括地板、浴室、廚房同抹塵。希望每星期都係同一位。任務已經指派。"],
  t13: ["Buy pharmacy and supermarket items and deliver them", "A family member has trouble getting around, so I need someone to buy some daily items at a nearby pharmacy and supermarket and bring them to the door. I'll send the list after assigning. Completed."],
  t19: ["搬洗衣機上三層樓梯", "前揭式洗衣機，約 65 公斤，已經喺地下。大廈冇電梯。需要兩個夠力嘅人，上樓梯要小心。"],
  t22: ["Cleaning every two weeks, three hours each time", "A three bedroom flat with children and one cat. Mainly floors, kitchen, toilet and changing bed sheets. I'd like a long term arrangement with the same helper."],
  t25: ["開放式單位退租清潔", "約 250 呎開放式單位，連細廚房同浴室。雪櫃同焗爐內部要清潔。鎖匙喺大廈管理處。"],
  t27: ["小型舖頭風喉式冷氣機保養", "400 呎舖頭假天花上面有一部風喉式冷氣機，需要清洗隔塵網同做一般檢查。要喺朝早 11 點開舖前完成。"],
  t28: ["Remove an old split aircon and take it away", "One old split type aircon, with the outdoor unit on the aircon platform. Just remove it and take it away, no new unit to install. Please say whether you handle disposal."],
  t30: ["Bathroom mirror cabinet is loose and needs refixing", "One side of the bathroom mirror cabinet has come loose and the wall may be a bit damaged. It needs fixing back firmly. If new screws or wall plugs are needed, I can buy them beforehand."],
  t33: ["更換壞咗嘅門鎖同手柄", "大門手柄斷咗，個鎖亦都好實。更換嘅零件我會買，請你睇過之後話我知要買邊款。"],
  t35: ["Assemble a desk and two bookshelves", "Two tall bookshelves and one 140cm desk, all flat packed. It needs an electric screwdriver and a rubber mallet, and I don't have many tools."],
  t38: ["喺金鐘向地產代理攞鎖匙，送去西營盤", "短程跑腿。去地產代理公司攞鎖匙，交畀喺西營盤單位嘅朋友。喺公司要出示身分證明。"],
  t44: ["雅思口試練習，網上四堂", "目標兩個月內考到 7 分。模擬面試，並就流暢度同詞彙給予意見。每堂 40 分鐘，用視像進行。"],
  t47: ["Take a Shiba Inu hiking in a country park at the weekend", "A one year old Shiba with lots of energy. Looking for a dog lover to take him hiking for two hours in Sai Kung Country Park on Saturday morning. You pick the route."],
  t50: ["為餐廳 Instagram 拍一條 60 秒短片", "拍攝廚房、三道招牌菜同用餐區。希望係直度片，剪接埋配樂。餐廳中午開門，所以朝早拍攝。"],
  t55: ["由舊手提電腦硬碟救回相片", "手提電腦已經開唔到機，硬碟可能冇事。想將屋企人嘅相片抄去外置硬碟。請講下你嘅做法，同埋如果硬碟壞咗會點處理。"],
  t59: ["將兩小時錄音打成會議紀錄", "兩個廣東話錄音檔，每個大約一個鐘。需要一份清楚嘅英文撮要，列明跟進事項。內容保密，完成後要刪除檔案。"],
  t61: ["Prune and tidy a rooftop garden", "A rooftop garden of about 200 sq ft with plenty of weeds and dead branches, and two small trees that need pruning. Bring your own shears and rubbish bags, and take the waste with you."],
  t65: ["社區講座擺櫈同收櫈", "社區會堂 80 張櫈同一個細舞台。活動前兩個鐘佈置，完結後收拾。兩個人，合共大約四個鐘。"],
  t67: ["Private yoga class for two, at home", "Two beginners who'd like a one hour yoga class at home, focused on stretching and relaxing. We have yoga mats."],
  t69: ["幫朋友由迷你倉搬箱", "十個箱同兩個袋，由迷你倉搬上泊喺外面嘅 van，大約一個鐘。已經搵朋友幫手完成，多謝。"],
  t01: [
    "由深水埗搬兩房單位去觀塘",
    "大約 40 個紙箱，加上梳化、雙人床、衣櫃同雪櫃。需要一架 van 同兩個人。舊單位有電梯但冇上落貨位，需要喺街邊短暫等候。觀塘新單位有電梯同上落貨位。",
  ],
  t02: [
    "Deep clean of a 2 bedroom flat before move out",
    "The flat is about 450 sq ft with two bedrooms and one bathroom. It needs the kitchen grease, bathroom limescale and the inside of all windows cleaned. The landlord will inspect, so please be thorough. Please bring your own cleaning supplies.",
  ],
  t03: [
    "清洗 3 部分體式冷氣機",
    "兩間睡房同客廳各一部，全部都係掛牆分體機。其中一部運作時有少少漏水，請同時檢查去水喉。",
  ],
  t05: [
    "尖沙咀取件，送到東涌",
    "一個大約 8 公斤嘅紙箱，要喺尖沙咀一間舖頭取件，送到東涌我屋企。晚上 9 點前要送到。確定指派後我會提供舖頭資料。",
  ],
  t06: [
    "Weekly English tutoring for a Primary 4 student",
    "My child is in Primary 4 and is weaker in English reading and writing. I'd like one lesson a week of about an hour, at home or in a library. Teaching experience is preferred.",
  ],
  t09: [
    "維修漏水廚房水龍頭同鬆脫櫃門",
    "混合水龍頭關咗都不停滴水，一個廚櫃嘅鉸鏈亦都鬆咗。請帶備基本工具，需要買嘅零件我會負責。",
  ],
  t11: [
    "Move a 3 seater sofa downstairs",
    "An old sofa needs to be carried downstairs and taken about 500 metres to the refuse collection point. The building has a lift and a loading bay. Two people needed.",
  ],
  t14: [
    "客廳安裝吊扇",
    "吊扇同安裝配件已經買咗。需要拆走現有燈具同檢查電線。如果你持有註冊電業工程人員資格，請喺報價入面講明。",
  ],
  t15: [
    "Remove a window aircon and move it to another floor",
    "One window type aircon needs to be taken out and moved to another floor of the same building. It's heavy, so two people are needed.",
  ],
  t16: [
    "為外籍人士提供網上廣東話會話課",
    "初級至中級，重點係日常會話同聲調。每星期兩堂，每堂 45 分鐘，用視像進行。請介紹一下你嘅教學方法。",
  ],
};

export const NEW_TASK_SEEDS: TaskSeed[] = [
  // ----- moving -----
  {
    id: "t17", title: "Small van for a single bed and a desk, Kennedy Town to Shek Tong Tsui",
    description: "A single bed frame, mattress, desk and four boxes. Short trip of about 2 km. Both buildings have lifts.",
    lang: "en", tr: ["用細 van 搬單人床同書枱，由堅尼地城去石塘咀", "單人床架、床褥、書枱同四個紙箱，路程大約 2 公里。兩幢大廈都有電梯。"],
    categoryId: "moving", districtId: "central-western", area: "Kennedy Town", timing: { type: "on", inDays: 4 }, timeOfDay: "morning",
    budget: 350, postedMinutesAgo: 45, posterId: "c05", access: { floor: 10, lift: true, loadingBay: false }, offers: 3,
  },
  {
    id: "t18", title: "寫字樓搬遷：十張辦公桌同文件櫃",
    description: "細公司搬寫字樓，同一幢商廈搬去另一層。十張辦公桌、四個文件櫃同一批紙箱，需要三個人，星期六進行。",
    lang: "zh-HK", tr: ["Office move, ten desks and filing cabinets", "A small company is moving to another floor in the same commercial building. Ten desks, four filing cabinets and a pile of boxes. Three people needed, on a Saturday."],
    categoryId: "moving", districtId: "kwun-tong", area: "觀塘工業區", timing: { type: "on", inDays: 6 }, timeOfDay: "morning",
    budget: 2800, postedMinutesAgo: 320, posterId: "c06", access: { floor: 14, lift: true, loadingBay: true }, offers: 4,
  },
  {
    id: "t19", title: "Carry a washing machine up three flights of stairs",
    description: "Front loader, about 65 kg, already at ground floor. No lift in the building. Need two strong people and some care on the stairs.",
    lang: "en", categoryId: "moving", districtId: "tuen-mun", area: "Tuen Mun, near Kin Sang", timing: { type: "before", inDays: 3 }, timeOfDay: "anytime",
    budget: 280, postedMinutesAgo: 180, posterId: "c07", access: { floor: 4, lift: false }, offers: 2,
  },
  {
    id: "t20", title: "由中大宿舍搬兩個大行李箱去赤鱲角機場",
    description: "學期完結要回國，兩個 28 吋行李箱加一個背囊。早上 7 點喺宿舍門口接，送去機場 T1 離境大堂。",
    lang: "zh-HK", tr: ["Two big suitcases from the CUHK hostel to the airport", "End of term and I'm heading home. Two 28 inch suitcases and a backpack. Pick up at the hostel entrance at 7 am and drop at Terminal 1 departures."],
    categoryId: "moving", districtId: "sha-tin", area: "馬料水", timing: { type: "on", inDays: 8 }, timeOfDay: "morning",
    budget: 450, postedMinutesAgo: 700, posterId: "c08", offers: 5,
  },
  // ----- cleaning -----
  {
    id: "t21", title: "Post-renovation clean of a 700 sq ft flat",
    description: "Renovation finished last week. Lots of fine dust on shelves, window frames and floors, plus paint spots on tiles. Equipment and supplies provided by you.",
    lang: "en", tr: ["700 呎單位裝修後清潔", "上星期剛完成裝修。層架、窗框同地板有好多細塵，磚面亦有油漆點。清潔工具同用品請自備。"],
    categoryId: "cleaning", districtId: "yuen-long", area: "Yuen Long, near Long Ping", timing: { type: "before", inDays: 5 }, timeOfDay: "morning",
    budget: 1600, postedMinutesAgo: 260, posterId: "c05", access: { floor: 20, lift: true }, offers: 4,
  },
  {
    id: "t22", title: "每兩星期清潔一次，每次三小時",
    description: "三房單位，有小朋友同一隻貓。主要係抹地、廚房、廁所同換床單。希望長期合作，同一位幫手。",
    lang: "zh-HK", categoryId: "cleaning", districtId: "tsuen-wan", area: "荃灣愉景新城附近", timing: { type: "flexible" }, timeOfDay: "afternoon",
    budget: 360, postedMinutesAgo: 1100, posterId: "c06", access: { floor: 16, lift: true }, offers: 6,
  },
  {
    id: "t23", title: "Clean windows and balcony glass on the 25th floor",
    description: "Four windows and a glass balcony balustrade. Outside faces need to be done safely from inside, using a window pole or magnetic cleaner. No hanging out of windows please.",
    lang: "en", tr: ["清潔 25 樓窗戶同露台玻璃", "四個窗口同一道玻璃露台欄河。外面嗰面要喺屋內安全咁清潔，用長桿或者磁力擦窗器。請勿探出窗外。"],
    categoryId: "cleaning", districtId: "eastern", area: "Quarry Bay", timing: { type: "before", inDays: 9 }, timeOfDay: "anytime",
    budget: 500, postedMinutesAgo: 95, posterId: "c07", access: { floor: 25, lift: true }, offers: 2,
  },
  {
    id: "t24", title: "洗三人位布梳化同一張地毯",
    description: "布藝梳化有啲咖啡漬，地毯大約 1.6 x 2.3 米。希望用乾泡或者蒸氣清洗，晒乾要快。",
    lang: "zh-HK", tr: ["Clean a 3 seater fabric sofa and a rug", "The fabric sofa has some coffee stains and the rug is about 1.6 by 2.3 metres. Dry foam or steam cleaning preferred, and it needs to dry quickly."],
    categoryId: "cleaning", districtId: "kwai-tsing", area: "葵涌", timing: { type: "on", inDays: 2 }, timeOfDay: "afternoon",
    budget: 600, postedMinutesAgo: 540, posterId: "c08", access: { floor: 8, lift: true }, offers: 3,
  },
  {
    id: "t25", title: "Move out clean for a studio flat",
    description: "About 250 sq ft studio with a small kitchen and bathroom. Fridge and oven need cleaning inside. Keys with building management.",
    lang: "en", categoryId: "cleaning", districtId: "central-western", area: "Sheung Wan", timing: { type: "on", inDays: 12 }, timeOfDay: "morning",
    budget: 650, postedMinutesAgo: 1300, posterId: "c09", access: { floor: 6, lift: false }, offers: 2,
  },
  // ----- aircon -----
  {
    id: "t26", title: "冷氣機漏水，需要檢查",
    description: "客廳掛牆冷氣機開咗之後，出風口下面有水滴落地板。好似係去水喉塞咗，想有人上門睇睇同處理。",
    lang: "zh-HK", tr: ["Aircon is leaking, needs a check", "The wall mounted unit in the living room drips water onto the floor when it runs. It looks like the drain pipe is blocked and I'd like someone to come and sort it out."],
    categoryId: "aircon", districtId: "north", area: "上水", timing: { type: "before", inDays: 3 }, timeOfDay: "anytime",
    budget: 300, postedMinutesAgo: 30, posterId: "c10", access: { floor: 9, lift: true }, offers: 1,
  },
  {
    id: "t27", title: "Service a ducted aircon unit in a small shop",
    description: "One ducted unit above the false ceiling in a 400 sq ft shop. Needs filters cleaned and a general check. Work must be done before opening at 11 am.",
    lang: "en", categoryId: "aircon", districtId: "yau-tsim-mong", area: "Tsim Sha Tsui", timing: { type: "before", inDays: 10 }, timeOfDay: "morning",
    budget: 1200, postedMinutesAgo: 410, posterId: "c06", offers: 3,
  },
  {
    id: "t28", title: "拆走舊分體機並運走",
    description: "一部舊分體機，室外機放喺冷氣機平台。只需要拆走同運走，唔使安裝新機。請講明有冇處理廢物。",
    lang: "zh-HK", categoryId: "aircon", districtId: "wong-tai-sin", area: "新蒲崗", timing: { type: "flexible" }, timeOfDay: "anytime",
    budget: 450, postedMinutesAgo: 880, posterId: "c07", access: { floor: 12, lift: true }, offers: 2,
  },
  // ----- handyman -----
  {
    id: "t29", title: "Mount a 55 inch TV on a concrete wall",
    description: "I already have the bracket. Needs drilling into concrete, mounting and tidying the cables. Wall is in the living room and the socket is nearby.",
    lang: "en", tr: ["喺混凝土牆上安裝 55 吋電視", "我已經有電視掛架。需要喺混凝土牆鑽孔、安裝，同埋整理電線。牆喺客廳，插座就喺附近。"],
    categoryId: "handyman", districtId: "yau-tsim-mong", area: "Mong Kok", timing: { type: "before", inDays: 6 }, timeOfDay: "anytime",
    budget: 450, postedMinutesAgo: 50, posterId: "c08", access: { floor: 17, lift: true }, offers: 4,
  },
  {
    id: "t30", title: "浴室鏡櫃鬆咗，需要重新釘穩",
    description: "浴室鏡櫃一邊鬆咗，墻身可能有啲爛。需要重新釘穩，如果要換螺絲或者膨脹塞，我可以預先買好。",
    lang: "zh-HK", categoryId: "handyman", districtId: "tuen-mun", area: "屯門市中心", timing: { type: "flexible" }, timeOfDay: "anytime",
    budget: 250, postedMinutesAgo: 2000, posterId: "c09", access: { floor: 6, lift: false }, offers: 2,
  },
  {
    id: "t31", title: "Patch and repaint a damp patch on a bedroom wall",
    description: "A palm sized area near the window has bubbled and peeled. Needs scraping, a damp seal coat and repainting to match. Paint colour is known.",
    lang: "en", tr: ["修補並重新髹油睡房墻身潮濕位", "窗邊有一塊手掌大嘅位置起泡同剝落。需要刮走、批防潮底漆，再髹返同色。油漆顏色我已經知道。"],
    categoryId: "handyman", districtId: "tai-po", area: "Tai Po Market", timing: { type: "before", inDays: 14 }, timeOfDay: "anytime",
    budget: 800, postedMinutesAgo: 1700, posterId: "c10", access: { floor: 5, lift: false }, offers: 3,
  },
  {
    id: "t32", title: "裝窗簾軌同掛窗簾，共三個窗",
    description: "窗簾同軌都已經買咗，三個窗位，其中一個係彎窗。需要鑽孔上牆，同埋量度對齊。",
    lang: "zh-HK", tr: ["Install curtain rails and hang curtains on three windows", "The curtains and rails are bought. Three windows, one of them a bay window. Needs drilling into the wall and careful measuring."],
    categoryId: "handyman", districtId: "islands", area: "愉景灣", timing: { type: "before", inDays: 11 }, timeOfDay: "afternoon",
    budget: 500, postedMinutesAgo: 620, posterId: "c05", access: { floor: 2, lift: false }, offers: 2,
  },
  {
    id: "t33", title: "Replace a broken door lock and handle",
    description: "The main door handle has snapped and the lock is stiff. I'll buy the replacement, please tell me which type to get after you've seen it.",
    lang: "en", categoryId: "handyman", districtId: "southern", area: "Wong Chuk Hang", timing: { type: "on", inDays: 1 }, timeOfDay: "evening",
    budget: 350, postedMinutesAgo: 15, posterId: "c06", access: { floor: 3, lift: false }, offers: 1,
  },
  // ----- assembly -----
  {
    id: "t34", title: "Build a bunk bed, IKEA KURA style",
    description: "Box is already in the flat. Two children's mattresses go on afterwards. Instructions are in the box but I'd rather have someone who has built one before.",
    lang: "en", tr: ["組裝 IKEA KURA 款上下格床", "盒已經喺屋企。之後會放兩張小朋友床褥。盒入面有說明書，但我希望搵有組裝經驗嘅人。"],
    categoryId: "assembly", districtId: "kowloon-city", area: "Kowloon Tong", timing: { type: "before", inDays: 7 }, timeOfDay: "anytime",
    budget: 380, postedMinutesAgo: 240, posterId: "c07", access: { floor: 4, lift: true }, offers: 3,
  },
  {
    id: "t35", title: "組裝書枱同兩個書架",
    description: "兩個高書架同一張 140cm 書枱，全部都係平板包裝。需要電動螺絲批同橡皮鎚，我冇咁多工具。",
    lang: "zh-HK", categoryId: "assembly", districtId: "kwai-tsing", area: "青衣", timing: { type: "flexible" }, timeOfDay: "afternoon",
    budget: 420, postedMinutesAgo: 1450, posterId: "c08", access: { floor: 19, lift: true }, offers: 2,
  },
  {
    id: "t36", title: "Assemble a treadmill and move it to the balcony",
    description: "Folding treadmill delivered in a heavy box. Needs assembling and carrying about 10 metres to the enclosed balcony. Two people recommended.",
    lang: "en", tr: ["組裝跑步機並搬去露台", "摺疊式跑步機用一個好重嘅箱送到。需要組裝，再搬大約 10 米去有蓋露台。建議兩個人。"],
    categoryId: "assembly", districtId: "north", area: "Fanling", timing: { type: "before", inDays: 9 }, timeOfDay: "anytime",
    budget: 600, postedMinutesAgo: 800, posterId: "c09", access: { floor: 11, lift: true }, offers: 1,
  },
  // ----- delivery -----
  {
    id: "t37", title: "由旺角買蛋糕送去中環生日會",
    description: "喺旺角一間餅店取預訂好嘅蛋糕 (6 吋)，要平穩地送去中環一間餐廳，下午 5 點前到。蛋糕已經付款。",
    lang: "zh-HK", tr: ["Pick up a birthday cake in Mong Kok and deliver to Central", "A pre-ordered 6 inch cake to collect from a bakery in Mong Kok and carry carefully to a restaurant in Central, arriving before 5 pm. The cake is already paid for."],
    categoryId: "delivery", districtId: "yau-tsim-mong", area: "旺角", timing: { type: "on", inDays: 3 }, timeOfDay: "afternoon",
    budget: 180, postedMinutesAgo: 25, posterId: "c10", offers: 4,
  },
  {
    id: "t38", title: "Collect keys from an agent in Admiralty and bring to Sai Ying Pun",
    description: "A short errand. Keys to be picked up from a property agent's office and handed to my friend at a flat in Sai Ying Pun. Need ID shown at the office.",
    lang: "en", categoryId: "delivery", districtId: "central-western", area: "Admiralty", timing: { type: "on", inDays: 1 }, timeOfDay: "morning",
    budget: 120, postedMinutesAgo: 60, posterId: "c05", offers: 2,
  },
  {
    id: "t39", title: "代排隊買限量版波鞋，大約兩小時",
    description: "新鞋發售當日早上要喺波鞋舖門口排隊。我會畀你預算同尺碼，買到之後交畀我。請你自己決定幾時到。",
    lang: "zh-HK", tr: ["Queue for a limited edition sneaker release, about two hours", "On release day you'd stand in line outside the shop in the morning. I'll give you the budget and size, and you hand the pair over once bought. Please decide when to arrive."],
    categoryId: "delivery", districtId: "yau-tsim-mong", area: "旺角波鞋街", timing: { type: "on", inDays: 7 }, timeOfDay: "morning",
    budget: 300, postedMinutesAgo: 380, posterId: "c06", offers: 6,
  },
  {
    id: "t40", title: "Weekly grocery shop and delivery for an elderly neighbour",
    description: "Every Saturday, pick up a short list from the supermarket and bring it to a 3rd floor flat. About 45 minutes in total. A regular arrangement is ideal.",
    lang: "en", tr: ["為年長鄰居每星期代買餸並送上門", "逐個星期六，喺超市買一張簡短清單嘅貨品，送上三樓單位。全程大約 45 分鐘。最好係長期安排。"],
    categoryId: "delivery", districtId: "wong-tai-sin", area: "Diamond Hill", timing: { type: "flexible" }, timeOfDay: "morning",
    budget: 150, postedMinutesAgo: 2400, posterId: "c07", access: { floor: 3, lift: false }, offers: 3,
  },
  // ----- tutoring -----
  {
    id: "t41", title: "DSE 數學補習 (M1)，每星期兩堂",
    description: "中六學生，準備 DSE，想補強微積分同統計。每堂 90 分鐘，可以上門或者喺屋企附近嘅自修室。",
    lang: "zh-HK", tr: ["DSE Maths tutoring (M1), two lessons a week", "A Secondary 6 student preparing for the DSE who wants to strengthen calculus and statistics. 90 minutes per lesson, at home or at a study room nearby."],
    categoryId: "tutoring", districtId: "eastern", area: "筲箕灣", timing: { type: "flexible" }, timeOfDay: "evening",
    budget: 450, postedMinutesAgo: 1900, posterId: "c08", offers: 5,
  },
  {
    id: "t42", title: "Piano lessons for a 7 year old, at home",
    description: "Complete beginner, we have an upright piano. One 45 minute lesson a week, after school. Patient teacher with experience with young children, please.",
    lang: "en", tr: ["上門教 7 歲小朋友鋼琴", "完全初學者，我哋有一部直立式鋼琴。每星期一堂，每堂 45 分鐘，放學後進行。請搵有教小朋友經驗同有耐性嘅老師。"],
    categoryId: "tutoring", districtId: "southern", area: "Aberdeen", timing: { type: "flexible" }, timeOfDay: "afternoon",
    budget: 400, postedMinutesAgo: 3000, posterId: "c09", offers: 4,
  },
  {
    id: "t43", title: "普通話會話班，成人初學者",
    description: "喺金融業返工，需要同內地客戶傾偈。想先學日常會話同商務用語，每星期一堂，用視像。",
    lang: "zh-HK", tr: ["Putonghua conversation lessons for an adult beginner", "I work in finance and need to speak with clients in the Mainland. I want to start with everyday and business phrases, one video lesson a week."],
    categoryId: "tutoring", districtId: "central-western", area: "遙距", remote: true, timing: { type: "flexible" }, timeOfDay: "evening",
    budget: 300, postedMinutesAgo: 1250, posterId: "c10", offers: 3,
  },
  {
    id: "t44", title: "IELTS speaking practice, four sessions online",
    description: "Aiming for band 7 in two months. Mock interviews with feedback on fluency and vocabulary. 40 minutes each, over video call.",
    lang: "en", categoryId: "tutoring", districtId: "kowloon-city", area: "Remote", remote: true, timing: { type: "before", inDays: 21 }, timeOfDay: "evening",
    budget: 250, postedMinutesAgo: 520, posterId: "c05", offers: 4,
  },
  // ----- pets -----
  {
    id: "t45", title: "出差兩日，上門餵貓同清貓砂",
    description: "兩隻家貓，每日上門一次，餵乾糧同濕糧、換水同清貓砂。我會留鎖匙喺大廈管理處。",
    lang: "zh-HK", tr: ["Two days away, visit to feed my cats and clean the litter", "Two house cats, one visit a day to feed dry and wet food, change the water and clean the litter. I'll leave a key with building management."],
    categoryId: "pets", districtId: "tsuen-wan", area: "荃灣", timing: { type: "on", inDays: 10 }, timeOfDay: "evening",
    budget: 200, postedMinutesAgo: 340, posterId: "c06", access: { floor: 9, lift: true }, offers: 3,
  },
  {
    id: "t46", title: "Take my dog to a vet appointment in Tai Wai",
    description: "A calm 12 kg dog needs a check up at a vet in Tai Wai and I can't leave work. You'd pick up at home, take them in a pet taxi or on foot, wait, and bring back.",
    lang: "en", tr: ["帶我隻狗去大圍獸醫覆診", "一隻性格溫馴、重 12 公斤嘅狗要去大圍獸醫檢查，我走唔開。你要喺屋企接狗，乘寵物的士或者步行，等候，之後送返屋企。"],
    categoryId: "pets", districtId: "sha-tin", area: "Tai Wai", timing: { type: "on", inDays: 5 }, timeOfDay: "afternoon",
    budget: 250, postedMinutesAgo: 140, posterId: "c07", offers: 2,
  },
  {
    id: "t47", title: "週末帶柴犬去郊野公園行山",
    description: "一歲柴犬，精力好旺盛。想有愛狗人士週六早上帶佢去西貢郊野公園行兩小時，路線你揀。",
    lang: "zh-HK", categoryId: "pets", districtId: "sai-kung", area: "西貢", timing: { type: "flexible" }, timeOfDay: "morning",
    budget: 350, postedMinutesAgo: 970, posterId: "c08", offers: 2,
  },
  // ----- photo -----
  {
    id: "t48", title: "Product photos for twelve handmade candles",
    description: "Clean white background shots and a few styled lifestyle shots for my online shop. Candles are ready, 12 products, about 3 images each. Delivery in two weeks.",
    lang: "en", tr: ["為十二款手工蠟燭拍產品相", "為網店拍白底相同幾張場景相。蠟燭已經準備好，共 12 款，每款大約 3 張。兩星期內交付。"],
    categoryId: "photo", districtId: "kwun-tong", area: "Kwun Tong", timing: { type: "before", inDays: 14 }, timeOfDay: "anytime",
    budget: 900, postedMinutesAgo: 760, posterId: "c09", access: { floor: 8, lift: true }, offers: 5,
  },
  {
    id: "t49", title: "婚宴晚宴攝影，三小時",
    description: "一個 12 圍嘅小型婚宴，需要有人影現場同賓客相，同埋新人入場、切餅同敬酒。希望一星期內交 150 張精修相。",
    lang: "zh-HK", tr: ["Wedding banquet photography, three hours", "A small 12 table wedding banquet. Need coverage of guests, the couple's entrance, the cake cutting and the toasts. About 150 edited photos within a week."],
    categoryId: "photo", districtId: "wan-chai", area: "灣仔", timing: { type: "on", inDays: 20 }, timeOfDay: "evening",
    budget: 3500, postedMinutesAgo: 2700, posterId: "c10", offers: 4,
  },
  {
    id: "t50", title: "Short 60 second video for a restaurant's Instagram",
    description: "Filming the kitchen, three signature dishes and the dining room. We'd like it vertical and edited with music. Restaurant opens at noon so shooting is in the morning.",
    lang: "en", categoryId: "photo", districtId: "yau-tsim-mong", area: "Jordan", timing: { type: "before", inDays: 12 }, timeOfDay: "morning",
    budget: 2200, postedMinutesAgo: 1600, posterId: "c05", offers: 3,
  },
  // ----- design -----
  {
    id: "t51", title: "設計一張活動海報 (A3)",
    description: "社區市集嘅宣傳海報，中英文都要有。我有文字同相，風格想要輕鬆活潑。需要可以印刷嘅 PDF。",
    lang: "zh-HK", tr: ["Design an A3 event poster", "A poster for a community market, in both Chinese and English. I have the text and photos and want a relaxed, lively style. A print ready PDF is needed."],
    categoryId: "design", districtId: "sham-shui-po", area: "遙距", remote: true, timing: { type: "before", inDays: 9 }, timeOfDay: "anytime",
    budget: 600, postedMinutesAgo: 430, posterId: "c06", offers: 8,
  },
  {
    id: "t52", title: "Build a simple four page website for a tutoring business",
    description: "Home, about, services and contact pages with a booking form. Bilingual content is supplied. Please include the tools you'd use and who will own the domain afterwards.",
    lang: "en", tr: ["為補習社建立四頁簡單網站", "首頁、關於我們、服務同聯絡頁，附預約表格。中英文內容由我提供。請說明你會用邊啲工具，以及完成後網域由邊個擁有。"],
    categoryId: "design", districtId: "kowloon-city", area: "Remote", remote: true, timing: { type: "before", inDays: 30 }, timeOfDay: "anytime",
    budget: 5000, postedMinutesAgo: 2200, posterId: "c07", offers: 6,
  },
  // ----- tech -----
  {
    id: "t53", title: "Set up a home Wi-Fi mesh and move the printer",
    description: "Two mesh nodes already bought. Need them set up, the old router replaced and the printer reconnected on the new network. Two laptops and two phones to connect.",
    lang: "en", tr: ["設定家居 Wi-Fi mesh 同轉移打印機", "兩個 mesh 節點已經買咗。需要設定好、更換舊路由器，同埋將打印機接駁到新網絡。有兩部手提電腦同兩部手機要連接。"],
    categoryId: "tech", districtId: "tai-po", area: "Tai Po", timing: { type: "before", inDays: 8 }, timeOfDay: "evening",
    budget: 500, postedMinutesAgo: 190, posterId: "c08", access: { floor: 10, lift: true }, offers: 3,
  },
  {
    id: "t54", title: "幫長者設定新手機同 WhatsApp",
    description: "媽媽剛換咗新手機，需要有人耐心教佢用 WhatsApp、影相同視像通話，同埋搬舊電話嘅聯絡人。",
    lang: "zh-HK", tr: ["Help an older relative set up a new phone and WhatsApp", "My mother just got a new phone and needs someone patient to teach her WhatsApp, taking photos and video calls, and to move her contacts across from the old one."],
    categoryId: "tech", districtId: "wong-tai-sin", area: "樂富", timing: { type: "before", inDays: 5 }, timeOfDay: "afternoon",
    budget: 250, postedMinutesAgo: 90, posterId: "c09", access: { floor: 7, lift: true }, offers: 4,
  },
  {
    id: "t55", title: "Recover photos from an old laptop hard drive",
    description: "Laptop no longer boots. Hard drive may be fine. I'd like the family photos copied to an external drive. Please tell me your approach and what happens if the drive is damaged.",
    lang: "en", categoryId: "tech", districtId: "kowloon-city", area: "Hung Hom", timing: { type: "flexible" }, timeOfDay: "anytime",
    budget: 800, postedMinutesAgo: 3100, posterId: "c10", offers: 2,
  },
  // ----- admin -----
  {
    id: "t56", title: "整理 Excel 報價表同加公式",
    description: "現有一份報價表係手動計數，常常出錯。想有人幫手加公式、下拉選單同自動合計，並保留原有版面。",
    lang: "zh-HK", tr: ["Tidy up an Excel quotation sheet and add formulas", "My current quotation sheet is calculated by hand and often wrong. I'd like formulas, drop down menus and automatic totals added while keeping the existing layout."],
    categoryId: "admin", districtId: "central-western", area: "遙距", remote: true, timing: { type: "before", inDays: 6 }, timeOfDay: "anytime",
    budget: 500, postedMinutesAgo: 360, posterId: "c05", offers: 5,
  },
  {
    id: "t57", title: "翻譯一份兩頁租約，中文翻英文",
    description: "住宅租約，兩頁 A4。只需要翻譯，唔需要公證。請講明大約幾耐可以完成。",
    lang: "zh-HK", tr: ["Translate a two page tenancy agreement from Chinese to English", "A residential tenancy agreement of two A4 pages. Translation only, no certification needed. Please say how long it will take."],
    categoryId: "admin", districtId: "eastern", area: "遙距", remote: true, timing: { type: "before", inDays: 4 }, timeOfDay: "anytime",
    budget: 700, postedMinutesAgo: 120, posterId: "c06", offers: 3,
  },
  {
    id: "t58", title: "Proofread a 15 page English thesis",
    description: "Master's thesis in education, about 5,000 words. Checking grammar, clarity and consistent referencing style. Track changes please.",
    lang: "en", tr: ["校對一份 15 頁嘅英文論文", "教育學碩士論文，大約 5,000 字。需要檢查文法、表達清晰度同埋參考文獻格式嘅一致性。請用追蹤修訂。"],
    categoryId: "admin", districtId: "sai-kung", area: "Remote", remote: true, timing: { type: "before", inDays: 10 }, timeOfDay: "anytime",
    budget: 900, postedMinutesAgo: 1050, posterId: "c07", offers: 4,
  },
  {
    id: "t59", title: "Type up handwritten meeting notes from two hours of recordings",
    description: "Two audio files in Cantonese, about an hour each. Need a clean written summary in English with action items. Confidential, you'll be asked to delete files afterwards.",
    lang: "en", categoryId: "admin", districtId: "wan-chai", area: "Remote", remote: true, timing: { type: "before", inDays: 7 }, timeOfDay: "anytime",
    budget: 450, postedMinutesAgo: 2600, posterId: "c08", offers: 2,
  },
  // ----- gardening -----
  {
    id: "t60", title: "Repot ten indoor plants and set up a watering routine",
    description: "Mixed pots, some large. Soil and pots supplied. I'd like a simple written schedule at the end for which plants need what.",
    lang: "en", tr: ["為十盆室內植物換盆，並訂立澆水安排", "盆栽大小不一，有幾盆較大。泥同花盆由我提供。完成後希望有一份簡單嘅書面時間表，列明每種植物需要啲咩。"],
    categoryId: "gardening", districtId: "southern", area: "Stanley", timing: { type: "flexible" }, timeOfDay: "morning",
    budget: 400, postedMinutesAgo: 1800, posterId: "c09", access: { floor: 1, lift: false }, offers: 2,
  },
  {
    id: "t61", title: "天台花園剪枝同清理",
    description: "屋頂花園大約 200 呎，雜草同枯枝好多，兩棵小樹需要修剪。需要自備剪刀同垃圾袋，垃圾請帶走。",
    lang: "zh-HK", categoryId: "gardening", districtId: "sai-kung", area: "清水灣", timing: { type: "before", inDays: 15 }, timeOfDay: "morning",
    budget: 900, postedMinutesAgo: 4000, posterId: "c10", access: { floor: 3, lift: false }, offers: 1,
  },
  {
    id: "t62", title: "Water plants and collect mail for two weeks while I'm away",
    description: "Three visits a week. Water the balcony plants, check the mailbox and bring any parcels inside. Spare key can be left with a neighbour.",
    lang: "en", tr: ["兩星期離港期間幫手淋花同收信", "每星期上門三次。為露台植物淋水、檢查信箱，並將包裹拿入屋內。後備鎖匙可以留畀鄰居。"],
    categoryId: "gardening", districtId: "eastern", area: "Tai Koo", timing: { type: "before", inDays: 13 }, timeOfDay: "evening",
    budget: 500, postedMinutesAgo: 700, posterId: "c05", access: { floor: 13, lift: true }, offers: 3,
  },
  // ----- events -----
  {
    id: "t63", title: "小朋友生日會派對助手，三小時",
    description: "八位小朋友嘅生日會，喺屋企舉行。需要有人幫手玩遊戲、分蛋糕同收拾，希望有帶小朋友經驗。",
    lang: "zh-HK", tr: ["Helper for a children's birthday party, three hours", "A birthday party for eight children at home. Someone is needed to run games, serve cake and tidy up, ideally with experience looking after kids."],
    categoryId: "events", districtId: "kwai-tsing", area: "青衣", timing: { type: "on", inDays: 12 }, timeOfDay: "afternoon",
    budget: 800, postedMinutesAgo: 880, posterId: "c06", access: { floor: 25, lift: true }, offers: 3,
  },
  {
    id: "t64", title: "Serve drinks at a 40 person office party",
    description: "Two hours of serving wine, soft drinks and canapes at our office in Central. Black trousers and white shirt please. Drinks and glasses are supplied.",
    lang: "en", tr: ["喺 40 人公司派對負責斟酒水", "喺我哋中環辦公室負責斟紅酒、汽水同派小食，為時兩小時。請穿黑色長褲同白色襯衫。酒水同杯由我哋提供。"],
    categoryId: "events", districtId: "central-western", area: "Central", timing: { type: "on", inDays: 16 }, timeOfDay: "evening",
    budget: 1500, postedMinutesAgo: 1300, posterId: "c07", offers: 4,
  },
  {
    id: "t65", title: "Set up and take down chairs for a community talk",
    description: "80 chairs and a small stage in a community hall. Set up two hours before, take down after. Two people for about four hours in total.",
    lang: "en", categoryId: "events", districtId: "islands", area: "Cheung Chau", timing: { type: "on", inDays: 18 }, timeOfDay: "afternoon",
    budget: 600, postedMinutesAgo: 3300, posterId: "c08", offers: 1,
  },
  // ----- fitness -----
  {
    id: "t66", title: "Personal trainer for a beginner, two sessions a week",
    description: "Returning to exercise after a long break. Goals are general strength and mobility. Happy to train at a nearby park or a gym you have access to.",
    lang: "en", tr: ["初學者私人教練，每星期兩堂", "停咗好耐冇運動，而家想重新開始。目標係整體力量同靈活度。可以喺附近公園，或者你可以使用嘅健身室訓練。"],
    categoryId: "fitness", districtId: "eastern", area: "Sai Wan Ho", timing: { type: "flexible" }, timeOfDay: "evening",
    budget: 600, postedMinutesAgo: 540, posterId: "c09", offers: 5,
  },
  {
    id: "t67", title: "瑜伽私人班，兩人同上，喺屋企",
    description: "兩個初學者，想喺屋企做一堂一小時嘅瑜伽，重點係伸展同放鬆。我哋有瑜伽墊。",
    lang: "zh-HK", categoryId: "fitness", districtId: "tai-po", area: "大埔", timing: { type: "flexible" }, timeOfDay: "morning",
    budget: 700, postedMinutesAgo: 1500, posterId: "c10", offers: 2,
  },
  {
    id: "t68", title: "Running coach for a first 10 km race",
    description: "I can run about 5 km comfortably and want to finish a 10 km race in three months. A plan and three outdoor sessions together would be ideal.",
    lang: "en", tr: ["首個 10 公里賽事嘅跑步教練", "我而家可以輕鬆跑大約 5 公里，想喺三個月後完成一場 10 公里賽事。最好有一份訓練計劃，同埋一起喺戶外練習三次。"],
    categoryId: "fitness", districtId: "sham-shui-po", area: "Cheung Sha Wan", timing: { type: "flexible" }, timeOfDay: "morning",
    budget: 400, postedMinutesAgo: 2100, posterId: "c05", offers: 3,
  },
  {
    id: "t69", title: "Help a friend move boxes out of a storage unit",
    description: "Ten boxes and two bags, from a self storage unit to a van parked outside. About an hour. Already completed with a friend, thanks.",
    lang: "en", categoryId: "moving", districtId: "kwun-tong", area: "Kwun Tong", timing: { type: "on", inDays: -2 }, timeOfDay: "afternoon",
    budget: 250, status: "completed", postedMinutesAgo: 5000, posterId: "c06", offers: 3,
  },
];
