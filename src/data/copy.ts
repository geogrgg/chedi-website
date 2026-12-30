import type { Lang } from './hours';
const et = {
  other: { short: 'EN', long: 'In English' }, skip: 'Otse sisu juurde', book: 'Reserveeri laud', seeMenu: 'Vaata menüüd', open: 'Ava menüü', close: 'Sulge menüü', newTab: 'avaneb uuel lehel',
  nav: { menu: 'Menüü', restaurant: 'Restoran', groups: 'Gruppidele', contact: 'Kontakt', privacy: 'Privaatsus', home: 'Avaleht' },
  meta: {
    home: ['Restoran Chedi | Aasia köök Tallinna vanalinnas', 'Hiina ja Kagu-Aasia maitsed Tallinna vanalinnas: dim sum, part, mereannid ja karrid. Chedi asub aadressil Sulevimägi 1.'],
    menu: ['Menüü | Restoran Chedi', 'Chedi menüü hindadega: eelroad, supid, kala ja mereannid, liha ja linnuliha, köögiviljad ning magustoidud.'],
    groups: ['Gruppidele | Restoran Chedi', 'Äriõhtusöögid, sünnipäevad ja pere tähtpäevad Chedis Tallinna vanalinnas. Kirjuta aadressil events@chedi.ee.'],
    privacy: ['Privaatsus | Restoran Chedi', 'Milliseid andmeid Chedi veebileht kogub ja milliseid mitte.'],
    lost: ['Lehte ei leitud | Restoran Chedi', 'Seda lehte Chedi veebis ei ole.'],
  },
  hero: { name: 'Saal ja laud', brand: 'Restoran Chedi, Far East Fine Dining', line: 'Hiina ja Kagu-Aasia köök Tallinna vanalinnas.', table: 'Laua juurde', alt: 'Chedi saal õhtul: kaetud ümarlaud soojas valguses, oranžid toolid, kiviseina ees õitsev kirsipuu' },
  sound: { name: 'Muusika', play: 'Muusika, mängi', pause: 'Muusika, peata' },
  kitchen: { line: 'Vokk lahtisel tulel.', alt: 'Kokk segab auravat vokki', stop: 'Peata liikumine', go: 'Käivita liikumine' },
  table: { name: 'Road laual', prev: 'Eelmine roog', next: 'Järgmine roog', see: 'Vaata menüüs' },
  menu: { h: 'Menüü', euro: 'Kõik hinnad on eurodes.', allergy: 'Palun teata meile toiduallergiatest ja erisoovidest enne külastust.', parts: 'Menüü osad', soup: 'Chedi supp valges kausis, peal hakitud murulauk', choose: 'Vali menüü osa' },
  room: { h: 'Õhtud kirsiõite all', alt: 'Chedi saal: ümarlauad ja oranžid toolid võlvlagede all, kivisammaste vahel õitsevad kirsipuud', p: 'Chedi asub vanalinnas Sulevimäel. Tumeda kivi, nikerdatud toolide ja sooja valguse keskel õitsevad kirsipuud aasta ringi.' },
  groups: { home: 'Äriõhtusöögid, sünnipäevad ja pere tähtpäevad ühe laua ümber.', h: 'Ühe laua ümber', alt: 'Pikk kaetud laud võlvitud toas punaste kardinate taga', lead: 'Äriõhtusöögiks, sünnipäevaks või perega kohtumiseks aitame valida road, mida kogu laudkonnaga jagada.', write: 'Kirjuta meile', copy: 'Kopeeri aadress', copied: 'Aadress on kopeeritud', failed: 'Kopeerimine ei õnnestunud. Vali aadress ja kopeeri see käsitsi.', what: 'Kirjas pane kirja kuupäev, kellaaeg, külaliste arv, toiduallergiad ja erisoovid.', call: 'Või helista', subject: 'Grupipäring Chedisse', body: ['Tere!', '', 'Soovime tulla Chedisse seltskonnaga.', '', 'Kuupäev:', 'Kellaaeg:', 'Külaliste arv:', 'Toiduallergiad ja erisoovid:', '', 'Nimi ja telefon:'], menu: 'Vaata menüüd', online: 'Väiksema seltskonnaga saad laua reserveerida ka veebis.' },
  contact: { groups: 'Grupid', zoomHome: 'Tagasi Chedi juurde', hours: 'Avatud', route: 'Juhised kohale', google: 'Google Maps', apple: 'Apple Maps', phone: 'Telefon', email: 'E-post', address: 'Aadress', map: 'Tallinna vanalinna kaart, millel on märgitud Chedi', zoomIn: 'Suurenda kaarti', zoomOut: 'Vähenda kaarti', osm: 'Kaardi andmed © OpenStreetMapi kaasautorid' },
  end: { h: 'Kohtumiseni Chedis' },
  lost: { h: 'Seda lehte ei ole', p: 'Aadress võib olla muutunud. Menüü, reserveerimise ja kontaktid leiad siit.' },
  privacy: { h: 'Privaatsus', parts: [
    ['Kes me oleme', 'Seda veebilehte haldab Restoran Chedi, Sulevimägi 1, 10123 Tallinn. Küsimustele vastame aadressil info@chedi.ee.'],
    ['Mida veebileht kogub', 'Veebileht ei kasuta küpsiseid ega jälgi sind teistel lehtedel. Loeme kokku, mitu korda päevas lehti avatakse ja nuppe vajutatakse, näiteks „Reserveeri laud“. Need on ainult päeva koondarvud: me ei salvesta nendega nime, IP-aadressi ega midagi muud, mille järgi sind ära tunda. Kui sinu veebilehitseja palub end mitte jälgida, ei loe me sind üldse.'],
    ['Mida hoiab sinu seade', 'Et leiaksid tagasi tulles sama koha ja sama roa, hoiab sinu veebilehitseja neid meeles kuni akna sulgemiseni. Kui peatad lehel liikumise, jääb see valik sinu seadmesse meelde. Need märkmed ei lahku sinu seadmest.'],
    ['Reserveerimine', 'Lauda reserveerid DinnerBookingu lehel. Seal antud andmeid töötleb DinnerBooking oma tingimuste järgi ja edastab need restoranile.'],
    ['Kirjad ja kõned', 'Kui kirjutad või helistad meile, kasutame sinu andmeid vastamiseks ja külastuse korraldamiseks.'],
    ['Veebimajutus', 'Veebilehte edastab Cloudflare, mis töötleb lehe avamiseks ja kaitsmiseks tehnilisi andmeid, sealhulgas IP-aadressi.'],
    ['Sinu õigused', 'Võid küsida, milliseid andmeid me sinu kohta hoiame, ning paluda neid parandada või kustutada. Kaebuse saab esitada Andmekaitse Inspektsioonile (aki.ee).'],
  ] },
};
const en: typeof et = {
  other: { short: 'ET', long: 'Eesti keeles' }, skip: 'Skip to content', book: 'Book a table', seeMenu: 'View menu', open: 'Open menu', close: 'Close menu', newTab: 'opens in a new tab',
  nav: { menu: 'Menu', restaurant: 'Restaurant', groups: 'Groups', contact: 'Contact', privacy: 'Privacy', home: 'Home page' },
  meta: {
    home: ['Restaurant Chedi | Asian cuisine in Tallinn’s Old Town', 'Chinese and Southeast Asian flavours in Tallinn’s Old Town: dim sum, duck, seafood and curries. Chedi is at Sulevimägi 1.'],
    menu: ['Menu | Restaurant Chedi', 'The Chedi menu with prices: starters, soups, fish and seafood, meat and poultry, vegetables and desserts.'],
    groups: ['Groups | Restaurant Chedi', 'Business dinners, birthdays and family celebrations at Chedi in Tallinn’s Old Town. Write to events@chedi.ee.'],
    privacy: ['Privacy | Restaurant Chedi', 'What the Chedi website records and what it does not.'],
    lost: ['Page not found | Restaurant Chedi', 'This page is not on the Chedi website.'],
  },
  hero: { name: 'The dining room and the table', brand: 'Restaurant Chedi, Far East Fine Dining', line: 'Chinese and Southeast Asian dining in Tallinn’s Old Town.', table: 'To the table', alt: 'The dining room at Chedi in the evening: a set round table in warm light, orange chairs, and a cherry tree in bloom before a stone wall' },
  sound: { name: 'Music', play: 'Music, play', pause: 'Music, pause' },
  kitchen: { line: 'The wok, over an open flame.', alt: 'A chef stirring a steaming wok', stop: 'Pause motion', go: 'Resume motion' },
  table: { name: 'Dishes on the table', prev: 'Previous dish', next: 'Next dish', see: 'See it on the menu' },
  menu: { h: 'Menu', euro: 'All prices are in euros.', allergy: 'Please tell us about any food allergies or dietary requirements before your visit.', parts: 'Parts of the menu', soup: 'A soup at Chedi in a white bowl, topped with chopped chives', choose: 'Choose a part of the menu' },
  room: { h: 'Evenings beneath the blossoms', alt: 'The dining room at Chedi: round tables and orange chairs under vaulted ceilings, cherry trees in bloom between the stone pillars', p: 'Chedi is on Sulevimägi, in the Old Town. Among dark stone, carved chairs and warm light, the cherry trees are in bloom all year round.' },
  groups: { home: 'Business dinners, birthdays and family celebrations around one table.', h: 'Around one table', alt: 'A long table set for a group in a vaulted room behind red curtains', lead: 'For a birthday, a family gathering or a business dinner, we’ll help you choose dishes for the table.', write: 'Email our team', copy: 'Copy the address', copied: 'The address is copied', failed: 'Copying did not work. Select the address and copy it by hand.', what: 'In your email, tell us the date, the time, the number of guests, and any food allergies or special requests.', call: 'Or call', subject: 'Group dining at Chedi', body: ['Hello,', '', 'We would like to come to Chedi as a group.', '', 'Date:', 'Time:', 'Number of guests:', 'Food allergies and special requests:', '', 'Name and telephone:'], menu: 'View menu', online: 'Smaller parties can also book a table online.' },
  contact: { groups: 'Groups', zoomHome: 'Back to Chedi', hours: 'Open', route: 'Get directions', google: 'Google Maps', apple: 'Apple Maps', phone: 'Telephone', email: 'Email', address: 'Address', map: 'Map of Tallinn’s Old Town with Chedi marked', zoomIn: 'Zoom in', zoomOut: 'Zoom out', osm: 'Map data © OpenStreetMap contributors' },
  end: { h: 'See you at Chedi' },
  lost: { h: 'This page does not exist', p: 'The address may have changed. The menu, reservations and contacts are here.' },
  privacy: { h: 'Privacy', parts: [
    ['Who we are', 'This website is run by Restaurant Chedi, Sulevimägi 1, 10123 Tallinn, Estonia. We answer questions at info@chedi.ee.'],
    ['What the website records', 'The website uses no cookies and does not follow you to other websites. We count how many times a day pages are opened and buttons are pressed, such as “Book a table”. These are daily totals only: we store no name, IP address or anything else that could identify you with them. If your browser asks not to be tracked, you are not counted at all.'],
    ['What your device keeps', 'So that you find the same place and the same dish when you come back, your browser remembers them until you close the window. If you pause the motion on the page, your device remembers that choice. These notes never leave your device.'],
    ['Reservations', 'You book a table on the DinnerBooking website. DinnerBooking processes the details you give there under its own terms and passes them to the restaurant.'],
    ['Emails and calls', 'If you write or call, we use your details to reply and to arrange your visit.'],
    ['Hosting', 'The website is delivered by Cloudflare, which processes technical data, including your IP address, to open and protect the page.'],
    ['Your rights', 'You may ask what data we hold about you and ask us to correct or delete it. Complaints can be made to the Estonian Data Protection Inspectorate (aki.ee).'],
  ] },
};
export const copy: Record<Lang, typeof et> = { et, en };
/** What each photograph shows, for guests who cannot see it, and which point has to stay in view when it is cropped. */
export const photos: Record<string, { et: string; en: string; at?: string }> = {
  kirsilaud: { et: 'Karri, krõbedad suupisted ja veiniklaasid laual, esiplaanil kirsiõied', en: 'Curry, crisp bites and glasses of wine on the table, with cherry blossom in front', at: '60% 55%' },
  'suur-laud': { et: 'Pöörlev kivist lauaplaat täis roogasid: searibi, Pi Pa part, kalmaar, dim sum ja kana', en: 'A stone turntable full of dishes: pork ribs, Pi Pa duck, squid, dim sum and chicken', at: '50% 62%' },
  kaetud: { et: 'Kaetud must ümarlaud roogade, veini ja salvrättidega', en: 'A set black round table with dishes, wine and napkins', at: '50% 60%' },
};
