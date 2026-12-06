import type { RecipeCategory } from '../types';

/** İlk iki tarif paketindeki tariflerin kategorisi Yemek değilse. */
export const CATEGORY_OVERRIDES: Record<string, RecipeCategory> = {
  sutlac: 'Tatlı',
  krep: 'Tatlı',
  'coban-salata': 'Salata',
  cacik: 'Salata',
  'havuc-tarator': 'Salata',
};

/** İlk iki tarif paketi için püf noktaları (yeni tarifler kendi içinde taşır). */
export const TIPS: Record<string, string[]> = {
  menemen: [
    'Domatesler suyunu iyice çekmeden yumurtayı eklemeyin; yoksa menemen sulu olur.',
    'Yumurtayı ekledikten sonra fazla karıştırmayın, ocaktan biraz akışkanken alın; tavada pişmeye devam eder.',
    'Soğanlı mı soğansız mı? Soğan eklerseniz biberden önce kavurun.',
  ],
  'kremali-tavuklu-makarna': [
    'Makarnanın haşlama suyundan yarım bardak ayırın; sos koyulaşırsa bununla açın.',
    'Tavuğu kalabalık etmeden yüksek ateşte soteleyin, suyunu salıp haşlanmasın.',
    'Kremayı ekledikten sonra sosu kaynatmayın, kesilebilir.',
  ],
  'mercimek-corbasi': [
    'Bir havuç ve bir patates eklerseniz çorba hem kıvamlı hem daha lezzetli olur.',
    'Blenderdan geçirmeden önce birkaç dakika soğumasını bekleyin, sıçramasın.',
    'Kıvamı koyulaşırsa sıcak su ile açın; soğuk su tadını bozar.',
  ],
  'kasarli-omlet': [
    'Tavayı orta ateşte ısıtın; çok kızgın tava omleti kurutur.',
    'Yumurtaya bir yemek kaşığı süt eklerseniz omlet daha kabarık olur.',
  ],
  'sucuklu-yumurta': [
    'Sucuğu yağsız tavaya koyun; kendi yağını salar ve kızarır.',
    'Sucuğun zarını soyup ince doğrarsanız kıvrılmaz.',
  ],
  'yumurtali-patates': [
    'Patatesleri küçük doğrarsanız daha çabuk pişer ve yumurtayla daha iyi kaynaşır.',
    'Kapağı kapalı pişirmek patatesi içi yumuşak, dışı kızarık yapar.',
  ],
  'tavuk-sote': [
    'Tavuğu sebzelerden önce pişirin; sebzeler eklenince tavuk haşlanmaz.',
    'Biraz kekik ya da pul biber eklemek lezzeti çok değiştirir.',
  ],
  'tereyagli-pilav': [
    'Pirinci tuzlu ılık suda bekletmek pilavı tane tane yapar.',
    'Su miktarı: 1 ölçü pirince 1,5 ölçü sıcak su.',
    'Pişerken kapağı kesinlikle açmayın, buhar kaçarsa pirinç diri kalır.',
  ],
  'yayla-corbasi': [
    'Yoğurtlu karışımı tencereye sıcak çorbadan azar azar ekleyerek ılıştırın; yoğurt kesilmez.',
    'Yoğurdu ekledikten sonra sürekli aynı yönde karıştırın.',
  ],
  cacik: [
    'Salatalıkları rendeliyorsanız suyunu hafifçe sıkın; cacık sulanmaz.',
    'Bir kaşık kuru nane avuç içinde ezilerek eklenirse daha çok koku verir.',
  ],
  'kasarli-makarna': [
    'Makarnayı süzdükten sonra yıkamayın; nişastası tereyağı ve peynirin tutunmasını sağlar.',
    'Kaşarı sıcak makarnanın üzerine rendeleyip birkaç dakika kapağı kapatın, güzelce erir.',
  ],
  'kiymali-makarna': [
    'Kıymayı kavururken tencereyi kalabalık etmeyin, suyunu salıp haşlanmasın.',
    'Bir çay kaşığı şeker domates sosunun ekşiliğini dengeler.',
  ],
  'mercimek-koftesi': [
    'Bulguru ekledikten sonra kapağı kapalı en az 15 dakika demlendirin.',
    'Hamur ele yapışıyorsa elinizi hafifçe ıslatın.',
    'Marul ve limonla servis edin; bir gece buzdolabında dinlenince daha lezzetli olur.',
  ],
  'kuru-fasulye': [
    'Fasulyeyi en az 8 saat ıslatın; hem çabuk pişer hem gaz yapmaz.',
    'Tuzu en sonda ekleyin; erken tuz fasulyenin kabuğunu sertleştirir.',
    'Düdüklü tencerede yaklaşık 25 dakikada pişer.',
  ],
  'nohut-yemegi': [
    'Islatma suyuna bir çay kaşığı karbonat eklerseniz nohut daha çabuk yumuşar.',
    'Haşlarken üstte biriken köpüğü alın; yemek daha berrak olur.',
  ],
  karniyarik: [
    'Patlıcanları tuzlu suda bekletmek acılığını alır ve daha az yağ çekmesini sağlar.',
    'Kızartmak yerine yağlayıp fırında közleyebilirsiniz; daha hafif olur.',
    'Tepsiye koyduğunuz salçalı su patlıcanların yarısını geçmemeli.',
  ],
  'kiymali-patates': [
    'Patatesleri suda bekletirseniz nişastası azalır, dağılmaz.',
    'Az suyla pişirin; patatesler suyu emerek pişer, sulu olmaz.',
  ],
  'ispanak-yemegi': [
    'Ispanağı birkaç suda yıkayın; kökündeki kum yemeğin tadını bozar.',
    'Ispanak pişince çok söner; 1 kg ıspanak 4 kişiye ancak yeter.',
    'Fazla pişirmeyin, rengi kararır ve vitamini kaybolur.',
  ],
  'firinda-tavuk-sebze': [
    'Sebzeleri benzer büyüklükte doğrayın ki aynı anda pişsinler.',
    'Havuç patatesten geç pişer; daha ince doğrayın.',
  ],
  'mantarli-tavuk': [
    'Mantarları yıkamak yerine nemli bir bezle silin; su çekip yumuşamazlar.',
    'Mantarı tuzu sonradan ekleyerek yüksek ateşte pişirin, kızarsın.',
  ],
  'izmir-kofte': [
    'Köfte harcını en az 30 dakika buzdolabında dinlendirin, şeklini korur.',
    'Patatesleri önceden birkaç dakika kızartırsanız fırında dağılmaz.',
  ],
  mucver: [
    'Kabakların suyunu çok iyi sıkmak en önemli kural; yoksa mücver dağılır.',
    'Yağın kızgın olduğundan emin olun; ilk mücveri deneme olarak kızartın.',
  ],
  'havuc-tarator': [
    'Havucu soteleyince tatlılığı artar ve yoğurtla daha iyi uyum sağlar.',
    'Üzerine biraz dövülmüş ceviz serpebilirsiniz.',
  ],
  'coban-salata': [
    'Soğanı tuzla ovup yıkarsanız acılığı gider.',
    'Sosu servis anında ekleyin, sebzeler suyunu salmasın.',
  ],
  'mantar-sote': [
    'Tavayı kalabalık etmeyin; mantarlar haşlanmak yerine kızarsın.',
    'Tuzu en sonda ekleyin, mantar suyunu erken salmaz.',
  ],
  'patates-kizartmasi': [
    'İki aşamalı kızartma (önce orta, sonra yüksek ısı) çıtırlığın sırrıdır.',
    'Patatesleri iyice kurulayın; ıslak patates yağı sıçratır.',
    'Tuzu kızartmadan sonra ekleyin.',
  ],
  ezogelin: [
    'Pişerken arada bir karıştırın; mercimek dibe çöküp tutabilir.',
    'Servis ederken limon sıkmak lezzeti açar.',
  ],
  'domates-corbasi': [
    'Domates mevsimi değilse 1 yemek kaşığı daha salça ekleyin.',
    'Unu kavururken yakmayın; kokusu çıkınca domatesi ekleyin.',
  ],
  'sehriyeli-tavuk-corbasi': [
    'Haşlama suyuna bir defne yaprağı ve birkaç tane karabiber eklerseniz çok daha kokulu olur.',
    'Şehriyeyi en sonda ekleyin; fazla pişerse çorbayı lapa yapar.',
  ],
  'sehriyeli-pilav': [
    'Şehriyeler kızarınca pirinci ekleyin; kızarmış şehriye pilava renk ve tat verir.',
    'Demlenirken kapağın altına kağıt havlu koymak buharı emer.',
  ],
  'bulgur-pilavi': [
    'Pilavlık (iri) bulgur kullanın; ince bulgur lapa olur.',
    'Su oranı: 1 ölçü bulgura 1,75 ölçü sıcak su.',
  ],
  'firin-makarna': [
    'Makarnayı tam pişirmeyin; fırında pişmeye devam eder.',
    'Beşamel sosu ılıttıktan sonra yumurtayı ekleyin, yoksa yumurta pişer.',
  ],
  'sigara-boregi': [
    'Yufkalar kurumasın diye kullanmadıklarınızın üzerini nemli bezle örtün.',
    'Peynir çok tuzluysa birkaç saat suda bekletin.',
    'Sarıp dondurucuda saklayabilir, çözdürmeden kızartabilirsiniz.',
  ],
  'kasarli-tost': [
    'Ekmeğin dışına tereyağı sürmek tostu altın rengi ve çıtır yapar.',
    'Tavada yapıyorsanız üzerine ağır bir tencere kapağı bastırın.',
  ],
  'yumurtali-ekmek': [
    'Bayatlamış ekmek daha iyi sonuç verir; karışımı çekip dağılmaz.',
    'Tatlı versiyonu için tuz yerine şeker ve tarçın kullanın.',
  ],
  krep: [
    'Hamuru dinlendirmek krepin yırtılmasını önler.',
    'İlk krep genellikle başarısız olur; tava ısısını onunla ayarlayın.',
    'Bal, çikolata, peynir… tatlı ya da tuzlu doldurabilirsiniz.',
  ],
  sutlac: [
    'Sütü ekledikten sonra dibini tutmasın diye sık sık karıştırın.',
    'Fırın sütlaç için kaselere paylaştırıp fırının üst ızgarasında üzerini kızartın.',
  ],
};
