import type { Lang } from '../core/store';
export interface SceneWords { title: string; start: string; asks: string[] }
type Pack = { scenes: Record<string, SceneWords>; items: Record<string, string>; openers: string[] };
const ids = 'radio transistor record cassette cd speaker tv tvcolour tvflat photo oil lamp led phone mobile smart fan sewing computer teapot bowl chopsticks bread pan spice fruit jar glass thermos cake satchel slate pencils book abacus calculator marbles rope ball kite sandwich house flats tree school shop river bridge stop field dog worship sweets soap newspaper bottle tin rice battery comic icecream'.split(' ');
const name = (l: string) => Object.fromEntries(l.split('|').map((x, i) => [ids[i], x]));
export const sceneWords: Record<Lang, Pack> = {
  en: {
    scenes: {
      room: { title: 'The living room', start: 'Choose the years. Then tap the things that really stood there.', asks: ['Which sound meant home?', 'Who sat where?', 'Which of these arrived one day and changed the room?'] },
      table: { title: 'The family table', start: 'Lay the table of a meal you remember.', asks: ['Who cooked, and who was always late?', 'What did it smell like?', 'Was there a dish that meant a special day?'] },
      satchel: { title: 'The school bag', start: 'What went to school with you? Pack the bag.', asks: ['What was hidden at the bottom?', 'Who walked with you?', 'Is there a teacher you still think of?'] },
      way: { title: 'The way home', start: 'Put down what you passed, one after the other. The path follows you.', asks: ['Which part of the way did you like best?', 'Was there a place you were not supposed to go?', 'What stands there now?'] },
      shop: { title: 'The corner shop', start: 'Fill the shelves of a shop you knew.', asks: ['What did you ask for first?', 'Who stood behind the counter?', 'What did it cost, and who paid?'] },
      letter: { title: 'A letter', start: 'To a friend from long ago, a grandchild, or yourself at ten.', asks: ['Would you like to read it aloud?'] },
    },
    items: name('the radio|the transistor radio|the record player|the cassette player|the compact disc|the wireless speaker|the television on legs|the colour television|the flat television|the framed photograph|the oil lamp|the lamp|the desk light|the telephone|the mobile phone|the smartphone|the electric fan|the sewing machine|the computer|the teapot|the bowl of rice|the chopsticks|the bread|the pan|the spice tin|the fruit|the jar of preserves|the glass of tea|the flask|the birthday cake|the school bag|the writing slate|the pencil case|the book|the abacus|the calculator|the marbles|the skipping rope|the ball|the kite|the lunch box|the house|the block of flats|the tree|the school|the shop|the river|the bridge|the bus stop|the field|the dog|the place of worship|the jar of sweets|the soap|the newspaper|the bottle|the tin|the sack of rice|the batteries|the comic|the ice cream'),
    openers: ['I have never told you that…', 'I would like you to know…', 'I still remember the day when…', 'What I hope for you is…'],
  },
  zh: {
    scenes: {
      room: { title: '从前的客厅', start: '先选年代，再点出当年家里真有的东西。', asks: ['听到哪种声音，就知道到家了？', '谁坐在哪个位置？', '哪一样东西搬进来，全家都高兴坏了？'] },
      table: { title: '一家人的饭桌', start: '把您记得的一顿饭摆出来。', asks: ['谁做饭？谁总是最后一个上桌？', '那是什么味道？', '哪道菜一上桌，就知道今天是好日子？'] },
      satchel: { title: '上学的书包', start: '那时候书包里装着什么？装进去。', asks: ['书包最底下藏着什么？', '谁和您一起走路上学？', '哪位老师，您到现在还记得？'] },
      way: { title: '回家的路', start: '一路上经过什么，就按顺序放下去。路会跟着您走。', asks: ['哪一段路，您最喜欢？', '有没有大人不让去的地方？', '那里现在变成什么了？'] },
      shop: { title: '街角的小店', start: '把您熟悉的那家小店摆满。', asks: ['一进门，您先要什么？', '柜台后面站着谁？', '那时候多少钱？谁付的钱？'] },
      letter: { title: '一封信', start: '写给老朋友、孙辈，或者十岁的自己。', asks: ['想不想亲口念给他听？'] },
    },
    items: name('收音机|半导体收音机|唱机|录音机|光盘|无线音箱|带脚的电视机|彩色电视机|平板电视|镜框里的照片|煤油灯|台灯|护眼灯|电话机|手机|智能手机|电风扇|缝纫机|电脑|茶壶|一碗米饭|筷子|面包|锅|调料盒|水果|腌菜罐子|一杯茶|暖水壶|生日蛋糕|书包|写字石板|铅笔盒|书|算盘|计算器|玻璃弹珠|跳绳|球|风筝|饭盒|房子|楼房|大树|学校|商店|小河|桥|公共汽车站|田地|狗|庙或教堂|糖果罐|肥皂|报纸|瓶子|罐头|一袋米|电池|小人书|冰淇淋'),
    openers: ['有件事我一直没告诉你……', '我想让你知道……', '我还记得那一天……', '我希望你……'],
  },
};
