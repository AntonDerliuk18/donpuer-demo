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

/* Параметри заварювання. Грами на 100 мл (класично), температура, промивки, базові проливи в секундах. */
window.DP_TEAS = {
  shu:    { label: 'Шу Пуер',         g: 6,   temp: '98–100 °C', rinse: { n: 2, s: 5 },  times: [10, 10, 15, 20, 30, 40], note: 'Шу любить окріп і дві швидкі промивки, щоб прибрати пил пресування і «розбудити» лист.' },
  shen:   { label: 'Шен Пуер',        g: 5.5, temp: '90–95 °C',  rinse: { n: 1, s: 3 },  times: [8, 10, 12, 15, 20, 30],  note: 'Молодий шен може гірчити: тримайте проливи короткими і не перегрівайте воду.' },
  oolong: { label: 'Улун',            g: 6,   temp: '93–95 °C',  rinse: { n: 1, s: 3 },  times: [15, 15, 20, 25, 30, 45], note: 'Скручений лист улуна розкривається на 2–3 проливі, саме тоді аромат найповніший.' },
  red:    { label: 'Червоний',        g: 4.5, temp: '90 °C',     rinse: { n: 1, s: 2 },  times: [10, 12, 15, 20, 25, 35], note: 'Червоний чай солодшає, якщо не передержувати перші проливи.' },
  green:  { label: 'Зелений / Білий', g: 4,   temp: '80–85 °C',  rinse: { n: 0, s: 0 },  times: [20, 25, 30, 40, 50, 60], note: 'Ніжний лист не промивають. Окріп «зварить» його, тож дайте воді охолонути.' },
};

window.DP_VESSELS = {
  g120: { label: 'Гайвань 120 мл', ml: 120, k: 1 },
  g150: { label: 'Гайвань 150 мл', ml: 150, k: 1 },
  t200: { label: 'Чайник 200 мл',  ml: 200, k: 1.25 },
  t300: { label: 'Чайник 300 мл',  ml: 300, k: 1.4 },
  c350: { label: 'Чашка / термос 350 мл', ml: 350, k: 1, long: true },
};

window.DP_STRENGTH = {
  soft:    { label: 'М’яко',    g: 0.8, t: 0.9 },
  classic: { label: 'Класично', g: 1,   t: 1 },
  strong:  { label: 'Міцно',    g: 1.2, t: 1.15 },
};
