import type { Region, Room } from './catalog';
/** Ideas only. Nothing here can be played yet, and the pages always say so. An idea that is made leaves this list.
 *  One per line: region, "!" when living traditions are involved and their people must be asked first, English | Chinese. */
export interface Idea { id: string; room: Room; region: Region; ask: boolean; en: string; zh: string }
const WHERE: Record<string, Region> = { ea: 'east-asia', sa: 'south-asia', se: 'southeast-asia', wa: 'west-asia-north-africa', af: 'sub-saharan-africa', eu: 'europe', ca: 'central-asia', am: 'americas', oc: 'oceania', gl: 'global' };
const RAW: Record<Room, string> = {
a: `eu - Lamplight on a cave wall | 洞壁上的灯火
se - Who left these hands in Sulawesi? | 苏拉威西的手印是谁留下的？
ea - Five shades of one black ink | 一块墨，五种颜色
ea - A branch of bamboo in twelve strokes | 十二笔画一枝竹
ea - A screen that folds a river | 折起一条河的屏风
ea - Minhwa tigers and magpies | 朝鲜民画里的老虎和喜鹊
wa - The missing corner of a Persian miniature | 波斯细密画缺了一角
wa - Burnishing paper with a stone | 用石头把纸磨光
sa - A Mughal painting workshop | 莫卧儿的画坊
sa - Fresco fragments from Ajanta | 阿旃陀壁画的碎片
sa ! Madhubani walls and borders | 马杜巴尼的墙画和花边
wa - Faces from the Fayum | 法尤姆的一张张面孔
eu - A Byzantine mosaic in raking light | 斜光下的拜占庭马赛克
eu - Laying gold in a manuscript | 给手抄本贴金
eu - One day of wet plaster | 湿灰泥只等一天
eu - How oil paint catches light | 油画怎么留住光
eu - Finding the vanishing point | 找到远处的消失点
eu - A room by a northern window | 朝北窗边的房间
eu - Cutting a wood engraving | 刻一幅木口版画
eu - Biting a copper plate | 让酸咬出一张铜版画
am - A mural for a public square | 给广场画一面墙
am - Colours of the Bonampak rooms | 博南帕克壁画的颜色
af ! Painted houses of southern Africa | 南部非洲的彩绘房子
af - Studio portrait, Bamako style of light | 巴马科照相馆里的光
oc ! Learning about country through painting | 从画里认识一片土地
eu - Rosemaling scrolls | 挪威的卷草彩绘
eu ! Painted eggs and their patterns | 彩蛋和它的花纹
eu - Dots that mix in the eye | 在眼睛里混色的小点
eu - The same haystack at four hours | 同一个草垛，四个时辰
eu - Seeing a guitar from every side | 从每一面看一把吉他
eu - Balancing three colours | 三种颜色怎么摆平
eu - Whiplash lines of Art Nouveau | 新艺术风格的长长曲线
gl - Sunbursts of Art Deco | 装饰艺术的放射光芒
gl - A pinhole makes a picture | 一个针孔，变出一张画
gl - Developing a photograph | 冲洗一张照片`,
b: `ea - Centering clay on a wheel | 在转盘上把泥放正
ea - Why porcelain rings | 瓷器敲起来为什么会响
ea - Thirty coats of lacquer | 刷三十遍漆
ea - Mending a bowl with gold | 用金子补一只碗
ea - One sheet, one crane | 一张纸，一只鹤
ea - Red paper for a window | 贴在窗上的红剪纸
ea - Cloisonné cell by cell | 景泰蓝，一格一格填
ea - Celadon with hidden cranes | 藏着仙鹤的青瓷
ea - Sashiko that makes cloth stronger | 让布更结实的刺子绣
ea - Reading a brocade | 看懂一块锦缎
sa - Block printing in Rajasthan | 拉贾斯坦的木版印花
sa - Kantha running stitch | 坎塔绣的平针
sa - Lost wax in Swamimalai | 斯瓦米马莱的失蜡铸铜
se - Wax before colour: batik | 先上蜡，再染色：蜡染
se - Ikat threads dyed before weaving | 织之前先染好的线：伊卡特
se - Casting a bronze drum | 铸一面铜鼓
wa - A bubble of glass at Sidon | 西顿吹出的玻璃泡
wa - Ottoman tulips and carnations | 奥斯曼的郁金香和康乃馨
wa - Hammering a brass tray | 敲出一个铜盘
wa ! Amazigh rug symbols | 阿马齐格地毯上的图案
wa - Bookbinding in Fez | 在非斯装订一本书
af ! A Benin bronze-caster’s order of work | 贝宁铸铜人的一道道工序
af ! Kente strips side by side | 肯特布，一条一条拼
af - Kuba cloth and broken symmetry | 库巴布，故意不对称
af ! Beads that say something | 会说话的珠子
af - Smelting iron in a clay furnace | 泥炉里炼铁
af - Baskets of the Lesotho highlands | 莱索托高原的篮子
ca - A suzani shared by four sisters | 四姐妹合绣的苏扎尼
ca - Felt from fleece to rug | 毛毡：从羊毛到毯子
ca - Knots per finger: a carpet | 地毯：一指宽打几个结
am ! Coiling a pot without a wheel | 不用转盘，盘一个陶罐
am ! Basket rims and star forms | 篮口的边和星星花样
am - Tupu pins and Andean silver | 安第斯的银别针
am ! Molas in reverse layers | 一层层反着剪的莫拉
am - A quilt from work clothes | 旧工作服拼成的被子
eu - Bobbin lace | 用线轴织花边
eu - A tapestry seen from behind | 从背面看挂毯
eu - Damascus and pattern-welded steel | 大马士革钢和花纹钢
eu - Why a violin needs its varnish | 小提琴为什么要上漆
oc ! Tapa cloth and the beater’s mark | 塔帕树皮布和木槌的印子
oc ! Weaving with harakeke | 用新西兰麻编织
gl - Tanning, folding, stitching leather | 鞣皮、折皮、缝皮`,
c: `eu - Moving a very large stone | 怎么搬动一块大石头
wa - How ramps might have worked | 金字塔的坡道可能是什么样
wa - Mud brick that breathes | 会呼吸的泥砖
wa - The turning stair of Samarra | 萨迈拉的螺旋塔
eu - Columns that lean to look straight | 歪一点，看着才直的柱子
eu - Concrete that hardens in seawater | 泡在海水里越来越硬的混凝土
eu - A dome on a square room | 方房子上放圆顶
eu - Flying buttresses | 飞扶壁
eu - Brunelleschi’s double shell | 布鲁内莱斯基的双层圆顶
wa - Muqarnas, one tier at a time | 蜂窝拱，一层一层来
wa - Windcatchers of Yazd | 亚兹德的风塔
sa - A stepwell to the water | 走下去打水的阶梯井
sa - Raising a temple tower | 造一座高高的庙塔
se - The galleries of Angkor | 吴哥的长廊
se - Houses on stilts | 站在木桩上的房子
ea - A roof that sheds a typhoon | 不怕台风的屋顶
ea - Borrowed scenery in Suzhou | 苏州园林的借景
ea - Stones and raked gravel | 石头和耙出来的砂纹
ea - Ondol: heat beneath the floor | 地板下的暖意：温突
ea - The great bridge at Zhaozhou | 赵州桥
ca - Raising a yurt before dark | 天黑前搭好一顶毡房
af - Replastering the mosque together | 全镇一起给清真寺抹泥
af - Lalibela, carved downward | 往下凿出来的拉利贝拉
af - Round houses and cool air | 圆房子为什么凉快
am - Inca stones that do not slip | 印加的石头为什么不滑
am ! A rope bridge renewed each year | 每年重编一次的绳桥
am ! A house of snow | 用雪盖的房子
am ! Cliff rooms facing winter sun | 朝着冬天太阳的崖屋
am - Terraces that make their own weather | 自己造天气的梯田
oc ! A meeting house and its meanings | 会堂和它的含义
eu - The iron bridge | 铁桥
gl - Hanging a bridge from two ropes | 两根绳子吊起一座桥
gl - Homes for five climates | 五种气候，五种家
eu - A square where people meet | 人们碰面的广场
gl - Glass walls and hot summers | 玻璃墙和热夏天
gl - A building that makes its own shade | 自己给自己遮阴的楼`,
d: `sa - The place that holds nothing: zero | 什么也没有的那一位：零
wa - Sixty minutes from Babylon | 巴比伦留下的六十分钟
ea - Counting rods and negative numbers | 算筹和负数
wa - Completing the square in Baghdad | 巴格达的配方法
wa - A dark room and an upside-down street | 暗房里倒过来的街道
eu - A prism on a sunny day | 晴天的一块三棱镜
eu - Two weights fall together | 两个重物一起落下
eu - Jupiter’s four small lights | 木星的四点小光
ea - A supernova written down in 1054 | 1054年记下的一颗超新星
wa - Finding latitude with an astrolabe | 用星盘量纬度
sa - Madhava’s long sums | 马德哈瓦的长长加法
am - Following Venus for eight years | 跟着金星走八年
gl - Why there are seasons | 为什么有四季
gl - The moon’s changing face | 月亮的脸为什么会变
eu - A handful of finches | 几只不一样的雀鸟
gl - Branches of one family tree | 一棵家谱上的枝条
eu - Reading layers in a cliff | 悬崖上的一层层石头
am - A fossil that changed its name | 改了名字的化石
gl - Cells through a drop of water | 一滴水里的细胞
eu - Sorting the elements | 给元素排队
eu - Current, coil and magnet | 电流、线圈和磁铁
eu - Who counts as average? | “平均”算的是谁？
gl - Heads, tails and patience | 抛硬币：正面、反面和耐心
gl - Sunflowers and spirals | 向日葵和螺旋
gl - Tiling a floor without repeating | 永不重复的地砖
eu - Seven bridges, one walk | 七座桥，只走一遍
gl - A code with one wrong letter | 错了一个字母的密码
eu - Notes for an engine: Ada Lovelace | 给一台机器写的笔记：艾达·洛夫莱斯
gl - Sorting as a dance | 排序像跳舞
gl - Listening for a planet | 听一颗行星的声音
sa - Light from a white dwarf | 白矮星的光
gl - How a vaccine teaches | 疫苗怎么教会身体
af - Fractals in a village plan | 村子布局里的分形
gl - Weighing the air | 给空气称重
eu - The pump, the map and the well | 水泵、地图和水井`,
e: `ea - A gentleman and an umbrella: ritual and care | 君子和一把伞：礼与关心
ea - The happiness of fish | 鱼快乐吗？
ea - The useless tree | 没有用的大树
sa - Two birds on one branch | 一根树枝上的两只鸟
sa - Six people and an elephant | 六个人摸象
sa - The chariot and the king | 马车和国王
eu - Is it better to be wronged? | 被人亏待，好过亏待别人吗？
eu - The cave with moving shadows | 洞里晃动的影子
eu - What is up to me? | 哪些事由得了我？
wa - The man who grew up alone on an island | 在岛上独自长大的人
wa - The floating person | 飘在半空的人
af - A person through other persons | 因为有别人，才有我
af - Proverbs that disagree | 互相打架的谚语
am ! What do we owe the river? | 我们欠这条河什么？
am ! The seventh generation | 替第七代人想一想
oc ! Belonging to a place | 属于一个地方
eu - A library of one’s own | 一间自己的书房
eu - The dignity of the unfinished | 没做完的东西也有尊严
eu - Dare to know | 敢于去知道
eu - A right for everyone, or for some? | 人人都有的权利，还是有些人才有？
eu - The waiter who is only a waiter | 只会当服务员的服务员
am - What difference would it make? | 那又有什么不一样？
gl - The lifeboat has no captain | 救生艇上没有船长
gl - Promises to the dead | 对去世的人许下的诺言
gl - Can a map be wrong and useful? | 地图可以画错又有用吗？
gl - When experts disagree | 专家们说法不一的时候
gl - What a machine cannot promise | 机器答应不了的事
gl - Is a copy enough? | 复制品就够了吗？
gl - Kindness to a stranger, five answers | 善待陌生人的五种答案
gl - How much is enough? | 多少才算够？`,
f: `ea - Bells tuned in ancient Hubei | 古代湖北的编钟
ea - The breath in a shakuhachi | 尺八里的呼吸
ea - Pansori’s long story | 盘索里的长长故事
ca - Two notes from one throat | 一个嗓子唱出两个音
ca - A horse-head fiddle crosses the steppe | 马头琴走过草原
sa - A drum that speaks in syllables | 会念音节的鼓
sa - A morning raga | 清晨的拉格
sa - Counting tala with the hand | 用手数塔拉
se - Interlocking gamelan parts | 甘美兰的互相交错
se - Bamboo that shakes a chord | 摇出和弦的竹子
wa - Oud frets that are not there | 乌德琴上没有的品
wa - The curving call of the ney | 奈伊笛弯弯的声音
af - Kora: twenty-one strings | 科拉琴的二十一根弦
af - Talking drum tones | 会说话的鼓
af ! Mbira and its buzzing shells | 姆比拉和嗡嗡响的贝壳
af - Hocketing horns | 你一声我一声的号角
eu - From neumes to notes | 从纽姆符到音符
eu - Four voices and one theme | 四个声部，一个主题
eu - Why an organ pipe is long | 管风琴的管子为什么那么长
eu - Hurdy-gurdy at a village dance | 村里舞会上的手摇琴
am - Call and response | 一人唱，众人和
am - Twelve bars of blues | 布鲁斯的十二小节
am - Trading fours | 四小节轮着来
am - Steel pans from oil drums | 油桶做成的钢鼓
am - Panpipes shared by two players | 两个人合吹的排箫
am - Son clave | 颂乐的响棒节奏
oc ! Songs that map a journey | 画出一条路的歌
gl - Seeing sound in sand | 在沙子上看见声音
gl - Seven ways to divide an octave | 把一个八度分开的七种办法
gl - Build an instrument from a kitchen | 用厨房的东西做乐器
gl - Lullabies in ten languages | 十种语言的摇篮曲
gl - The sound of a street that has gone | 一条消失的街的声音`,
g: `wa - A receipt in clay | 泥板上的一张收据
wa - Reading a cartouche | 读一读王名圈
wa - Three letters, many words | 三个字母，许多个词
wa - The pen that makes the line | 写出那条线的笔
wa - Twenty-two letters set sail | 二十二个字母出海去
ea - Characters for a new alphabet: Hangul | 一套新字母：谚文
ea - Movable type, clay and metal | 活字：泥的和金属的
ea - Kana from cursive brushwork | 从草书里来的假名
sa - The edicts of Ashoka | 阿育王的诏书
sa - Palm-leaf books | 贝叶书
sa - A frame inside a frame: the Panchatantra | 故事里套着故事：五卷书
se - Letters on a Javanese stone | 爪哇石头上的字
af - Ge’ez and its book covers | 吉兹文和它的书皮
af - A griot remembers | 说书人记得一切
af - The manuscripts of Timbuktu | 廷巴克图的手稿
af ! Nsibidi signs | 恩西比迪符号
am - Maya glyph blocks | 玛雅文字方块
am ! Sequoyah’s syllabary | 塞阔雅的音节表
eu - A singer who carried an epic | 一位歌者带着一部史诗
eu - Three actors, twelve masks | 三个演员，十二张面具
eu - A page of forty-two lines | 四十二行的一页
eu - Finding a scribe by his mistakes | 从抄错的字找到抄书人
eu - Fables with new endings | 换个结尾的寓言
wa - A thousand nights and one more | 一千零一夜，再加一夜
wa - Gilgamesh and the plant | 吉尔伽美什和仙草
ea - The monkey who would not sit still | 坐不住的猴子
ea - Seventeen syllables | 十七个音节的诗
ca - Forty heroes remembered by one singer | 一位歌手记得四十位英雄
oc ! Stories the reef can tell | 珊瑚礁会讲的故事
am ! Coyote is not here in summer | 郊狼夏天不在家
gl - Lost in five translations | 译了五遍，还剩什么
gl - Shelving a library | 给图书馆的书找位置
gl - The dot and the dash | 电报：一点和一划
gl - A story in only pictures | 只用图画讲故事`,
h: `ea - From rice seedling to bowl | 从秧苗到一碗饭
ea - One leaf, six teas | 一片叶子，六种茶
ea - Kimchi before winter | 入冬前腌泡菜
ea - A night market in Taipei | 台北的夜市
ea - Wrapping a gift in cloth | 用一块布包礼物
sa - Monsoon and the granary | 季风和粮仓
sa - Tiffin across Mumbai | 孟买的饭盒旅行
sa ! Kolam at the doorstep | 门口的科拉姆花样
se - Water shared by a subak | 苏巴克：大家分着用水
se - Fish sauce and patience | 鱼露和耐心
se - A floating market | 水上集市
wa - Coffee from cherry to cup | 咖啡：从果子到杯子
wa - Keeping ice in a desert | 沙漠里怎么存冰
wa - Bread and the shared oven | 面包和公用的炉子
wa - A souk by smell and sound | 靠鼻子和耳朵逛市集
af - Mancala: sowing and catching | 曼卡拉：播种和收子
af - Fermenting injera | 发酵英吉拉
af - Market day in Kumasi | 库马西的赶集日
eu - A kitchen without electricity | 没有电的厨房
eu - Cheese as saved milk | 奶酪：留得住的牛奶
eu - Wash day | 洗衣服的日子
eu - The last tram home | 最后一班电车
ca - Milk on the move | 走到哪里，奶带到哪里
ca - Tea on a train | 火车上的一杯茶
am - Corn, lime and tortillas | 玉米、石灰和玉米饼
am ! Three sisters in one field | 一块地里的三姐妹
am - Freeze-drying potatoes on a cold night | 寒夜里冻干土豆
am - Sunday in a barrio kitchen | 墨西哥街区厨房的星期天
oc ! An oven in the earth | 地里的烤炉
oc ! Reading a season in flowers | 看花知道季节
gl - String games around the world | 世界各地的翻花绳
gl - Hopscotch in ten countries | 十个国家的跳房子
gl - What was in the pockets? | 口袋里装过什么？
gl - A coat for this weather | 今天这天气穿什么外套
gl - Ways to carry a baby | 背娃娃的几种办法
gl - How a letter found its door | 一封信怎么找到家门`,
i: `ea - Silk from cocoon to caravan | 丝绸：从蚕茧到商队
ca - Samarkand’s paper mills | 撒马尔罕的造纸坊
ca - The stars of Ulugh Beg | 兀鲁伯的星星
ca - An interpreter at the border | 边境上的翻译
sa - Pepper in an Egyptian pyramid | 埃及金字塔里的胡椒
sa - Monsoon sailors | 跟着季风走的水手
se - Reading waves in the Moluccas | 在马鲁古看浪
se - A wreck full of bowls | 装满碗的沉船
wa - The house of translators in Baghdad | 巴格达的翻译馆
wa - Numbers travel west | 数字往西走
af - Dhows of the Swahili Coast | 斯瓦希里海岸的帆船
af - Salt for gold across the Sahara | 穿过撒哈拉：用盐换金子
af - Kilwa’s coral mosques | 基尔瓦的珊瑚清真寺
eu - Amber on the move | 一路走的琥珀
eu - Viking hoards with Arabic coins | 维京宝藏里的阿拉伯钱币
eu - Toledo: two readers and one pen | 托莱多：两人念，一支笔
eu - A letter by relay horse | 驿马送来的信
am - Roads of the Inca runners | 印加信使跑的路
am - Feathers over the mountains | 翻山越岭的羽毛
am - Tomatoes meet noodles | 番茄遇上面条
oc ! Outrigger settlers of the Pacific | 驾着边架艇去安家
oc - A plant that names its sailors | 说得出水手是谁的植物
gl - Migration in a family’s names | 姓氏里的迁徙
gl - Words that travelled | 走遍世界的词
gl - A cable under the sea | 海底的一根电缆
gl - Bouncing a voice off the moon | 让声音从月亮弹回来
gl - How a web page arrives | 一个网页是怎么来的
gl - Forced journeys and what survived | 被迫上路的人，留下了什么
gl - The universities and their wandering students | 大学和四处求学的学生
gl - Scientists on both sides of a war | 战争两边的科学家
gl - The smallpox campaign | 消灭天花
gl - The seed vault network | 种子库的网络`,
j: `gl - Bringing back a mangrove | 把红树林种回来
gl - A wolf returns to a valley | 一只狼回到山谷
gl - Wind farm and birds | 风车和鸟
gl - Heat from beneath a street | 从街道底下取暖
gl - A city that soaks up rain | 会喝雨水的城市
gl - Fifteen minutes from home | 离家十五分钟
gl - A robot that asks before it helps | 先问一声再帮忙的机器人
gl - The advisor who was a machine | 当顾问的是一台机器
gl - Teaching a computer with bad examples | 用坏例子教电脑
gl - A garden in orbit | 轨道上的菜园
gl - Living on lunar time | 按月亮的时间过日子
gl - Mars: water first | 去火星，先找水
gl - A chair that becomes another chair | 一把椅子变成另一把椅子
gl - Following a bottle | 跟着一个瓶子走
gl - Mend, share, borrow or buy | 补一补、借一借，还是买新的
gl - Corridors for elephants | 大象的走廊
gl - Coral nurseries | 珊瑚的育苗场
gl - Trains, bicycles and a quiet road | 火车、自行车和安静的路
gl - Who should own a digital voice? | 一段数字嗓音归谁？
gl - A school without grades | 不打分数的学校
gl - A teacher in every pocket | 每个口袋里一位老师
gl - Preserving a language | 留住一种语言
gl - A message for ten thousand years | 写给一万年后的话
gl - Your museum in 2126 | 2126年，您的博物馆
gl - Farming the sea gently | 温柔地种海
gl - A battery made of a hill | 一座山当电池
gl - A door handle for everyone | 人人都好用的门把手
gl - The last person who remembers | 最后一个记得的人`,
};
const code = (s: string) => [...s].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381).toString(36);
export const ideas: Idea[] = (Object.keys(RAW) as Room[]).flatMap(room => RAW[room].split('\n').map(l => { const m = l.match(/^(\w\w) ([!-]) (.+) \| (.+)$/)!; return { id: code(m[3]), room, region: WHERE[m[1]], ask: m[2] === '!', en: m[3], zh: m[4] }; }));
export const idea = (id: string) => ideas.find(x => x.id === id);
