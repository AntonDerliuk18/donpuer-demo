/* Реальні позиції з каталогу donpuer.com (ціни станом на 02.12.2026) */
const IMG = (path, w = 500) =>
  `https://adm.donpuer.com/imagepreset?src=${encodeURIComponent('https://adm.donpuer.com/storage/' + path)}&w=${w}&q=70&fit=crop&fm=webp`;
const SITE = 'https://donpuer.com';

window.DP_PRODUCTS = [
  {
    id: 'daxueshan', kind: 'shu',
    name: 'Шу Пуер "Daxueshan" 357 грам 2009 рік',
    price: 1310, weight: '357 г', url: SITE + '/shu-puer-daxueshan-357-hram-2009-rik',
    img: IMG('f91cad54-b071-4d80-bca7-3edba9db65c4/DSC_7228-2.jpg'),
    taste: 'Тютюновий, глибокий', effect: 'Бадьорить, концентрує',
    tags: ['bold', 'coffee', 'shu', 'collector'],
  },
  {
    id: 'mengku', kind: 'shu',
    name: 'Шу Пуер "Mengku big tree" 357 грам 2011 рік',
    price: 1485, weight: '357 г', url: SITE + '/shu-puer-mengku-big-tree-357-hram-2011-rik',
    img: IMG('0cbe697d-51d4-42bf-a1b7-3bb7a901a638/DSC_7230-2.jpg'),
    taste: 'Шоколадний, щільний', effect: 'Бадьорить, концентрує',
    tags: ['bold', 'coffee', 'shu', 'gift'],
  },
  {
    id: 'simeyne', kind: 'shu',
    name: 'Шу Пуер "Сімейне ремесло" 357 грам 2008 рік',
    price: 875, weight: '357 г', url: SITE + '/shu-puer-simeyne-remeslo-357-hram-2008-rik',
    img: IMG('c6412fbe-be42-4281-bf12-671d056d5989/DSC_7775.jpg'),
    taste: 'Дерев’яний, м’який', effect: 'Бадьорить, концентрує',
    tags: ['shu', 'beginner', 'gift', 'soft', 'coffee'],
  },
  {
    id: 'chunshan', kind: 'shen',
    name: 'Шен Пуер "Чунь Шань" 357 грам 2013 рік',
    price: 875, weight: '357 г', url: SITE + '/shen-puer-chun-shan-357-hram-2013-rik',
    img: IMG('772deff0-1715-499b-8220-3ce012e4f89b/dsc-1046.jpg'),
    taste: 'Грушевий, світлий', effect: 'Бадьорить, концентрує',
    tags: ['shen', 'gift', 'bold'],
  },
  {
    id: 'jinjunmei', kind: 'red',
    name: 'Червоний чай Цзінь Цзюнь Мей "Золоті бруньки" 50 грам',
    price: 275, weight: '50 г', url: SITE + '/chervonyy-chay-dzyn-dzun-mey-zoloti-brunky-50-hram',
    img: IMG('a666a171-a380-4214-8e85-2c51a0e0b96b/DSC_8793.jpg'),
    taste: 'Карамельний, медовий', effect: 'Зігріває',
    tags: ['red', 'soft', 'sweet', 'evening', 'beginner'],
  },
  {
    id: 'baihao', kind: 'white',
    name: 'Білий чай "Байхао Інь Чжень" 50 грам',
    price: 480, weight: '50 г', url: SITE + '/bilyy-chay-baykhao-in-chzen-50-hram',
    img: IMG('8c089855-4892-4741-b327-cec6ac83c15d/DSC_2395-2.jpg'),
    taste: 'Квітковий, ніжний', effect: 'Заспокоює, освіжає',
    tags: ['white', 'soft', 'evening', 'calm', 'gift'],
  },
  {
    id: 'tieguanyin', kind: 'oolong',
    name: 'Те Гуань Інь "Тайвань Органік" 50 грам',
    price: 360, weight: '50 г', url: SITE + '/te-huan-in-tayvan-orhanik-50-hram',
    img: IMG('01a04d9c-5e87-71c9-b83d-306e74ac61ec/dsc-3607.jpg'),
    taste: 'Трав’яний, свіжий', effect: 'Концентрує, заспокоює',
    tags: ['oolong', 'beginner', 'calm', 'soft'],
  },
  {
    id: 'dahongpao', kind: 'oolong',
    name: 'Да Хун Пао "Лан Хоа" 50 грам',
    price: 360, weight: '50 г', url: SITE + '/da-khun-pao-lan-khoa-50-hram',
    img: IMG('3df6f156-4a51-471b-8243-ea458f208889/y50macro1.jpg'),
    taste: 'Димний, підсмажений', effect: 'Концентрує, бадьорить',
    tags: ['oolong', 'bold', 'coffee'],
  },
  {
    id: 'alishan', kind: 'oolong',
    name: 'Світлий улун Дун Дін "Чінсінь" Алішань 50 грам',
    price: 985, weight: '50 г', url: SITE + '/svitlyy-ulun-dun-din-chinsin-alishan-50-hram',
    img: IMG('597c58dd-9ed9-4c79-99cb-47e5332a4d3b/GB07.jpg'),
    taste: 'Квітковий, вершковий', effect: 'Концентрує, заспокоює',
    tags: ['oolong', 'gift', 'soft', 'calm'],
  },
  {
    id: 'maojian', kind: 'green',
    name: 'Зелений чай "Мао Цзянь" 50 грам',
    price: 240, weight: '50 г', url: SITE + '/zelenyy-chay-mao-tszian-50-hram',
    img: IMG('01a04d8e-c63c-7115-a409-01cfd119fb0c/g2.jpg'),
    taste: 'Медовий, насіння', effect: 'Концентрує',
    tags: ['green', 'beginner', 'fresh'],
  },
  {
    id: 'gaiwan', kind: 'ware',
    name: 'Гайвань скляна 120 мл',
    price: 710, weight: '120 мл', url: SITE + '/hayvan-skliana-120-ml',
    img: IMG('d9a86f83-00ea-452a-9425-b9ba16972206/pl01.jpg'),
    taste: 'Скло: видно, як розкривається лист', effect: 'Для щоденних проливів',
    tags: ['ware', 'beginner', 'gift'],
  },
  {
    id: 'tipod', kind: 'ware',
    name: 'Заварник для чаю Тіпод Kamjove TP-160 500 мл',
    price: 895, weight: '500 мл', url: SITE + '/zavarnyk-dlia-chaiu-tipod-kamjove-tp-160-500-ml',
    img: IMG('cc9ebe28-b31a-4911-8083-49dc715083ad/tp05.jpg'),
    taste: 'Пролив однією кнопкою', effect: 'Для офісу й новачків',
    tags: ['ware', 'beginner', 'gift', 'office'],
  },
  {
    id: 'piala', kind: 'ware',
    name: 'Порцелянова ретро піала "Річковий дракон Ділун" 80 мл',
    price: 325, weight: '80 мл', url: SITE + '/portselianova-retro-piala-richkovyy-drakon-dilun-80-ml',
    img: IMG('60818f35-b829-450b-be03-e08a603d8e9f/DSC_6721-2pl12.jpg'),
    taste: 'Тонка порцеляна', effect: 'Приємна дрібниця в подарунок',
    tags: ['ware', 'gift'],
  },
  {
    id: 'xishi', kind: 'ware',
    name: 'Чайник ісинський Сі Ши 210 мл',
    price: 2690, weight: '210 мл', url: SITE + '/chaynyk-isynskyy-si-shy-210-ml',
    img: IMG('01a228bd-237a-708c-b4ad-83e95f1949b6/dsc-3472.jpg'),
    taste: 'Ісинська глина', effect: 'Для улунів і пуерів',
    tags: ['ware', 'collector', 'gift'],
  },
  {
    id: 'bulanshan', kind: 'shu',
    name: 'Набір шу пуерів "Характери Буланшань" 2×357 грам',
    price: 1395, weight: '2×357 г', url: SITE + '/nabir-shu-pueriv-kharaktery-bulanshan-2357-hram',
    img: 'https://adm.donpuer.com/imagepreset?preset=og_image&src=' + encodeURIComponent('https://adm.donpuer.com/storage/01a1d474-0e82-7077-864d-413eb2cfb3ee/img-0856.JPG'),
    taste: 'Два характери одного регіону', effect: 'Набір для дегустації',
    tags: ['shu', 'gift', 'collector'],
  },
];

/* Параметри заварювання звірені з блоком «Спосіб заварювання» на картках donpuer.com (02.12.2026):
   shu  — Сімейне ремесло, Daxueshan: 90–95 °C, 6–8 г, двічі сполоснути по 5 с, проливи 1,5–2 хв, 4–5 проливів; настоювання 500 мл / 7 хв
   shen — Чунь Шань: 80–85 °C, 4–6 г, двічі по 5 с, проливи 30 с – 1 хв, 4–5 проливів; настоювання 500 мл / 4–5 хв
   oolong — Те Гуань Інь 70–80 °C 4–5 г, Да Хун Пао 80–85 °C 5 г: проливи 1–1,5 хв, 4 проливи; настоювання 500 мл / 5–7 хв
   red  — Золоті бруньки: 85–95 °C, 5–6 г, проливи 1,5–2 хв, 4–5 проливів; настоювання 500 мл / 5–6 хв
   green/white — Мао Цзянь 60–80 °C 4 г, Байхао Інь Чжень 70–80 °C 5 г: 3–4 проливи; настоювання 500 мл / 3–7 хв
   «Проливи N хв» на сайті — це сумарний час усіх проливів, тому окремі проливи тут короткі і в сумі дають цей час.
   Грами на сайті — на гайвань ~150 мл (пролив) і на 500 мл (настоювання). М’яко / Класично / Міцно = нижня межа / середина / верхня межа діапазону. */
window.DP_TEAS = {
  shu: {
    label: 'Шу Пуер', short: 'шу', temp: '90–95 °C', tempSub: 'гарячий, не крутий окріп',
    g: [6, 7, 8], gInf: [6, 7, 8], rinse: { n: 2, s: 5 },
    times: [10, 15, 20, 25, 30], total: '1,5–2 хв', inf: 7,
    note: 'Двічі сполосніть лист по 5 секунд і злийте. Далі 5 проливів, які разом займають 1,5–2 хвилини.',
  },
  shen: {
    label: 'Шен Пуер', short: 'шен', temp: '80–85 °C', tempSub: 'дайте окропу охолонути 3–4 хв',
    g: [4, 5, 6], gInf: [4, 5, 6], rinse: { n: 2, s: 5 },
    times: [5, 8, 10, 12, 15], total: '30 с – 1 хв', inf: 4.5,
    note: 'Шен заварюють м’якшою водою і дуже короткими проливами, тоді він солодкий, без гіркоти.',
  },
  oolong: {
    label: 'Улун', short: 'улун', temp: '70–85 °C', tempSub: 'світлий 70–80, темний 80–85',
    g: [4, 4.5, 5], gInf: [4, 4.5, 5], rinse: { n: 1, s: 5 },
    times: [15, 20, 20, 25], total: '1–1,5 хв', inf: 6,
    note: 'Світлий улун (Те Гуань Інь) любить 70–80 °C, темний (Да Хун Пао) 80–85 °C. Чотири проливи, разом 1–1,5 хвилини.',
  },
  red: {
    label: 'Червоний', short: 'червоний чай', temp: '85–95 °C', tempSub: 'майже окріп',
    g: [5, 5.5, 6], gInf: [5, 5.5, 6], rinse: { n: 1, s: 5 },
    times: [10, 15, 20, 25, 30], total: '1,5–2 хв', inf: 5.5,
    note: 'Червоний чай витримує гарячу воду. П’ять проливів, разом 1,5–2 хвилини, і він стає тільки солодшим.',
  },
  green: {
    label: 'Зелений / Білий', short: 'зелений чи білий чай', temp: '60–80 °C', tempSub: 'зелений 60–80, білий 70–80',
    g: [4, 4.5, 5], gInf: [4, 4.5, 5], rinse: { n: 1, s: 5 },
    times: [10, 15, 20, 25], total: '30 с – 2 хв', inf: 4,
    note: 'Ніжний лист боїться окропу. Тримайте воду 60–80 °C і зливайте швидко.',
  },
};

window.DP_VESSELS = {
  g120: { label: 'Гайвань 120 мл', in: 'у гайвані 120 мл', ml: 120, type: 'gaiwan' },
  g150: { label: 'Гайвань 150 мл', in: 'у гайвані 150 мл', ml: 150, type: 'gaiwan' },
  t200: { label: 'Чайник 200 мл',  in: 'у чайнику 200 мл', ml: 200, type: 'pot' },
  t300: { label: 'Чайник 300 мл',  in: 'у чайнику 300 мл', ml: 300, type: 'pot' },
  c350: { label: 'Чашка / термос 350 мл', in: 'у чашці чи термосі 350 мл', ml: 350, type: 'long' },
};

window.DP_STRENGTH = {
  soft:    { label: 'М’яко',    i: 0 },
  classic: { label: 'Класично', i: 1 },
  strong:  { label: 'Міцно',    i: 2 },
};
