/* Every stop on Leo's little map, in the order he went. Add a new one at the end.
   x, y: where the flag stands on the map (400 wide, 560 high). dates: year-month only.
   photos: [file, tag from ../photos/frames.js, year-month if not the first date, which part to show]. One or two per stop.
   City names only: never write an exact address here. */
const STOPS = [
  { id:'lingang', x:306, y:262, icon:'🐠', bg:'#bfe3ff', dates:['2022-07'], short:{zh:'海洋公园',en:'Ocean park'}, photos:[['lingang-1.jpg','play'],['lingang-2.jpg','play']],
    zh:['上海 · 海洋公园','好大好大的鱼缸！小Leo站在蓝蓝的海底世界里，看呆了。'], en:['Shanghai · Ocean park','Such a big fish tank! Leo stood in the blue underwater world and stared.'] },
  { id:'huzhou', x:104, y:222, icon:'🏊', bg:'#bff0ee', dates:['2023-06'], short:{zh:'湖州',en:'Huzhou'}, photos:[['huzhou-1.jpg','play'],['huzhou-2.jpg','play']],
    zh:['湖州 · 嬉水世界','套着小泳圈，在满是彩球的水里划呀划。'], en:['Huzhou · Water park','Paddling along in a little swim ring, with colourful balls all around.'] },
  { id:'hangzhou', x:160, y:300, icon:'🦒', bg:'#ffe9b8', dates:['2023-08','2025-10'], short:{zh:'杭州',en:'Hangzhou'}, photos:[['hangzhou-1.jpg','play'],['hangzhou-2.jpg','play']],
    zh:['杭州 · 小动物和长颈鹿','喂了小鹿，还骑上了比自己高好多的长颈鹿！'], en:['Hangzhou · Deer and a giraffe','He fed the little deer and rode a giraffe much taller than himself!'] },
  { id:'zhuhai', x:92, y:492, icon:'🐧', bg:'#c9ecff', dates:['2024-01'], short:{zh:'珠海',en:'Zhuhai'}, photos:[['zhuhai-1.jpg','together'],['zhuhai-2.jpg','play']],
    zh:['珠海 · 长隆海洋王国','和家人一起来海洋王国，跟小企鹅打招呼。'], en:['Zhuhai · Chimelong Ocean Kingdom','A family day at the Ocean Kingdom, waving to the penguins.'] },
  { id:'macau', x:172, y:510, icon:'⛪', bg:'#ffdcc2', dates:['2024-01'], short:{zh:'澳门',en:'Macao'}, photos:[['macau-1.jpg','together'],['macau-2.jpg','together']],
    zh:['澳门 · 大三巴','在大三巴牌坊前面打卡。'], en:["Macao · Ruins of St. Paul's","Checking in at the Ruins of St. Paul's."] },
  { id:'disney', x:250, y:192, icon:'🏰', bg:'#ffd3ea', dates:['2024-01'], short:{zh:'迪士尼',en:'Disneyland'}, photos:[['disney-1.jpg','together'],['disney-2.jpg','play']],
    zh:['上海 · 迪士尼','一家人在城堡前面拍照，还举起了大大的帽子。'], en:['Shanghai · Disneyland','A family photo in front of the castle, and a very big hat.'] },
  { id:'suzhou', x:152, y:176, icon:'🛶', bg:'#d8f2c4', dates:['2024-04'], short:{zh:'苏州',en:'Suzhou'}, photos:[['suzhou-1.jpg','play'],['suzhou-2.jpg','play']],
    zh:['苏州 · 坐小船','坐着小船穿过古镇，还坐了三轮小摩托，嘟嘟嘟！'], en:['Suzhou · By boat','A little boat through the old town, and a ride in a sidecar. Beep beep!'] },
  { id:'zhoushan', x:314, y:336, icon:'🏖️', bg:'#fff0b8', dates:['2024-07'], short:{zh:'舟山',en:'Zhoushan'}, photos:[['zhoushan-1.jpg','together'],['zhoushan-2.jpg','play']],
    zh:['舟山 · 去海边','海浪来啦！拿着小铲子去沙滩上挖沙子。'], en:['Zhoushan · To the seaside','Here come the waves! Off to dig in the sand with a little spade.'] },
  { id:'jiande', x:78, y:352, icon:'🔫', bg:'#c8f0dc', dates:['2024-07'], short:{zh:'建德',en:'Jiande'}, photos:[['jiande-1.jpg','play'],['jiande-2.jpg','together']],
    zh:['建德 · 小溪玩水','拿着水枪，站在清清的小溪里。'], en:['Jiande · Playing in a stream','Water squirter in hand, standing in a clear stream.'] },
  { id:'jiaxing', x:206, y:246, icon:'🐮', bg:'#ffe0c9', dates:['2024-07'], short:{zh:'嘉兴',en:'Jiaxing'}, photos:[['jiaxing-1.jpg','together'],['jiaxing-2.jpg','play']],
    zh:['嘉兴 · 牧场喂小牛','抱着大奶瓶，给小牛喂奶。小牛喝得好快呀！'], en:['Jiaxing · Feeding the calves','He fed a calf from a big bottle. It drank so fast!'] },
  { id:'anji', x:46, y:278, icon:'🎋', bg:'#d5f3b9', dates:['2024-08'], short:{zh:'安吉',en:'Anji'}, photos:[['anji-1.jpg','play'],['anji-2.jpg','play']],
    zh:['安吉 · 漂流','戴好头盔，坐上小船去漂流！'], en:['Anji · Rafting','Helmet on, into the boat, and off down the river!'] },
  { id:'weihai', x:250, y:74, icon:'🚤', bg:'#c2e4ff', dates:['2025-08'], short:{zh:'威海',en:'Weihai'}, photos:[['weihai-1.jpg','smile','','50% 80%'],['weihai-2.jpg','play']],
    zh:['威海 · 出海钓鱼','坐船出海去钓鱼，还抓到一只大海星！'], en:['Weihai · Fishing at sea','Out to sea to go fishing, and he found a big starfish!'] },
  { id:'osaka', x:368, y:140, icon:'🍄', bg:'#ffc9c9', dates:['2026-08'], short:{zh:'大阪',en:'Osaka'}, photos:[['osaka-1.jpg','play','','50% 85%'],['osaka-2.jpg','play']],
    zh:['日本大阪 · 环球影城','在大地球前面比个造型，晚上再去道顿堀看灯笼！'], en:['Osaka, Japan · Universal Studios','A pose by the big globe, then lanterns at Dotonbori in the evening!'] },
  { id:'kobe', x:338, y:200, icon:'🎡', bg:'#ffe1b0', dates:['2026-08'], short:{zh:'神户',en:'Kobe'}, photos:[['kobe-1.jpg','play'],['kobe-2.jpg','barca']],
    zh:['日本神户 · 面包超人','和面包超人坐在一起，还看到了海边的摩天轮！'], en:['Kobe, Japan · Anpanman','Sitting with Anpanman, and a big wheel by the sea!'] },
];
