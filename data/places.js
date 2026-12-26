/* The 49 places in the original, and the 77 districts of Nepal. */
window.PLACES = [
  ['boudha', 'Boudhanath', 'बौद्धनाथ', 'heritage', 'Kathmandu'],
  ['bhaktapur', 'Nyatapola, Bhaktapur', 'न्यातपोल', 'heritage', 'Bhaktapur'],
  ['janaki', 'Janaki Mandir', 'जानकी मन्दिर', 'heritage', 'Dhanusha'],
  ['swayambhu', 'Swayambhunath', 'स्वयम्भूनाथ', 'heritage', 'Kathmandu'],
  ['pashupati', 'Pashupatinath', 'पशुपतिनाथ', 'heritage', 'Kathmandu'],
  ['patan', 'Patan Durbar Square', 'पाटन दरबार स्क्वायर', 'heritage', 'Lalitpur'],
  ['basantapur', 'Basantapur Durbar Square', 'बसन्तपुर दरबार स्क्वायर', 'heritage', 'Kathmandu'],
  ['kaalbhairav', 'Kaal Bhairav', 'काल भैरव', 'heritage', 'Kathmandu'],
  ['changu', 'Changu Narayan', 'चाँगुनारायण', 'heritage', 'Bhaktapur'],
  ['lumbini', 'Lumbini', 'लुम्बिनी', 'heritage', 'Rupandehi'],
  ['muktinath', 'Muktinath', 'मुक्तिनाथ', 'heritage', 'Mustang'],
  ['swargadwari', 'Swargadwari', 'स्वर्गद्वारी', 'heritage', 'Pyuthan'],
  ['manakamana', 'Manakamana', 'मनकामना', 'heritage', 'Gorkha'],
  ['gorkha', 'Gorkha Durbar', 'गोरखा दरबार', 'heritage', 'Gorkha'],
  ['bandipur', 'Bandipur', 'बन्दिपुर', 'heritage', 'Tanahun'],
  ['panauti', 'Panauti', 'पनौती', 'heritage', 'Kavrepalanchok'],
  ['namobuddha', 'Namobuddha', 'नमोबुद्ध', 'heritage', 'Kavrepalanchok'],
  ['tansen', 'Rani Mahal, Palpa', 'तानसेन र रानीमहल', 'heritage', 'Palpa'],
  ['kathmandu', 'Kathmandu', 'काठमाडौँ', 'city', 'Kathmandu'],
  ['biratnagar', 'Biratnagar', 'विराटनगर', 'city', 'Morang'],
  ['dhangadhi', 'Dhangadhi', 'धनगढी', 'city', 'Kailali'],
  ['nepalgunj', 'Nepalgunj', 'नेपालगन्ज', 'city', 'Banke'],
  ['birgunj', 'Birgunj', 'वीरगन्ज', 'city', 'Parsa'],
  ['dharan', 'Dharan', 'धरान', 'city', 'Sunsari'],
  ['butwal', 'Butwal', 'बुटवल', 'city', 'Rupandehi'],
  ['everest', 'Sagarmatha', 'सगरमाथा', 'nature', 'Solukhumbu'],
  ['phewa', 'Phewa Lake and Machhapuchhre', 'फेवाताल र माछापुच्छ्रे', 'nature', 'Kaski'],
  ['tilicho', 'Tilicho Lake', 'तिलिचो ताल', 'nature', 'Manang'],
  ['rara', 'Rara Lake', 'रारा ताल', 'nature', 'Mugu'],
  ['gosaikunda', 'Gosaikunda', 'गोसाइँकुण्ड', 'nature', 'Rasuwa'],
  ['gokyo', 'Gokyo Lakes and Cho Oyu', 'गोक्यो ताल र चोयु', 'nature', 'Solukhumbu'],
  ['phoksundo', 'Shey Phoksundo Lake', 'शे-फोक्सुण्डो ताल', 'nature', 'Dolpa'],
  ['mardi', 'Mardi Himal', 'मर्दी हिमाल', 'nature', 'Kaski'],
  ['langtang', 'Langtang Valley', 'लाङटाङ उपत्यका', 'nature', 'Rasuwa'],
  ['abc', 'Annapurna Base Camp', 'अन्नपूर्ण आधार शिविर', 'nature', 'Kaski'],
  ['poonhill', 'Poon Hill', 'पुनहिल', 'nature', 'Myagdi'],
  ['ghandruk', 'Ghandruk', 'घान्द्रुक', 'nature', 'Kaski'],
  ['tengboche', 'Tengboche and Ama Dablam', 'तेङ्बोचे र अमादब्लम', 'nature', 'Solukhumbu'],
  ['namche', 'Namche Bazaar', 'नाम्चे बजार', 'nature', 'Solukhumbu'],
  ['manaslu', 'Manaslu', 'मनास्लु', 'nature', 'Gorkha'],
  ['pathibhara', 'Pathibhara and Kanchenjunga', 'पाथीभरा र कञ्चनजङ्घा', 'nature', 'Taplejung'],
  ['khaptad', 'Khaptad', 'खप्तड', 'nature', 'Doti,Achham,Bajhang,Bajura'],
  ['ilam', 'Ilam tea gardens', 'इलाम चियाबारी', 'nature', 'Ilam'],
  ['mustang', 'Lo Manthang', 'लोमान्थाङ', 'nature', 'Mustang'],
  ['suklaphanta', 'Shuklaphanta', 'शुक्लाफाँटा', 'nature', 'Kanchanpur'],
  ['chitwan', 'Chitwan', 'चितवन', 'nature', 'Chitwan'],
  ['bardiya', 'Bardiya', 'बर्दिया', 'nature', 'Bardiya'],
  ['koshitappu', 'Koshi Tappu', 'कोशी टप्पु', 'nature', 'Sunsari'],
  ['ghodaghodi', 'Ghodaghodi Lake', 'घोडाघोडी ताल', 'nature', 'Kailali'],
].map(([id, en, ne, kind, d]) => ({ id, en, ne, kind, districts: d.split(',') }));
window.DISTRICTS = {
  Koshi:
    'Bhojpur भोजपुर|Dhankuta धनकुटा|Ilam इलाम|Jhapa झापा|Khotang खोटाङ|Morang मोरङ|Okhaldhunga ओखलढुङ्गा|Panchthar पाँचथर|Sankhuwasabha सङ्खुवासभा|Solukhumbu सोलुखुम्बु|Sunsari सुनसरी|Taplejung ताप्लेजुङ|Terhathum तेह्रथुम|Udayapur उदयपुर',
  Madhesh:
    'Bara बारा|Dhanusha धनुषा|Mahottari महोत्तरी|Parsa पर्सा|Rautahat रौतहट|Saptari सप्तरी|Sarlahi सर्लाही|Siraha सिराहा',
  Bagmati:
    'Bhaktapur भक्तपुर|Chitwan चितवन|Dhading धादिङ|Dolakha दोलखा|Kathmandu काठमाडौँ|Kavrepalanchok काभ्रेपलाञ्चोक|Lalitpur ललितपुर|Makwanpur मकवानपुर|Nuwakot नुवाकोट|Ramechhap रामेछाप|Rasuwa रसुवा|Sindhuli सिन्धुली|Sindhupalchok सिन्धुपाल्चोक',
  Gandaki:
    'Baglung बागलुङ|Gorkha गोरखा|Kaski कास्की|Lamjung लमजुङ|Manang मनाङ|Mustang मुस्ताङ|Myagdi म्याग्दी|Nawalpur नवलपुर|Parbat पर्वत|Syangja स्याङ्जा|Tanahun तनहुँ',
  Lumbini:
    'Arghakhanchi अर्घाखाँची|Banke बाँके|Bardiya बर्दिया|Dang दाङ|Gulmi गुल्मी|Kapilvastu कपिलवस्तु|Palpa पाल्पा|Parasi परासी|Pyuthan प्युठान|Rolpa रोल्पा|Rukum East रुकुम पूर्व|Rupandehi रुपन्देही',
  Karnali:
    'Dailekh दैलेख|Dolpa डोल्पा|Humla हुम्ला|Jajarkot जाजरकोट|Jumla जुम्ला|Kalikot कालिकोट|Mugu मुगु|Rukum West रुकुम पश्चिम|Salyan सल्यान|Surkhet सुर्खेत',
  Sudurpashchim:
    'Achham अछाम|Baitadi बैतडी|Bajhang बझाङ|Bajura बाजुरा|Dadeldhura डडेलधुरा|Darchula दार्चुला|Doti डोटी|Kailali कैलाली|Kanchanpur कञ्चनपुर',
};
for (const p in DISTRICTS)
  DISTRICTS[p] = DISTRICTS[p].split('|').map((s) => {
    const m = s.match(/^([A-Za-z ]+) (.+)$/);
    return { en: m[1], ne: m[2] };
  });
