/** The menu as it stands on chedi.ee and in the printed menu. Prices in euros. Change a dish here and both languages follow. */
export type Dish = { zh: string; et: string; en: string; price: number; photo?: string };
export type Group = { id: string; zh: string; et: string; en: string; dishes: Dish[] };
export const menu: Group[] = [
  { id: 'eelroad', zh: '開胃菜', et: 'Eelroad', en: 'Small eat', dishes: [
    { zh: '双式点心拼', et: 'Dim sum’i valik kreveti-bambuse ja kreveti-kammkarbitäidisega', en: 'Dim sum platter with prawn-bamboo and prawn-scallop filling', price: 15, photo: 'dimsum' },
    { zh: '双式点心拼(斋)', et: 'Dim sum’i valik seente ja köögiviljadega', en: 'Dim sum platter with mushrooms and vegetables', price: 13 },
    { zh: '蜜汁鹿肉酥', et: 'Küpsetatud hirveliha dim sum’id', en: 'Baked venison puff', price: 13 },
    { zh: '柚子松子素鸡沙律', et: 'Taimetoitlaste „kana“ salat seedermänniseemnete ja pomeliga', en: 'Vegetarian “chicken” salad with pine nuts and pomelo', price: 18 },
    { zh: '泰式沙律律鱼', et: 'Taipärane salat värske tuunikalaga', en: 'Thai style fresh tuna salad', price: 20 },
    { zh: '南洋风金枪鱼刺身', et: 'Tuunikala sashimi Nanyang kastmega', en: 'Tuna sashimi with Nanyang sauce', price: 15 },
    { zh: '青柠汁金枪鱼莎莎', et: 'Tuunikala salsa laimikastmega', en: 'Tuna salsa with lime sauce', price: 14 },
    { zh: '姜葱汁八爪鱼', et: 'Kaheksajalg ingveri ja rohelise sibula kastmega', en: 'Octopus with ginger and green onion sauce', price: 18 },
    { zh: '金丝奶香鲜鱿', et: 'Õrnalt frititud kalmaar tšilli ja karrilehtedega', en: 'Golden fried squid with chilli and curry leaves', price: 22 },
    { zh: '日式芥末脆蝦', et: 'Krõbedad wasabi-krevetid Kreeka pähklitega', en: 'Crispy wasabi prawns with walnuts', price: 16 },
    { zh: '沙律香酥鸭', et: 'Krõbe pardilihasalat seedermänniseemnete ja šalottsibulaga', en: 'Crispy duck salad with pine nuts and shallot', price: 22 },
    { zh: '茶香薰乳骨', et: 'Jasmiiniteega suitsutatud searibi', en: 'Jasmine tea smoked pork ribs', price: 22, photo: 'ribi' },
  ] },
  { id: 'supid', zh: '湯類', et: 'Supid', en: 'Soups', dishes: [
    { zh: '辣湯', et: 'Teravhapu supp kanaliha, shiitake ja pomeliga', en: 'Hot and sour soup with chicken, shiitake and pomelo', price: 11 },
    { zh: '黃燜鱸魚湯', et: 'Tšiili meriahvena supp', en: 'Chilean seabass soup', price: 11 },
  ] },
  { id: 'kala', zh: '海鮮類', et: 'Kala ja mereannid', en: 'Fish and seafood', dishes: [
    { zh: '咖哩汁蝦球', et: 'Krevetisabad vürtsikas karrikastmes vesikastani, tšilli ja mandlitega', en: 'Prawns in spicy curry sauce with water chestnut, chilli and almonds', price: 27, photo: 'karri' },
    { zh: '四川比木魚', et: 'Paltus Szechuan pipra ja tšilliga', en: 'Halibut with Szechuan pepper and chilli', price: 25 },
    { zh: '台式三杯鱸魚', et: 'Taiwani stiilis koha San Bei kastmes', en: 'Taiwanese style pike perch in San Bei sauce', price: 29 },
    { zh: '蜜汁焗鲈鱼', et: 'Grillitud Tšiili meriahven Hiina meega', en: 'Grilled Chilean seabass in Chinese honey', price: 49 },
  ] },
  { id: 'liha', zh: '肉類和雞類', et: 'Liha ja linnuliha', en: 'Meat and poultry', dishes: [
    { zh: '茶香薰脆皮鸡', et: 'Jasmiiniga küpsetatud kana', en: 'Jasmine roast chicken', price: 17 },
    { zh: '腰果宫保鸡丁', et: 'Vürtsikas kanaliha India pähklitega', en: 'Spicy chicken with cashew nuts', price: 17, photo: 'kana' },
    { zh: '特制香酥鴨', et: 'Krõbe part pannkookidega', en: 'Crispy aromatic duck with pancakes', price: 18 },
    { zh: '挂炉琵琶鸭', et: 'Pi Pa part', en: 'Pi Pa duck', price: 24 },
    { zh: '酱爆鴨片', et: 'Röstitud part Szechuan pipra kastmes', en: 'Roast duck with Szechuan pepper sauce', price: 19, photo: 'part' },
    { zh: '蜜汁芝麻炒肉柳', et: 'Meega küpsetatud sealiha seesamiseemnetega', en: 'Honey pork with sesame', price: 18 },
    { zh: '蒜子黑椒牛仔粒', et: 'Veiseliha, musta pipra ja Merlot’ga stir-fry', en: 'Stir-fry black pepper rib-eye beef with Merlot', price: 29 },
    { zh: '蒙古酱鹿肉', et: 'Mongoolia stiilis stir-fry hirvelihaga', en: 'Stir-fry Mongolian style venison', price: 33 },
  ] },
  { id: 'koogiviljad', zh: '蔬菜類', et: 'Köögiviljad', en: 'Vegetables', dishes: [
    { zh: '清炒爽菜', et: 'Vesikastani, suhkruherne ja musta seene stir-fry', en: 'Stir-fry water chestnut, sugar snap and cloud ear', price: 16 },
    { zh: '罗汉斋', et: 'Stir-fry köögiviljad krõbeda lootosjuurega', en: 'Stir-fry vegetables with mock abalone and crispy lotus root', price: 15, photo: 'lootos' },
    { zh: '黑椒莲藕百合炒露露笋', et: 'Lootosjuure, spargli ja musta pipraga stir-fry', en: 'Stir-fry lotus root and asparagus in black pepper', price: 21 },
    { zh: '咖哩麻婆豆腐', et: 'Chedi tofu karrikastmes', en: 'Chedi’s tofu in curry sauce', price: 14 },
    { zh: '黑椒素鸡炒甜豆', et: 'Taimetoitlaste „kana“ ja musta pipraga stir-fry', en: 'Vegetarian chicken stir-fry with black pepper', price: 17 },
  ] },
  { id: 'magustoidud', zh: '甜點', et: 'Dessert', en: 'Desserts', dishes: [
    { zh: '劉沙寶', et: 'Liu Sha Bao', en: 'Liu Sha Bao', price: 7 },
    { zh: '巧克力熔岩蛋糕与香草冰淇淋和黑加仑果酱', et: 'Šokolaadi-halvaakook vanillijäätise ja mustasõstramoosiga', en: 'Chocolate halva cake with vanilla ice cream and blackcurrant jam', price: 9 },
    { zh: '混合水果和浆果与香槟果冻和薄荷泡沫', et: 'Puuvilja-marjadessert šampanjaželee ja piparmündivahuga', en: 'Mixed fruit and berries with Champagne jelly and peppermint foam', price: 12 },
    { zh: '白巧克力慕斯配百香果奶油和椰子', et: 'Valge šokolaadi mousse granadillikreemi ja kookosega', en: 'White chocolate mousse with passion fruit cream and coconut', price: 9 },
    { zh: '血橙或芒果雪芭', et: 'Veriapelsini- või mangosorbree', en: 'Blood orange or mango sorbet', price: 3 },
    { zh: '焦糖挞', et: 'Karamellitartalett', en: 'Caramel tartlet', price: 6 },
  ] },
];
/** The dishes on the turning table, in the order they pass. */
export const table = ['dimsum', 'karri', 'part', 'lootos', 'kana', 'ribi'].map((p) => { const g = menu.find((x) => x.dishes.some((d) => d.photo === p))!; return { ...g.dishes.find((d) => d.photo === p)!, photo: p, group: g }; });
