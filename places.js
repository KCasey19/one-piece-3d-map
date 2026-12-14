// Locations are a schematic fan interpretation. Longitude and latitude serve the globe only.
const seas = {
 east:['East Blue','東海','東の海'], west:['West Blue','西海','西の海'], north:['North Blue','北海','北の海'], south:['South Blue','南海','南の海'],
 gl:['Grand Line','偉大航道','偉大なる航路'], paradise:['Paradise','樂園','楽園'], new:['New World','新世界','新世界'],
 belt:['Calm Belt','無風帶','凪の帯'], red:['Red Line','紅土大陸','赤い土の大陸'], sky:['Sky Islands','空島','空島']
}
const locations=[], byId=Object.create(null)
function add(id,zone,art,lon,lat,size,names,chapters,desc,aliases=''){
 const p={id,zone,art,lon,lat,size,names:names.split('|'),desc:desc.split('|'),chapters,aliases}
 byId[id]=p
 locations.push(p)
}
add('foosha','east',9,-27,55,170,'Foosha Village|佛夏村|フーシャ村','1','A windmill overlooks the harbor on Dawn Island. Luffy grew up here, listening to stories of the sea at Makino’s tavern.|風車矗立在黎明島的港邊。魯夫在這裡長大，常在瑪姬的酒館聽大海的故事。|ドーン島にある、風車が港を見下ろす村。ルフィはここで育ち、マキノの酒場で海の話を聞いた。','windmill dawn island goa luffy fuschia 風車村 哥雅王國 ゴア王国')
add('shells','east',10,24,61,140,'Shells Town|謝爾茲鎮|シェルズタウン','3–7','A walled Marine base towers above this quiet port. Its courtyard is where Luffy first meets the swordsman Zoro.|海軍基地的高牆俯瞰寧靜的港口。魯夫在基地的廣場初遇劍士索隆。|静かな港を見下ろす海軍基地の町。ルフィと剣士ゾロは基地の広場で初めて出会う。','zoro ゾロ 索隆')
add('orange','east',11,-13,44,145,'Orange Town|橘子鎮|オレンジの町','8–21','This small town on the Organ Islands has a pet food shop guarded by a remarkably determined dog named Chouchou.|風琴群島上的小鎮。小狗咻咻堅守著鎮上的寵物食品店。|オルガン諸島にある小さな町。ペットフード店を守る勇敢な犬シュシュがいる。','chouchou buggy nami')
add('syrup','east',9,-43,52,142,'Syrup Village|西羅布村|シロップ村','22–41','Two narrow slopes lead up from the shore to Usopp’s home village in the Gecko Islands.|兩條狹窄的斜坡從海岸通往騙人布在壁虎群島的故鄉。|ゲッコー諸島にあるウソップの故郷。海岸から村へは二本の細い坂道が通じる。','usopp kaya')
add('baratie','east',16,-57,37,137,'Baratie|巴拉蒂|バラティエ','42–68','Zeff’s floating restaurant serves sailors in the open sea. The dining room sits inside a vast fish-shaped hull.|哲普的海上餐廳為往來的水手供餐，餐廳就在巨大的魚形船身裡。|ゼフが営む海上レストラン。巨大な魚をかたどった船の中で船乗りたちに料理を振る舞う。','sanji restaurant 海上餐廳 香吉士 サンジ')
add('arlong','east',12,-73,51,170,'Arlong Park|惡龍領域|アーロンパーク','69–95','A waterfront compound on the Conomi Islands, a short distance from the tangerine groves of Cocoyasi Village.|位於柯諾米群島的臨海據點，附近就是可可亞西村的橘子園。|コノミ諸島の海辺にある拠点。近くにはココヤシ村のみかん畑が広がる。','cocoyasi coco village nami 娜美 可可亞西村 ナミ ココヤシ村')
add('loguetown','east',11,-102,36,180,'Loguetown|羅格鎮|ローグタウン','96–100','Known as the town of beginnings and endings, this port is a final chance to stock up before entering the Grand Line.|這座「開始與結束的城鎮」是進入偉大航道前補給的最後一站。|「始まりと終わりの町」と呼ばれる港。偉大なる航路へ入る前に物資を調達できる。','rogue town roger 羅傑')
add('reverse','red',13,-122,0,208,'Reverse Mountain|顛倒山|リヴァース・マウンテン','101–105','Each of the four Blues has a canal entrance beyond the Calm Belt. The currents climb the Red Line, meet at the summit and descend through a single canal to Twin Cape in Paradise.|四海各有一條運河，入口都在無風帶外。四道洋流沿著紅土大陸爬升，在山頂匯合後，沿唯一的出口流向偉大航道前半段「樂園」的雙子岬。|四つの海にはそれぞれ、凪の帯の外側に運河の入口がある。四つの海流は赤い土の大陸を駆け上がって山頂で合流し、一本の運河を下って偉大なる航路前半の「楽園」にある双子岬へと流れ込む。','reverse mountain 雙子岬 双子岬 laboon')
add('whisky','paradise',14,-92,5,165,'Whisky Peak|威士忌山峰|ウイスキーピーク','106–114','The first town on one of the seven routes from Twin Cape lies beneath the giant cactus-shaped rocks of Cactus Island.|從雙子岬出發的七條航線之一，第一站便是仙人掌島巨岩下的這座城鎮。|双子岬から伸びる七つの航路の一つ。サボテン島の巨大な岩の下に最初の町がある。','whiskey peak vivi')
add('garden','paradise',15,-79,-8.5,157,'Little Garden|小花園|リトルガーデン','115–129','Dinosaurs still roam this prehistoric island. Two giant warriors measure time by the eruptions of its volcano.|恐龍仍在這座太古之島上漫步。兩位巨人戰士用火山噴發來計時。|恐竜が今も歩き回る太古の島。二人の巨人の戦士は火山の噴火で時を計る。')
add('drum','paradise',0,-66,10.5,164,'Drum Island|磁鼓島|ドラム島','130–154','A winter island famous for its doctors. A castle stands on the tallest of the flat-topped peaks known as the Drum Rockies.|以醫術聞名的冬島。磁鼓山脈的眾多平頂山峰之中，最高峰上矗立著一座城堡。|医療で知られる冬島。平らな頂の山々が並ぶドラムロッキーの最高峰に城が建つ。','sakura chopper 喬巴 櫻花王國 チョッパー サクラ王国')
add('alabasta','paradise',1,-53,-8.7,238,'Alabasta|阿拉巴斯坦|アラバスタ','155–217','The Sandora River cuts through this desert kingdom. High on a plateau, the royal city of Alubarna looks out over the dunes.|聖多拉河貫穿這個沙漠王國。王都阿爾巴那坐落在高原上，俯瞰連綿的沙丘。|砂漠の王国をサンドラ河が貫く。高台の王都アルバーナからは砂丘を見渡せる。','arabasta alabasta kingdom sandy island crocodile vivi 薇薇 ビビ')
add('jaya','paradise',2,-40,4.2,147,'Jaya|加亞島|ジャヤ','218–236','Mock Town draws pirates to the west coast. Offshore, the Knock Up Stream can hurl an entire ship into the clouds.|西岸的魔谷鎮聚集了許多海賊。近海的上升海流可以將整艘船送上雲端。|西海岸のモックタウンには海賊が集う。沖合では突き上げる海流が船ごと雲の上へ押し上げる。','mock town 加雅島')
add('skypiea','sky',3,-45.4,19.5,141,'Skypiea|空島|スカイピア','237–302','Ten thousand meters above the Blue Sea, islands of cloud float in the White-White Sea beside the sacred forest of Upper Yard.|在青海上空一萬公尺處，雲朵形成的島嶼漂浮在白白海，緊鄰神之島的神聖森林。|青海の一万メートル上空に広がる白々海。神の島の森に隣り合って、雲でできた島々が浮かぶ。','sky island skypia enel 天使島 神之島')
add('long-ring','paradise',27,-27,-10.5,146,'Long Ring Long Land|長環長島|ロングリングロングランド','303–321','Ten stretches of land form a ring. Once a year the tide recedes far enough to reveal a path between them.|十座小島圍成圓環。每年有一次大退潮，連接各島的道路便會露出水面。|十の島が輪のように並ぶ。一年に一度の大きな引き潮で、島々を結ぶ道が現れる。','foxy 長鏈島')
add('water-7','paradise',4,-14,2,222,'Water 7|水之七島|ウォーターセブン','322–374','A city of shipwrights built around a great fountain. Canals carry people between workshops, and a sea train connects the city to neighboring islands.|圍繞巨大噴泉而建的造船之都。市民沿運河往來工坊，海上列車則連結周邊島嶼。|大噴水を囲む造船の町。工房を行き来する水路が張り巡らされ、周辺の島々とは海列車で結ばれている。','water seven water7 franky iceburg 水都 七水之都 水之都 佛朗基 ウォーター7 フランキー')
add('enies','paradise',8,-1,14,142,'Enies Lobby|司法島|エニエス・ロビー','375–430','Perpetual daylight shines over the World Government’s judicial island. Water spills over the edge of an immense chasm below the courthouse.|世界政府的司法之島終年白晝。法院下方是一座巨大的深淵，海水從邊緣傾瀉而下。|世界政府の司法の島には夜が来ない。裁判所の下に開いた巨大な穴へ海水が滝のように流れ落ちる。','robin cp9 gates of justice 羅賓 ロビン')
add('thriller','paradise',5,12,-7.5,166,'Thriller Bark|恐怖三桅帆船|スリラーバーク','442–489','A ship so large it resembles an island drifts through the fog of the Florian Triangle. Its high walls enclose a forest and a mansion.|這艘宛如島嶼的巨船漂流在魔幻三角地帶的濃霧中。高牆內藏著森林與宅邸。|魔の三角地帯の霧を漂う、島のような巨大船。高い壁の内側には森と屋敷がある。','brook moria halloween 布魯克 ブルック')
add('sabaody','paradise',6,25,8.3,178,'Sabaody Archipelago|夏波帝諸島|シャボンディ諸島','490–513','The roots of 79 enormous mangroves form the archipelago. Their resin makes the bubbles used to coat ships for underwater travel.|群島由七十九棵巨大紅樹的樹根構成。樹脂形成的泡泡可用來為船隻鍍膜，讓船深入海底。|七十九本の巨大なマングローブの根からなる諸島。樹脂のシャボン玉を使い、海底へ向かう船にコーティングを施す。','shabondy 香波地群島 rayleigh')
add('amazon','belt',28,9,-25,162,'Amazon Lily|亞馬遜百合|アマゾン・リリー','514–524','The Kuja tribe lives among steep, jungle-covered peaks. The still waters of the Calm Belt surround the island.|九蛇族住在叢林覆蓋的陡峭山峰之間。四周是無風帶平靜的海面。|密林に覆われた急峻な山々に九蛇の民が暮らす。島の周りには凪の帯の静かな海が広がる。','hancock maiden 女兒島 九蛇 漢考克 女ヶ島')
add('impel','belt',29,32,-23,157,'Impel Down|推進城|インペルダウン','525–549','Only the upper structure of this prison rises above the sea. Most of its levels descend into the depths of the Calm Belt.|這座監獄只有頂部露出海面，多數樓層向下延伸至無風帶深處。|海に突き出しているのは大監獄の上部だけ。大半の階は凪の帯の海中深くに延びる。','underwater prison 海底大監獄')
add('marineford','paradise',7,38,-4.5,156,'Marineford|馬林福特|マリンフォード','550–580','The original Marine Headquarters overlooks a crescent-shaped bay. A vast plaza stretches from the fortress to the waterfront.|原海軍本部俯瞰一座新月形海灣，廣場從要塞一直延伸至海岸。|かつての海軍本部が三日月形の湾を見下ろす。要塞から海岸まで大広場が延びている。','marine ford navy HQ 馬林佛多 海軍本部')
add('fishman','red',24,58,-4,188,'Fish-Man Island|魚人島|魚人島','603–653','A giant bubble shelters this kingdom 10,000 meters below the Red Line. Sunlight reaches the coral streets through the roots of the Sunlight Tree Eve.|巨大泡泡包覆著紅土大陸下方一萬公尺的王國。陽樹夏娃的樹根為珊瑚街道帶來陽光。|赤い土の大陸の海底一万メートルにある王国。巨大なシャボンに包まれ、陽樹イブの根がサンゴの街に光を届ける。','fishman island ryugu jinbe 龍宮 ジンベエ')
add('punk','new',23,73,6,185,'Punk Hazard|龐克哈薩特|パンクハザード','654–699','A frozen wasteland and a blazing inferno share a single island. Abandoned research facilities lie between the two extremes.|冰封荒原與熊熊烈焰同時佔據一座島，廢棄的研究設施散布其間。|凍りつく大地と燃え盛る炎が同居する島。極端な気候の中に研究施設が残されている。','law caesar 冰火島')
add('dressrosa','new',20,86,-10,213,'Dressrosa|多雷斯羅薩|ドレスローザ','700–801','Flower fields and colorful streets surround the Corrida Colosseum. The royal palace sits atop a tall, rocky plateau.|鮮花與繽紛街道環繞鬥牛競技場，王宮高踞於岩石高地之上。|花畑と色鮮やかな街並みがコリーダコロシアムを囲む。岩の高台には王宮がそびえる。','doflamingo law 德雷斯羅薩')
add('zou','new',22,97,11,165,'Zou|佐烏|ゾウ','802–824','The Mink Tribe’s country travels on the back of Zunesha, an enormous elephant. Its position on this map is illustrative.|純毛族的國度隨巨象象主在海上移動。圖中位置僅供示意。|ミンク族の国は巨大な象、象主の背に乗って移動する。地図上の位置は一例にすぎない。','zunesha mink 象島 象主')
add('cake','new',19,114,-6,193,'Whole Cake Island|圓蛋糕島|ホールケーキアイランド','825–902','At the heart of Totto Land, forests of sweets and a towering cake-shaped château overlook the colorful streets of Sweet City.|萬國的中心有甜點森林與高聳的蛋糕城堡，俯瞰甜點城五彩繽紛的街道。|万国の中心にある島。お菓子の森とケーキの形をした城が、スイートシティの街を見下ろす。','big mom totto land 萬國 蛋糕島')
add('wano','new',18,134,7,236,'Wano Country|和之國|ワノ国','909–1057','Steep waterfalls guard this isolated country. Mount Fuji rises above the cherry trees and tiled roofs of the Flower Capital.|陡峭的瀑布守護這個與世隔絕的國度。藤山聳立在花之都的櫻樹與瓦屋之上。|険しい滝に守られた国。花の都に並ぶ桜と瓦屋根の向こうに藤山がそびえる。','kaido onigashima 鬼島 凱多')
add('egghead','new',21,156,-9,188,'Egghead|蛋頭島|エッグヘッド','1058–1125','A research island where laboratories and machines share the skyline with tropical palms. Parts of the complex float above the clouds.|這座研究島上，實驗室與機械矗立在熱帶棕櫚樹間，部分設施漂浮在雲層之上。|研究所や機械が南国のヤシの木と並ぶ島。雲の上にも研究施設が浮かんでいる。','vegapunk future island 未來島 貝加龐克')
add('elbaf','new',25,177,5,225,'Elbaf|艾爾帕布|エルバフ','1126–','A land of giants, where villages nestle among the immense branches and roots of a towering tree.|巨人居住的國度，村落散布在參天巨樹的枝幹與樹根之間。|天を突く大樹の枝や根の間に集落が広がる、巨人たちの国。','elbaph 艾爾巴夫 巨人國')
const route=locations.slice()
add('marijoa','red',30,58,10,175,'Mary Geoise|聖地瑪麗喬亞|聖地マリージョア','903–908','High atop the Red Line sits the Holy Land, where the rulers of nations gather every four years for the Levely.|紅土大陸頂端的聖地。各國君主每四年在此召開世界會議。|赤い土の大陸の上にある聖地。四年に一度、各国の王が世界会議のために集まる。','mariejois marijoa reverie 世界會議')
add('hachinosu','new',26,194,-12,153,'Hachinosu|蜂巢島|ハチノス','1080','A pirate haven with an unmistakable skull-shaped rock above its harbor. Its name means beehive.|海賊聚集的港灣上方，有一座醒目的骷髏形巨岩。島名意為蜂巢。|港の上にドクロの形をした岩がそびえる、海賊たちが集まる島。','pirate island blackbeard 海賊島')
add('ohara','west',25,196,-49,194,'Ohara|歐哈拉|オハラ','391–398','Scholars gathered at the Tree of Knowledge, a vast library in a giant tree where Robin studied archaeology.|眾多學者聚集在全知之樹，羅賓曾在巨樹中的大圖書館學習考古學。|ロビンが考古学を学んだ島。巨大な木の図書館「全知の樹」に学者たちが集った。','robin 羅賓 奧哈拉')
add('kano','west',12,97,-56,164,'Kano Country|花之國|花ノ国','','A West Blue kingdom known for the Happo Navy and its family of martial artists.|以八寶水軍和武術世家聞名的西海王國。|八宝水軍と武術家の一族で知られる西の海の国。')
add('flevance','north',34,165,42,180,'Flevance|弗雷凡斯|フレバンス','762','Pale amber lead once gave Law’s home town its nickname, the White Town.|羅的故鄉因盛產色澤雪白的珀鉛，得名「白色城鎮」。|ローの故郷。白く輝く珀鉛から「白い町」と呼ばれた。','law white city 白色城鎮')
add('lvneel','north',11,92,35,163,'Lvneel Kingdom|盧布尼爾王國|ルブニール王国','286','The North Blue kingdom from which the explorer Mont Blanc Noland set out on his voyages.|探險家蒙布朗・諾蘭德從這個北海王國出發，航向大海。|探検家モンブラン・ノーランドが航海に出た北の海の王国。','noland')
add('baterilla','south',31,-52,-36,170,'Baterilla|巴特利拉島|バテリラ','550','A quiet island in the South Blue, known as the birthplace of Portgas D. Ace.|南海的一座寧靜島嶼，是波特卡斯・D・艾斯的出生地。|南の海に浮かぶ静かな島。ポートガス・D・エースの生まれ故郷。','ace 艾斯 エース')
add('torino','south',35,10,-36,180,'Torino Kingdom|特里諾王國|トリノ王国','524','Huge birds nest in a giant tree above the island. The people below have a deep knowledge of medicinal plants.|巨鳥在島上的大樹築巢。樹下的居民對藥草有深入的研究。|巨鳥が大木に巣を作る島。木の下で暮らす人々は薬草に詳しい。','chopper 喬巴')

// Several points on the voyage also have a wider island or archipelago name.
for (const [id,names] of Object.entries({
 foosha:['Dawn Island','黎明島','ドーン島'],
 shells:['Yotsuba Island Region','四葉島海域','ヨツバ島海域'],
 orange:['Organ Islands','風琴群島','オルガン諸島'],
 syrup:['Gecko Islands','壁虎群島','ゲッコー諸島'],
 arlong:['Conomi Islands','柯諾米群島','コノミ諸島'],
 loguetown:['Polestar Island','波爾斯特島','ポルスター諸島']
})){
 byId[id].island=names
 byId[id].aliases+=' '+names.join(' ')
}
byId.loguetown.aliases+=' polestar islands 羅格鎮 北極星島 ポールスター島'
byId.shells.aliases+=' yotsuba island 四葉島 ヨツバ島'
byId.kano.aliases+=' kano kuni'
byId.flevance.aliases+=' flevance kingdom flevanse flevanc flevence flevanse kingdom'
byId.lvneel.aliases+=' lyneel kingdom lvneel lyneel'

// The four Blues, arranged from the supplied chart. These are outside the voyage list.
add('rubeck','north',54,101,64,154,'Rubeck Island|魯貝克島|ルーベック島','','This northern island lies beyond Swallow Island on the chart. Its rocky coast faces the Red Line.|在這張地圖上，魯貝克島位於燕子島的西北方，岩岸面向紅土大陸。|この地図ではスワロー島の北西に位置し、岩場の海岸が赤い土の大陸に面している。','rubek rubeck rubec')
add('minion','north',55,166,64,174,'Minion Island|米尼翁島|ミニオン島','','The snow-covered town of Ghost lies on this island. Here, pirates and Marines converge on the Op-Op Fruit.|島上有一座被白雪覆蓋的幽靈鎮。海賊與海軍為了手術果實在這裡會合。|雪に覆われた町ゴーストがある島。オペオペの実をめぐり、海賊と海軍が集まった。','law corazon 羅 柯拉松 ミニオン ロー コラソン')
add('swallow','north',56,132,53,149,'Swallow Island|燕子島|スワロー島','','Wolf lives in a secluded house on Swallow Island, where Law meets Bepo, Shachi and Penguin.|沃爾夫在燕子島上離群索居。羅在這座島上遇見了培波、夏奇和佩金。|スワロー島にはウルフが暮らす一軒家がある。ローはこの島でベポ、シャチ、ペンギンに出会う。','wolf law bepo 斯瓦洛島')
add('spider','north',57,199,51,142,'Spider Miles|蜘蛛英里|スパイダーマイルズ','','The Donquixote Pirates once made their base in this North Blue port, among heaps of discarded machinery.|唐吉訶德海賊團曾在這座北海港鎮的廢棄機械堆中設立據點。|ドンキホーテ海賊団がかつて拠点を置いた北の海の港町。廃棄された機械が山積みになっている。','donquixote doflamingo 斯派達邁爾斯')
add('notice','north',58,128,37,126,'Notice Island|諾提斯島|ノーティス島','','On the chart, this small island sits south of Swallow Island between Lvneel and Flevance.|地圖上的這座小島位於燕子島以南，介於盧布尼爾與弗雷凡斯之間。|この地図ではスワロー島の南、ルブニールとフレバンスの間に浮かぶ小島。','notis')
add('kuen','north',59,211,37,138,'Kuen Island|庫恩島|クエン島','','On the chart, Kuen lies south of Spider Miles, near the North Blue side of Reverse Mountain.|地圖上，庫恩島位於蜘蛛英里以南，靠近顛倒山的北海一側。|この地図ではスパイダーマイルズの南にあり、北の海から見てリヴァース・マウンテンに近い島。')
add('cozia','east',60,-93,61,151,'Cozia Island|柯吉亞島|コジア島','','This island lies on the East Blue side of the Red Line. The chart places it north of the Oykot Kingdom.|這座島位於紅土大陸的東海一側，圖中的位置在歐伊科特王國以北。|赤い土の大陸の東の海側に浮かぶ島。この地図ではオイコット王国の北にある。','kozia')
add('oykot','east',61,-89,35,159,'Oykot Kingdom|歐伊科特王國|オイコット王国','','During a battle in this kingdom, Bell-mère found Nojiko and a baby named Nami. She took both girls home to Cocoyasi Village.|在這個王國的一場戰役中，貝爾梅爾遇見了虹子和仍是嬰兒的娜美，後來帶她們回到可可亞西村。|この王国での戦いの最中、ベルメールはノジコと赤ん坊のナミに出会い、二人をココヤシ村に連れ帰った。','oikot nami nojiko 娜美 奧伊科特王國')
add('shimotsuki','east',62,29,44,162,'Shimotsuki Village|霜月村|シモツキ村','','The Isshin Dojo stands in this East Blue village. It was here that Zoro and Kuina made their childhood promise.|一心道場坐落在這座東海村莊。索隆和古伊娜在這裡許下了童年的約定。|一心道場がある東の海の村。ゾロとくいなは幼い頃、この地で約束を交わした。','shimotsuki zoro kuina ゾロ 索隆')
add('sixis','east',63,16,34,133,'Sixis Island|希克西斯島|シクシス島','','Ace and Masked Deuce met while stranded on this deserted island, where they found the Flame-Flame Fruit.|艾斯與蒙面杜斯在這座荒島相遇，兩人在這裡發現了燒燒果實。|無人島に流れ着いたエースとマスクド・デュースが出会い、メラメラの実を見つけた島。','ace deuce 艾斯 西克西斯島 エース')
add('kumate','east',64,4,54,148,'Kumate Island|熊手島|クマテ島','','The Kumate Tribe lives here. Buggy’s crew encounters the islanders during the pirate captain’s cover story adventure.|熊手族居住在這座島上。巴其的扉頁連載中，海賊團的船員在此遇見島民。|クマテ族が暮らす島。バギーの冒険を描く扉絵連載で、バギー海賊団の船員たちが島民と出会う。','buggy 庫瑪特島 巴其 バギー')
add('ilusia','west',65,106,-36,187,'Ilusia Kingdom|伊路西亞王國|イリシア王国','','A West Blue kingdom represented by King Thalassa Lucas at a gathering of the world’s rulers.|這個西海王國曾由塔拉薩・魯卡斯國王代表，出席世界會議。|世界会議にタラッサ・ルーカス王が出席した、西の海の王国。','illusia ilisia 伊利西亞王國')
add('las-camp','west',66,211,-36,153,'Las Camp|拉斯坎普|ラスキャンプ','','A West Blue port where pirates caused an uproar after the Summit War at Marineford.|馬林福特頂上戰爭結束後，海賊曾在這座西海港鎮掀起騷動。|マリンフォード頂上戦争の後、海賊が騒ぎを起こした西の海の港町。','lascamp')
add('toroa','west',67,151,-55,160,'Toroa Island|托羅亞島|トロア島','','This West Blue island is the home of a musician named Byron, who plays the lyre.|這座西海島嶼是擅長彈奏里拉琴的音樂家拜倫的故鄉。|西の海に浮かぶ島。竪琴を奏でる音楽家バイロンの故郷。','byron')
add('briss','south',68,-97,-40,170,'Briss Kingdom|布里斯王國|ブリス王国','','The St. Briss set sail from this South Blue kingdom. The ship’s wreck later fell from the sky near the Straw Hats.|聖布里斯號從這個南海王國出航。多年後，殘骸從天而降，落在草帽一行人附近。|セントブリス号が出航した南の海の王国。後にその船の残骸が麦わらの一味の近くに空から降ってきた。','st briss bliss kingdom')
add('centaurea','south',69,-73,-49,150,'Centaurea|聖托雷亞|セントウレア','','The people of Centaurea won a rebellion with help from the Revolutionary Army. News of the victory spread beyond the South Blue.|聖托雷亞的居民在革命軍協助下贏得起義，勝利的消息傳遍了南海以外的地方。|革命軍の助けを受け、セントウレアの人々が反乱に勝利した。その知らせは南の海の外にも届いた。','centauria 革命軍')
add('sorbet','south',70,-42,-60,186,'Sorbet Kingdom|索爾貝王國|ソルベ王国','','A snowy South Blue kingdom tied to the lives of Kuma and Bonney. A small church stands in the southern part of the kingdom.|這個白雪覆蓋的南海王國與大熊及波妮的身世息息相關，王國南部有座小教堂。|くまとボニーにゆかりのある、南の海の雪深い王国。国の南部には小さな教会が建っている。','kuma bonney 大熊 波妮 索貝爾王國')
add('black-drum','south',71,-9,-51,177,'Black Drum Kingdom|黑暗磁鼓王國|悪ブラックドラム王国','','Wapol used the fortune he earned selling Wapometal to establish a new kingdom in the South Blue.|瓦波爾靠販賣瓦波合金累積財富，在南海建立了新的王國。|ワポルがワポメタルの販売で得た富をもとに、南の海に建てた新しい王国。','evil black drum wapol 瓦波爾 邪惡黑磁鼓王國 ブラックドラム')
add('karate','south',12,-94,-62,152,'Karate Island|空手道島|カラテ島','','An island known for martial arts. Jerry, a member of CP7 who rides the sea train, comes from here.|以武術聞名的島嶼。搭乘海上列車的 CP7 成員傑利來自這裡。|武術で知られる島。海列車に乗っていたCP7のジェリーの出身地。','jerry 空手島')
