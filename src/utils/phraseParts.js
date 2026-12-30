// 以原句为键。两列的分隔符一一对应，中文解释片段在本句中的意思或语法作用。
const en = [
  ['Welcome!|Do you have|a reservation?', '欢迎|您有……吗|预订'],
  ['No,|a table|for two,|please.', '没有|一张桌子|两人用的|麻烦了'],
  ['Right this way,|please.', '这边走|请'],
  ['Could I|see|the menu,|please?', '我可以……吗|看一下|菜单|麻烦您'],
  ['Are you|ready|to order?', '您是否|准备好了|点餐'],
  ["I'd like|the chicken sandwich.", '我想要|鸡肉三明治'],
  ['Would you like|anything|to drink?', '您想要……吗|点什么|喝的'],
  ['Some water,|please.', '一些水|麻烦您'],
  ['Could we|have|the check,|please?', '我们可以……吗|拿到|账单|麻烦您'],
  ['Thank you.|Have|a nice evening!', '谢谢您|祝您度过|愉快的夜晚'],

  ['Good afternoon!|How can I|help you?', '下午好|我能如何|帮您'],
  ['I have|a reservation|under Wang.', '我有|一个预订|用王姓登记的'],
  ['May I|see|your passport,|please?', '我可以……吗|看一下|您的护照|麻烦您'],
  ['Sure,|here it is.', '当然|给您'],
  ["Here's|your key card.", '这是|您的房卡'],
  ['What time|is breakfast?', '几点|吃早餐'],
  ['Breakfast|starts|at seven.', '早餐|开始|在七点'],
  ["What's|the Wi-Fi password?", '是什么|无线网络密码'],
  ["It's written|on this card.", '它写在|这张卡片上'],
  ['Enjoy|your stay!', '祝您愉快地度过|入住时光'],

  ['May I|see|your passport|and ticket?', '我可以……吗|看一下|您的护照|和机票'],
  ["I'd like|a window seat,|please.", '我想要|靠窗的座位|麻烦您'],
  ['Do you have|any bags|to check?', '您有……吗|行李|需要托运的'],
  ['Yes,|just this suitcase.', '有|就这个行李箱'],
  ['Your flight|leaves|from Gate 12.', '您的航班|出发|从 12 号登机口'],
  ['Please place|your bag|on the belt.', '请放置|您的包|在传送带上'],
  ['Boarding|will begin|shortly.', '登机|将要开始|很快'],
  ['Could I get|some water|after takeoff?', '能给我……吗|一些水|起飞后'],
  ["What's|the purpose|of your visit?", '是什么|目的|您此次来访的'],
  ["I'm here|on vacation.", '我来这里|度假'],

  ['Can I|help you|find anything?', '我可以……吗|帮您|找点什么'],
  ["I'm just looking,|thanks.", '我只是看看|谢谢'],
  ['How much|is|this shirt?', '多少钱|是|这件衬衫'],
  ["It's|twenty-five dollars.", '价格是|二十五美元'],
  ['Can I|try it on?', '我可以……吗|试穿它'],
  ['The fitting room|is|over there.', '试衣间|在|那边'],
  ['Do you have|this|in a larger size?', '你们有……吗|这一款|大一点的尺码'],
  ['Let me|check|for you.', '让我|查一下|为您'],
  ["I'll|take it.", '我决定|买它'],
  ['Would you like|a receipt?', '您需要……吗|收据'],

  ['Excuse me,|could you|help me?', '打扰一下|您能……吗|帮帮我'],
  ['Of course.|Where|are you going?', '当然|哪里|您要去'],
  ['How do I|get to|the train station?', '我该怎么|到达|火车站'],
  ['Go straight|for two blocks.', '直走|两个街区'],
  ['Then|turn left|at the traffic light.', '然后|左转|在红绿灯处'],
  ['Is it|far|from here?', '那里……吗|远|离这里'],
  ["It's|about|a ten-minute walk.", '路程是|大约|步行十分钟'],
  ['Is there|a bus|that goes there?', '有没有|公交车|开往那里的'],
  ['The bus stop|is|across the street.', '公交车站|在|街对面'],
  ['Thanks a lot|for your help!', '非常感谢|您的帮助'],

  ['Hi!|How have you been?', '嗨|你最近怎么样'],
  ["I've been|good,|thanks.|And you?", '我最近过得|挺好|谢谢|你呢'],
  ["Pretty well.|It's been|a while!", '还不错|已经过了|好一阵子'],
  ['What did you|do|last weekend?', '你……了什么|做|上周末'],
  ['I|went hiking|with some friends.', '我|去徒步了|和几个朋友一起'],
  ['That sounds|like fun.', '那听起来|挺有趣'],
  ["How's|work going|these days?", '怎么样|工作进展|最近'],
  ["It's been|busy,|but|I enjoy it.", '一直以来|很忙|不过|我挺喜欢的'],
  ['Sorry,|I have to|get going.', '抱歉|我得|走了'],
  ['Great|seeing you.|Take care!', '很高兴|见到你|保重'],
]

const ja = [
  ['いらっしゃいませ。', '欢迎光临'],
  ['何名様|ですか。', '几位客人|礼貌询问'],
  ['二人|です。', '两人|礼貌陈述'],
  ['こちらへ|どうぞ。', '往这边|请'],
  ['メニューを|お願いします。', '菜单|麻烦您给我'],
  ['これを|ください。', '这个|请给我'],
  ['お待たせ|しました。', '让您久等|表示已发生'],
  ['お会計を|お願いします。', '结账|麻烦您'],
  ['ごちそうさま|でした。', '多谢款待|用餐后的敬语'],
  ['また|お越し|くださいませ。', '再次|光临|敬请'],

  ['飲み物は|どこ|ですか。', '饮料|哪里|礼貌询问'],
  ['あちらの|棚に|あります。', '那边的|货架上|有'],
  ['お弁当は|温めますか。', '便当|要加热吗'],
  ['はい、|お願いします。', '好的|麻烦您'],
  ['袋は|ご利用|ですか。', '购物袋|使用|礼貌询问'],
  ['袋は|大丈夫|です。', '购物袋|不用了|礼貌陈述'],
  ['全部で|五百円|です。', '一共|五百日元|礼貌陈述'],
  ['カードで|払えますか。', '用卡|可以付款吗'],
  ['お釣りと|レシート|です。', '找零和|小票|礼貌陈述'],
  ['ありがとう|ございました。', '谢谢|用于事后致谢'],

  ['すみません、|ちょっと|いいですか。', '打扰一下|占用一点时间|可以吗'],
  ['はい、|どうしましたか。', '好的|有什么事吗'],
  ['駅への|行き方を|教えて|ください。', '去车站的|走法|告诉我|请'],
  ['この道を|まっすぐ|行って|ください。', '沿这条路|笔直地|走|请'],
  ['信号を|右に|曲がって|ください。', '到红绿灯处|向右|转弯|请'],
  ['歩いて|どのくらい|ですか。', '步行|多久|礼貌询问'],
  ['十分|くらい|です。', '十分钟|左右|礼貌陈述'],
  ['地図で|教えて|もらえますか。', '用地图|指给我看|能请您……吗'],
  ['今いる|場所は|ここです。', '现在所在的|位置|是这里'],
  ['助かりました。|どうも|ありがとう。', '帮大忙了|非常|感谢'],

  ['チェックインを|お願いします。', '办理入住|麻烦您'],
  ['ご予約の|お名前を|お願いします。', '预订时的|姓名|请告诉我'],
  ['張です。|予約|しています。', '我姓张|预订|已经办好'],
  ['パスポートを|お見せ|ください。', '护照|出示|请'],
  ['お部屋は|五階|です。', '您的房间|五楼|礼貌陈述'],
  ['朝食は|何時から|ですか。', '早餐|从几点开始|礼貌询问'],
  ['朝|七時から|九時まで|です。', '早上|从七点|到九点|礼貌陈述'],
  ['タオルを|もう一枚|ください。', '毛巾|再一条|请给我'],
  ['チェックアウトを|お願いします。', '办理退房|麻烦您'],
  ['またの|ご利用を|お待ち|しております。', '再次|光临|等待|表示恭候'],

  ['新宿まで|行きたい|です。', '到新宿|想去|礼貌陈述'],
  ['こちらの|切符売り場を|ご利用|ください。', '这边的|售票处|使用|请'],
  ['切符を|一枚|ください。', '车票|一张|请给我'],
  ['どの|ホームから|乗りますか。', '哪个|从站台|乘车呢'],
  ['三番線の|電車に|乗って|ください。', '三号站台的|电车|乘坐|请'],
  ['乗り換えは|必要|ですか。', '换乘|需要|礼貌询问'],
  ['乗り換えなしで|行けます。', '无需换乘|就能到'],
  ['すみません、|降ります。', '不好意思|我要下车'],
  ['まもなく|新宿に|着きます。', '马上|新宿|到达'],
  ['西口は|どちら|ですか。', '西出口|哪边|礼貌询问'],

  ['何か|お探し|ですか。', '什么东西|寻找|礼貌询问'],
  ['見ている|だけです。', '在看|而已'],
  ['これは|いくら|ですか。', '这个|多少钱|礼貌询问'],
  ['三千円|です。', '三千日元|礼貌陈述'],
  ['試着しても|いいですか。', '试穿一下|可以吗'],
  ['試着室は|あちら|です。', '试衣间|那边|礼貌陈述'],
  ['もう少し|大きいのは|ありますか。', '再稍微|大一点的|有吗'],
  ['このサイズは|いかが|ですか。', '这个尺码|怎么样|礼貌询问'],
  ['これに|します。', '这个|决定选'],
  ['ギフト包装も|できます。', '礼品包装也|可以做'],
]

const parts = new Map()
for (const lines of [en, ja]) {
  for (const [line, hints] of lines) {
    const chunks = line.split('|')
    const glosses = hints.split('|')
    parts.set(chunks.join(lines === en ? ' ' : ''), chunks.map((text, i) => ({ text, gloss: glosses[i] })))
  }
}

export function phraseParts(text) {
  return parts.get(text) ?? []
}

// 拼句时隐藏标点和句首大小写，避免仅凭首尾特征排出答案。
export function tileText(chunk) {
  return chunk.replace(/[.,?!、。！？]+$/u, '').replace(/^(?!I\b)[A-Z]/, c => c.toLowerCase())
}
