export const venues = [
  { id: "turandot", title: "Турандот", area: "Москва", metro: "Пушкинская, Тверская", address: "Тверской бульвар, 26", intro: "Старинный особняк с барочными залами, двухэтажной ротондой и террасой на крыше с видом на Тверской бульвар.", accent: "Особняк и терраса", activity: "Караоке, мастер-класс по украшениям", parents: "Уточнить", end: "Встреча рассвета до 05:00", transfer: false, imgs: [16,19,21,24,14,26,28,12], video: "vGaT26F8RtA4", menu: "menuTurandot_2026.pdf" },
  { id: "nemchinovka-park", title: "Немчиновка-парк", area: "Москва и МО", metro: "Молодёжная", address: "2-я Запрудная улица, 36", intro: "Замок на закрытой территории с парком, каналами и своим Колизеем. В программе боулинг, мини-гольф и дискотека под открытым небом.", accent: "Замок и парк", activity: "Боулинг, караоке, мини-гольф", parents: "Уточнить", end: "Встреча рассвета до 05:00", transfer: true, imgs: [0,7,12,19,17,18,23], video: "vkKi5wJHbK1A", menu: "menuNemchinovka_2026.pdf" },
  { id: "kolizeyhall", title: "Колизей Холл", area: "Москва", metro: "ВДНХ", address: "проспект Мира, 109А", intro: "Особняк у ВДНХ с парадным фойе и большим залом-амфитеатром. Сцену видно из любой точки зала.", accent: "Зал-амфитеатр", activity: "Танцевальное шоу и флешмоб", parents: "Диджей и ведущий", end: "Встреча рассвета до 05:00", transfer: true, imgs: [3,5,6,2], video: "", menu: "" },
  { id: "symphony-hall", title: "Symphony Hall", area: "Московская область", metro: "Домодедовская", address: "Домодедово, д. Камкино, Овражный тупик, 2", intro: "Светлые парадные залы с колоннадами и скульптурами. Для родителей предусмотрен отдельный зал.", accent: "Парадные залы", activity: "Игровая зона, караоке, мастер-классы", parents: "Отдельный зал", end: "Рассвет и отъезд до 06:00", transfer: true, imgs: [1,6,5,2], video: "", menu: "" }
];
export const types = ["gold","night","story"] as const;
export type Theme = typeof types[number];
export const labels = { gold: "Золотая классика", night: "Вечерний свет", story: "До рассвета" };
export const tel = "+7 (916) 651-14-67";
export const max = "https://max.ru/u/f9LHodD0cOJ5Lpjf6QWguDrt0q25m8l0p0q1cN91yowpnfHFDs8fQuG5pvQ";
export const tg = "https://t.me/goldendreamsmoscow";
export const source = "https://www.goldendreams.ru";
export const review = "https://yandex.ru/maps/org/zolotyye_mechty/1927018722/reviews/";
export const photo = (v: typeof venues[number], index = 0) => "/photos/" + v.id + "-" + v.imgs[index] + ".webp";
export const archive = [
  [2026, "Немчиновка-парк", "26, 27 и 28 июня", "11375"],
  [2026, "Турандот", "26 июня", "11375"],
  [2025, "Немчиновка-парк", "28 и 29 июня", "11372"],
  [2025, "Турандот", "28 июня", "11372"],
  [2024, "Немчиновка-парк", "28, 29 и 30 июня", ""],
  [2024, "Крым terrace", "28 и 30 июня", ""],
  [2024, "Турандот", "28 июня", ""],
  [2023, "Немчиновка-парк", "23 июня и 1 июля", ""],
  [2023, "LOFT", "2 июля", ""]
] as const;

