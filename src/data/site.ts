import type { Hours, Lang } from './hours';
export type { Lang };
/** Facts from chedi.ee. Weekly hours run Monday to Sunday. */
export const hours: Hours = {
  weekly: [null, ['12:00', '23:00'], ['12:00', '23:00'], ['12:00', '23:00'], ['12:00', '00:00'], ['12:00', '00:00'], null],
  /* Holidays go here, for example { from: '2027-02-24', to: '2027-02-24', closed: true } */
  specials: [],
  closures: [],
};
/** Days when the live sign does not promise anything, because the hours have not been confirmed. */
export const unsure = ['2026-12-31', '2027-01-01'];
export const facts = {
  street: 'Sulevimägi 1', postal: '10123', city: 'Tallinn', phone: '(+372) 646 1676', tel: '+3726461676', email: 'info@chedi.ee', lat: 59.440368, lon: 24.748098,
  book: { et: 'https://book.dinnerbooking.com/ee/et-EE/book/index/475/2', en: 'https://book.dinnerbooking.com/ee/en-US/book/index/475/2' },
  route: 'https://www.google.com/maps/dir/?api=1&destination=Restoran+Chedi%2C+Sulevim%C3%A4gi+1%2C+10123+Tallinn',
  instagram: 'https://www.instagram.com/chedirestaurant/', facebook: 'https://www.facebook.com/chedirestaurant/', tripadvisor: 'https://www.tripadvisor.com/Restaurant_Review-g274958-d1551541-Reviews-Chedi-Tallinn_Harju_County.html',
};
export const paths = { home: { et: '/', en: '/en/' }, menu: { et: '/menuu/', en: '/en/menu/' } };
export const copy = {
  et: {
    title: 'Restoran Chedi | Kaug-Ida maitsed Tallinna vanalinnas', titleMenu: 'Menüü | Restoran Chedi', desc: 'Chedi on Kaug-Ida fine dining restoran Tallinna vanalinnas, aadressil Sulevimägi 1. Dim sum, part, mereannid ja laud kirsiõite all.', descMenu: 'Chedi menüü: eelroad, supid, kala ja mereannid, liha ja linnuliha, köögiviljad ning dessert koos hindadega.',
    nav: { menu: 'Menüü', room: 'Saal', place: 'Asukoht', open: 'Ava menüü', close: 'Sulge', other: 'EN', otherLong: 'In English', skip: 'Otse sisu juurde', home: 'Chedi avaleht' },
    book: 'Reserveeri laud', seeMenu: 'Vaata menüüd',
    hero: { h: ['Kirsiõite', 'all'], p: 'Kaug-Ida maitsed Tallinna vanalinnas' },
    idea: { h: 'Meie menüüs ei ole juhuslikkust', a: 'Iga detail on läbi töötatud, et saavutada tasakaal autentsete aasiapäraste maitsete, parima võimaliku tooraine ja tänapäevaste toiduvalmistamistehnikate vahel.', b: 'Malaisia päritolu peakokk Kok Mang Lee jagab oma kogemusi ja nägemust modernsest Aasia köögist. Chedi eesmärgiks on pakkuda täiuslikku elamust.' },
    table: { h: 'Keerake lauda', prev: 'Eelmine roog', next: 'Järgmine roog' },
    room: { h: 'Saal', p: 'Chedi restoran kutsub teid veetma meeldejäävaid hetki hea toidu ja kauni atmosfääri seltsis.' },
    menu: { h: 'Menüü', dishes: (n: number) => `${n} rooga`, note: 'Hinnad on eurodes.', jump: 'Menüü osad' },
    reserve: { h: 'Laua reserveerimine', b: 'Tee reserveering', p: 'Kui online-reserveeringus Teie valitud päeval vabu kohti ei leidu, võtke kindlasti meiega ühendust telefoni või meili teel, kuna kõik kohad ei ole veebisüsteemis saadaval.', q: 'Meilidele vastame 24 tunni jooksul.' },
    diet: { h: 'Dieedid ja allergiad', p: 'Kohandame menüüd meelsasti erinevatele dieetidele ja allergiatele. Palun andke meile sellest ette teada, siis on tulemus parim. Pange meid proovile!' },
    place: { h: 'Asukoht', days: [['T–N', '12.00–23.00'], ['R–L', '12.00–00.00'], ['P–E', 'Suletud']], route: 'Juhised kohale', zoomIn: 'Suurenda kaarti', zoomOut: 'Vähenda kaarti', map: 'Tallinna vanalinna kaart, millel on märgitud Chedi', osm: 'Kaardi andmed © OpenStreetMapi kaasautorid' },
    end: { line: 'Kohtumiseni Chedis.' }, holiday: 'Pühade ajal küsige lahtiolekuaega telefonil',
  },
  en: {
    title: 'Restaurant Chedi | Far East fine dining in Tallinn’s Old Town', titleMenu: 'Menu | Restaurant Chedi', desc: 'Chedi is a Far East fine dining restaurant in Tallinn’s Old Town, at Sulevimägi 1. Dim sum, duck, seafood and a table under the cherry blossoms.', descMenu: 'The Chedi menu: small eat, soups, fish and seafood, meat and poultry, vegetables and desserts, with prices.',
    nav: { menu: 'Menu', room: 'The room', place: 'Location', open: 'Open menu', close: 'Close', other: 'ET', otherLong: 'Eesti keeles', skip: 'Skip to content', home: 'Chedi home page' },
    book: 'Book a table', seeMenu: 'See the menu',
    hero: { h: ['Under the', 'cherry blossoms'], p: 'Far East fine dining in Tallinn’s Old Town' },
    idea: { h: 'There is no randomness in our menu', a: 'Every detail has been considered in order to achieve balance between authentic Asian tastes, the best possible raw materials and contemporary food preparation techniques.', b: 'Our Chef de Cuisine, Kok Mang Lee, is of Malaysian origin and shares his experiences and vision of modern Asian food in Chedi. The aim of Chedi is to offer a perfect experience.' },
    table: { h: 'Turn the table', prev: 'Previous dish', next: 'Next dish' },
    room: { h: 'The room', p: 'Chedi invites you to spend memorable moments in the company of good food and a beautiful atmosphere.' },
    menu: { h: 'Menu', dishes: (n: number) => `${n} dishes`, note: 'Prices are in euros.', jump: 'Parts of the menu' },
    reserve: { h: 'Booking a table', b: 'Book now', p: 'If the online booking system is unable to accommodate you on the day you chose, make sure to contact us by phone or email, since not all tables are available to the system.', q: 'Please allow 24 hours for email replies.' },
    diet: { h: 'Diets and allergies', p: 'Restaurant Chedi is more than happy to adapt the menu to accommodate various diets or allergies. Please let us know in advance to guarantee the best and most impressive results. Put us to the test!' },
    place: { h: 'Location', days: [['Tue–Thu', '12.00–23.00'], ['Fri–Sat', '12.00–00.00'], ['Sun–Mon', 'Closed']], route: 'Get directions', zoomIn: 'Zoom in', zoomOut: 'Zoom out', map: 'Map of Tallinn’s Old Town with Chedi marked', osm: 'Map data © OpenStreetMap contributors' },
    end: { line: 'See you at Chedi.' }, holiday: 'Please call for our holiday hours',
  },
} as const;
