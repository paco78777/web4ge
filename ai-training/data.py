import random as R,re,itertools
from norm import *
L=('fr','en','ar','tn')
W=(38,24,17,21)
def many(s): return [x.strip() for x in s.split('|')]
# ---- words: key -> fr | en | arabic script (standard + tunisian) | tunisian in latin letters
def lex(txt):
    d={}
    for l in txt.strip().split('\n'):
        k,rest=l.split(':',1); d[k.strip()]=dict(zip(L,[many(x) for x in rest.split('//')]))
    return d
COL=lex('''
black: noir|noire|noirs|noires // black // اسود|سوداء|اسود|كحل|كحلة|اكحل // a5al|akhel|k7al|kahla|ka7la|noir|akhal|k7el
white: blanc|blanche|blancs|blanches // white // ابيض|بيضاء|ابيض|بيضة // abyedh|abiadh|bidha|byadh|blanc|abyad|beidha
red: rouge|rouges // red // احمر|حمراء|حمرة // a7mer|ahmer|7amra|hamra|rouge|a7mar
blue: bleu|bleue|bleus|bleues // blue // ازرق|زرقاء|زرقة // azre9|azra9|zar9a|bleu|azreg|azrek
green: vert|verte|verts|vertes // green // اخضر|خضراء|خضرة // a5dher|akhdher|khadhra|5adhra|vert|akhdar
yellow: jaune|jaunes // yellow // اصفر|صفراء|صفرة // asfer|safra|jaune|a9fer|asfar
orange: orange|oranges|orangé // orange // برتقالي|برتقالية|اورنج // orange|bortou9ali|bourtgali|borto9ali
pink: rose|roses // pink|rose // وردي|زهري|وردية|روز // wardi|rose|roz|zahri|wardia
purple: violet|violette|mauve|pourpre|lilas // purple|violet|mauve|lilac // بنفسجي|موف|ليلا|بنفسجية // mauve|violet|banafseji|lila
grey: gris|grise|grises // grey|gray // رمادي|رمادية|غري // gris|romadi|gri|rmedi
beige: beige|beiges|crème|sable // beige|cream|sand|ivory // بيج|كريمي // beige|bej|creme
brown: marron|brun|brune|chocolat // brown|chocolate // بني|بنية|قهوي // marron|bonni|9ahwi|maron
gold: doré|dorée|or|dorés // gold|golden // ذهبي|ذهبية // dhahbi|doré|dahbi|dore
silver: argenté|argent|argentée // silver // فضي|فضية // fadhi|argenté|fodhi
navy: bleu marine|bleu nuit|marine // navy|navy blue|midnight blue // كحلي|ازرق كحلي // bleu marine|bleu nuit|ko7li
sky: bleu ciel|bleu clair|bleu pastel // sky blue|light blue|baby blue // سماوي|ازرق فاتح|ازرق سماوي // bleu ciel|smawi|semawi|azre9 fete7
turquoise: turquoise|cyan|bleu canard // turquoise|cyan|teal|aqua // فيروزي|تركواز // turquoise|fayrouzi
olive: olive|kaki|vert olive // olive|khaki|olive green // زيتي|زيتوني|كاكي // zaytouni|zeyti|kaki|vert olive
burgundy: bordeaux|grenat|rouge foncé|lie de vin // burgundy|maroon|wine|dark red // خمري|عنابي|احمر غامق // bordeaux|bordo|3annebi|grenat
coral: corail|saumon // coral|salmon|peach // مرجاني|سلموني|خوخي // saumon|corail|5ou5i
mint: vert menthe|menthe|vert clair|vert d'eau // mint|mint green|light green // نعناعي|اخضر فاتح // menthe|vert clair|a5dher fete7
''')
MOD=lex('''
light: clair|claire|clairs|pâle|pastel // light|pale|pastel|soft // فاتح|فاتحة // fete7|clair|feta7|fate7
dark: foncé|foncée|foncés|sombre // dark|deep // غامق|غامقة|داكن // ghamek|gham9a|foncé|ghame9
''')
# things: fr with the article; m/f
T=lex('''
bg: le fond|fond|l'arrière-plan|l'arriere plan|le background|la couleur de fond|la couleur du fond|le fon // the background|background|bg|the bg|background color|the background colour|backround // الخلفية|خلفية|لون الخلفية|الباكغراوند|الخلفيه|الفون // el background|background|el fond|el fon|loun el background|loun el fond|el khalfia|l'arriere plan|el back|loun e'fond
title: le titre|titre|les titres|le grand titre|le gros titre|les gros titres|titres|le titre principal // the title|title|titles|the titles|the heading|headline|the big title|headings // العنوان|عنوان|العناوين|العنوان الكبير|التيتر // el titre|titre|el 3enwen|el titres|3enwen|el onwen|les titres
subtitle: le sous-titre|sous-titre|les sous-titres|un petit titre // the subtitle|subtitle|subheading|the small title // العنوان الفرعي|عنوان فرعي|عنوان صغير // sous titre|el sous titre|3enwen sghir
text: le texte|texte|les textes|l'écriture|les écritures|les mots|la description|le paragraphe|textes|les lettres // the text|text|texts|the writing|the words|all the text|letters|the paragraph|paragraph // النص|نص|النصوص|الكتابة|الكلام|الكتيبة|الفقرة // el texte|texte|el ktiba|el kteba|el klem|les textes|ktiba|el nass|paragraphe
price: le prix|prix|les prix|les tarifs // the price|the prices|prices|price tags // السعر|الاسعار|اسعار|السوم|الاسوام // el prix|les prix|el soum|el souma|les prix mta3 el produits|el aswem
name: le nom des produits|les noms|les noms des produits|le nom du produit // product names|the product names|the names|names of the products // اسماء المنتجات|الاسماء|اسم المنتج|اسامي المنتجات // les noms|esm el produit|asemi el produits|asami
button: le bouton|bouton|les boutons|boutons|un bouton|le btn|les btn // the button|button|buttons|the buttons|btn|a button // الزر|زر|الازرار|ازرار|البوطونة|البوتون // el bouton|bouton|les boutons|el boutounet|el btn|boutonet
btext: le texte du bouton|le texte des boutons|l'écriture des boutons|l'écriture du bouton // the button text|text of the button|the text in the buttons|button label // نص الزر|كتابة الزر|نص الازرار|الكتيبة متاع البوتون // texte mta3 el bouton|el ktiba mta3 el bouton|ktiba fel bouton
card: les cartes|la carte|les cases|la case|les cadres des produits|le fond des produits // the cards|cards|the card|product cards|the boxes // البطاقات|البطاقة|الكارت|المربعات // les cartes|el carte|el cartet|les cases|el cases
arrows: les flèches|la flèche|flèches // the arrows|arrows|the arrow // الاسهم|السهم|اسهم // les fleches|el fleche|el flechet|les flèches
border: la bordure|le contour|les bords|le cadre|bordures // the border|border|borders|the outline // الاطار|الحدود|البوردير // el bordure|el contour|el cadre
image: l'image|image|les images|la photo|les photos|une image|une photo|photo // the image|image|images|the photo|photo|photos|a picture|the picture|an image // الصورة|صورة|الصور|تصويرة|التصويرة|التصاور // el image|image|taswira|el taswira|tsawer|el photo|photo|el tsawer|les photos
header: l'en-tête|en-tête|le header|header|un en-tête|la barre du haut|le haut du site // the header|header|a header|top bar|the navbar|navbar // الهيدر|الراس|رأس الصفحة|هيدر|الترويسة // el header|header|en tete|el barre mel fou9
footer: le pied de page|pied de page|le footer|footer|un footer|un pied de page|le bas du site // the footer|footer|a footer|bottom bar // الفوتر|فوتر|تذييل|اسفل الصفحة|ذيل الصفحة // el footer|footer|pied de page|el pied de page
banner: la bannière|bannière|une bannière|un banner|une banderole|le banner|une grande image d'accueil|un hero // the banner|banner|a banner|hero|a hero section|hero banner // بانر|البانر|لافتة|البانيار // banniere|el banniere|banner|baniere|el banner
products: les produits|produits|la grille|une grille de produits|une section produits|une grille|la liste des produits|des produits|la grille de produits|une section de produits // the products|products|the grid|a grid|product grid|a products section|a product section|the product list // المنتجات|منتجات|شبكة المنتجات|قسم المنتجات|السلعة|البرودوي // les produits|produits|el grille|grille|el produits|section produits|sel3a|grille mta3 produits|el prodouit
photos: une galerie|une galerie photo|une section photos|la galerie|une section d'images // a gallery|a photo gallery|the gallery|a photos section|image gallery // معرض صور|معرض|قسم الصور|غاليري // galerie|section photos|galerie photo|el galerie
textsec: une section texte|une section avis|des avis clients|une section à propos|une faq|une section questions|une section de texte|des témoignages // a text section|a faq|testimonials|an about section|a reviews section|customer reviews|about us section // قسم نص|قسم الاراء|اراء الزبائن|من نحن|قسم الاسئلة // section texte|section avis|avis clients|section a propos|faq
special: un slider|une section spéciale|un spécial|un carrousel|un carousel|un slideshow|un diaporama|un slide|une animation // a slider|a special section|a special|a carousel|a slideshow|carousel|slider|an animated section // سلايدر|قسم خاص|كاروسيل|سلايد شو|شريط متحرك // slider|carousel|section speciale|special|slide|diaporama
wheel: la roue|une roue|une roue de vélo // the wheel|a wheel|a bicycle wheel // عجلة|العجلة|عجلة دراجة // roue|el roue|3ajla
book: un carnet|le carnet|un cahier|un livre|le livre // a notebook|the notebook|a book|the book // دفتر|كتاب|الدفتر|كراس // carnet|kteb|el kteb|cahier
rail: un portant|le portant|une tringle|un portant de vêtements // a clothes rail|the rail|a clothing rack|the rack // علاقة ملابس|شماعة // portant|tringle|porte vetements
room: une chambre|la chambre|une pièce avec des affiches|une salle avec posters // a room|the room|a room with posters // غرفة|الغرفة|بيت // chambre|bit|el chambre
ring: un anneau|l'anneau|un cercle de produits|un arc // a ring|the ring|a circle of products // حلقة|الحلقة|دائرة // anneau|cercle|7al9a
reel: une bobine|la bobine|une pellicule verticale // a reel|the reel|a vertical reel // بكرة|البكرة // bobine|reel|el bobine
stairs: un escalier|l'escalier|des escaliers // stairs|the stairs|a staircase // درج|الدرج|سلم|دروج // escalier|drouj|el escalier|ed drouj
counter: un comptoir|le comptoir|un comptoir de magasin // a shop counter|the counter|a counter // كونتوار|طاولة المحل|الكونتوار // comptoir|el comptoir|kontwar
chain: une chaîne|la chaîne|une chaîne 3d|une chaine en 3d // a chain|the chain|a 3d chain // سلسلة|السلسلة|سلسلة ثلاثية الابعاد // chaine|chaine 3d|selsla|el chaine
bath: un bain d'eau|le bain|de l'eau|un bain|une piscine|une section avec de l'eau // a water bath|the bath|water|the water|a pool // حوض ماء|الماء|حوض // bain d'eau|el me|ma|bain|7ammem
tv: une télé|la télé|une télévision|une tv // a television|a tv|the tv|one tv // تلفاز|تلفزة|التلفزة // tele|talfza|el tele|tv
tvline: une rangée avec cadre|une rangée|la rangée avec un cadre // a row with a frame|a framed row|the row with a frame // صف مع اطار|صف باطار // rangee avec cadre|ligne avec cadre|rangee
pile: des photos instantanées|des polaroids|un tas de photos|les polaroids // instant photos|polaroids|a pile of photos|the polaroids // صور فورية|بولارويد // polaroid|polaroids|photos instantanees
cols4: quatre colonnes|les quatre colonnes|quatre colonnes qui s'ouvrent // four columns|the four columns|four opening columns // اربع اعمدة|اربعة اعمدة // quatre colonnes|arb3a colonnes
walk: un défilé|le défilé|un slider de mannequins|un changement de modèle|les mannequins // a runway|the runway|a model slider|model switch|the models // عرض ازياء|عارضات|العارضات // defile|slider mannequins|les mannequins
rope: une corde|la corde|une corde à linge // a rope|the rope|a clothesline // حبل|الحبل|حبل غسيل // corde|7bal|el corde|7bal mta3 7wayej
plates: un diaporama de plats|des assiettes|les assiettes|un slider de plats // a menu slideshow|plates|a slider of dishes|the plates // اطباق|الاطباق|صحون // assiettes|s7an|slider plats|plats
video: une vidéo|la vidéo|vidéo // a video|the video|video // فيديو|الفيديو // video|el video|vidéo
icon: une icône|l'icône|icône|les icônes // an icon|the icon|icon|icons // ايقونة|الايقونة|ايكون // icone|el icone|icon
block: un bloc de couleur|un rectangle|un carré|le bloc|un bloc // a colour block|a rectangle|a block|the block|a square // مربع|مستطيل|كتلة لون // bloc|rectangle|carré|bloc couleur
placeholder: un emplacement|un emplacement d'image|un placeholder|une place vide // a placeholder|an image placeholder|the placeholder|an empty place // مكان فارغ|مكان للصورة|بلاص هولدر // placeholder|emplacement|blasa fergha
band: un texte qui défile|un texte défilant|une bande défilante|le texte défilant // moving text|a scrolling text|a marquee|a ticker|the moving text // نص متحرك|شريط نص|كتابة تتحرك // texte ydour|texte defilant|bande defilante|ktiba tetharek
menu: un menu|le menu|les liens|un lien|le lien // a menu|the menu|links|a link|the links // قائمة|القائمة|الروابط|رابط|المينو // menu|el menu|les liens|lien
sidemenu: le menu latéral|un menu latéral|un menu sur le côté|le menu burger|un menu hamburger // the side menu|a side menu|a burger menu|hamburger menu|the hamburger // قائمة جانبية|القائمة الجانبية|مينو جانبي // menu lateral|menu burger|el burger|menu 3al jnab
bag: le panier|un panier|l'icône du panier|le sac // the cart|a cart|the bag|a bag icon|shopping bag // السلة|سلة|البانيي // el panier|panier|el 9offa
section: la section|une section|section|cette section|le bloc entier|la partie // the section|section|a section|this section|the part // القسم|قسم|السكسيون|هذا القسم|الجزء // el section|section|el partie|essection
empty: une section vide|une section blanche|une zone vide // an empty section|a blank section // قسم فارغ|قسم فاضي // section fergha|section vide
product: un produit|un nouveau produit|le produit|produit|un article|l'article // a product|a new product|the product|product|an item|the item // منتج|منتج جديد|المنتج|برودوي // produit|produit jdid|el produit|article|sel3a jdida
page: la page|une page|une nouvelle page|page|cette page // the page|a page|a new page|page|this page // الصفحة|صفحة|صفحة جديدة|هذه الصفحة // el page|page|page jdida|saf7a
logo: le logo|logo|le nom du site|le nom de la boutique // the logo|logo|the shop name|the site name // اللوغو|الشعار|لوغو|اسم المحل // el logo|logo|esm el site|esm el boutique
all: tout|tout ça|tout le contenu // everything|all of it|all // كل شيء|الكل|كلشي // koll chay|lkol|kolou|kol chay
this: ça|ceci|celui-là|cet élément|le // this|it|that|this one|this element // هذا|هذه|هاذا|هذي // hedha|hedhi|hetha|hathi|hethi
''')
AMT={'fr':['un peu','un petit peu','légèrement','un tout petit peu','beaucoup','vraiment','encore','bien','à peine','un chouia','nettement'],'en':['a little','a bit','a little bit','slightly','a lot','much','way','just a little','a tiny bit','some more'],'ar':['شوية','قليلا','شوي','برشا','كثيرا','اكثر','بشوية'],'tn':['chwaya','chwya','barcha','un peu','zeda','chwaya barka','bel chwaya']}
def amt(l,p=.4): return R.choice(AMT[l]) if R.random()<p else ''
def pick(d,k,l): return R.choice(d[k][l])
# where / which one
WH=lex('''
header: du header|de l'en-tête|dans le header|dans l'en-tête|en haut du site|dans la barre du haut // of the header|in the header|in the navbar|header's // متاع الهيدر|في الهيدر|للهيدر|الهيدر // mta3 el header|fel header|lel header
footer: du footer|du pied de page|dans le footer|dans le pied de page|en bas du site // of the footer|in the footer|at the bottom of the site // متاع الفوتر|في الفوتر|للفوتر // mta3 el footer|fel footer|fi pied de page
section: de la section|de cette section|dans cette section|dans la section|de la partie // of the section|of this section|in this section|in the section // متاع القسم|في هذا القسم|للقسم|في القسم // mta3 el section|fel section hedhi|mta3 essection|fel section
page: de la page|du site|de tout le site|sur la page|de ma page|de mon site // of the page|of the site|of the whole site|on the page|of my website|of the website // متاع الصفحة|للموقع|للصفحة|متاع السيت|في الموقع كامل // mta3 el page|mta3 el site|fel site|mta3 el site kolou|lel page
products: des produits|de la grille|dans la grille|sur les produits // of the products|of the grid|in the grid|on the products // متاع المنتجات|للمنتجات|في الشبكة // mta3 el produits|mta3 el grille|fel grille
banner: de la bannière|dans la bannière|sur la bannière|du banner // of the banner|in the banner|on the banner // متاع البانر|في البانر|للبانر // mta3 el banniere|fel banniere|fel banner
''')
SC=lex('''
first: première|premier|1ère|1ere // first|1st // الاول|الاولى|اول // loula|louwel|el loul|premier
second: deuxième|2ème|seconde|2eme|second // second|2nd // الثاني|الثانية|ثاني // thenia|etheni|theni|2eme
third: troisième|3ème|3eme // third|3rd // الثالث|الثالثة // theltha|etheleth|3eme
last: dernière|dernier // last // الاخير|الاخيرة|اخر // lekhra|lekher|el le5er|le5ra
''')
ALLW={'fr':['partout','de tout le site','sur toutes les pages','tous','de tous les produits'],'en':['everywhere','all','on all pages','on the whole site'],'ar':['الكل','في كل مكان','كامل','كلهم'],'tn':['lkol','el kol','partout','kolhom','fi kol blasa']}
FILL_A={'fr':['','','','','stp','s\'il te plaît','svp','je veux','je voudrais','peux-tu','tu peux','est-ce que tu peux','j\'aimerais','bon','ok','alors','il faut','essaie de','merci de','salut','aide moi à','fais en sorte que','j\'ai besoin de','yo','mon ami'],
 'en':['','','','','please','can you','could you','i want to','i want you to','i would like to','lets','ok','now','pls','hey','help me','i need to','try to'],
 'ar':['','','','','من فضلك','اريد ان','ممكن','نحب','نحبك','عيشك','تنجم','حب','لو سمحت','باهي'],
 'tn':['','','','','n7eb','3aychek','stp','aya','tnajem','nheb','behi','mrigel','bech','svp','ma3lich','nhebek']}
FILL_Z={'fr':['','','','','stp','svp','s\'il te plaît','merci','maintenant','un peu','!','.','vite','si possible'],'en':['','','','','please','thanks','now','pls','!','.','asap','thank you'],'ar':['','','','','من فضلك','شكرا','عيشك','توا','!','.'],'tn':['','','','','stp','3aychek','svp','merci','tawa','!','.','ya3tik esa7a']}
V=lex('''
set: mets|mettre|met|change|changer|passe|passer|rends|rendre|colore|fais|modifie|remplace|transforme|je veux|peins|mettez // make|set|change|put|turn|color|paint|switch|have|i want|use // غير|اجعل|حط|خلي|بدل|رد|لون|ضع|اعمل|نحب // badel|7ot|rod|hot|5alli|khalli|badelli|a3mel|n7eb|7otli|rodli|3awedh|lawen
add: ajoute|ajouter|mets|mettre|insère|rajoute|crée|créer|ajoute-moi|fais|je veux|place|ajoutez|insérer // add|insert|put|create|make|i want|give me|place|add me // اضف|زيد|حط|اعمل|نحب|اضافة|زيدلي|انشئ|ضع // zid|zidli|7ot|7otli|a3melli|n7eb|a3mel|zidni|zidha|hotli
del: supprime|supprimer|enlève|enlever|efface|retire|retirer|vire|supprimez|je ne veux plus|cache|delete|enleve // remove|delete|erase|get rid of|take off|hide|i don't want|take away|drop // احذف|امسح|نحي|ازل|حذف|فسخ|شيل|ما نحبش // na77i|na7i|fassa5|fasa5|nahi|supprimi|em7i|7ot 3la jnab|ma n7ebch|fasekh|na7ili|enlevi
move: déplace|bouge|mets|monte|descends|pousse|décale // move|push|shift|bring|put|send // حرك|انقل|حط|هز|حول // 7arek|7ot|hez|7awel|deplaci|bougi
copy: duplique|copie|dupliquer|copier|refais|double // duplicate|copy|clone|make a copy of // انسخ|كرر|كوبي|ضاعف // copi|dupliqui|3awed|cloni|ansa5
write: écris|écrire|mets|change|remplace|note|ecris // write|put|change|type|set|say // اكتب|حط|غير|بدل // ekteb|okteb|7ot|badel|iktib
''')
WORDS={'fr':'nouvelle collection été hiver bienvenue chez nous livraison gratuite partout en tunisie découvrez nos produits soldes jusqu à offre limitée mode pour femme homme enfants bougies parfums maison artisanale fait main avec amour qualité depuis style unique la meilleure boutique bijoux dorés sacs cuir chaussures prix doux promo spéciale ramadan aïd rentrée votre jour confort simple beau douceur lumière parfum'.split(),
 'en':'new collection summer winter welcome to our shop free delivery everywhere discover the best products sale up limited offer fashion for women men kids candles perfumes home handmade with love quality since unique style jewelry leather bags shoes special deal back school your day comfort simple beautiful light just do more drop now live street wear'.split(),
 'ar':'مجموعة جديدة الصيف الشتاء مرحبا بكم في متجرنا توصيل مجاني اكتشف افضل عروض محدودة موضة للنساء رجال اطفال شموع عطور منزل صنع يدوي بحب جودة منذ ستايل فريد مجوهرات جلد احذية خاص رمضان العيد كل يوم'.split(),
 'tn':'marhbe bikom fi boutique mte3na livraison blech soldes collection jdida lel nse rjel sghar 7wayej mezyena b soum behi men tounes kol nhar promo 5asa sif chte sel3a originale'.split()}
NAMES='hoodie noir|sac cuir|bougie vanille|collier doré|t-shirt blanc|casquette|parfum oud|bague perle|produit 1|produit 2|produit 3|product 1|product 4|chemise lin|sneakers air|jean slim|robe fleurie|montre classic|crème visage|savon olive|hoodie|sweat gris|veste|pull|lampe|vase|compact argent|carnet en cuir|t shirt|bracelet|boucles|baskets|منتج 1|حقيبة جلد|عطر العود|قميص ابيض|شمعة|صابون|منتج 2|crepe nutella|pizza thon|café latte|huile d\'argan|shampoing bio|coque iphone|casque bluetooth|clavier|souris gamer'.split('|')
JUNK=''.join('abcdefghijklmnopqrstuvwxyz')
def text(l):
    if R.random()<.12: ws=[''.join(R.choice(JUNK) for _ in range(R.randint(3,9))) for _ in range(R.randint(1,3))]
    else: ws=[R.choice(WORDS[l if R.random()<.7 else R.choice(L)]) for _ in range(R.choice([1,2,2,3,3,4,5,6]))]
    if R.random()<.15: ws.insert(R.randint(0,len(ws)),str(R.choice([10,20,50,2027,24,7,100])))
    return ' '.join(ws)
FONTS='Inter|Jost|Roboto|Montserrat|Poppins|Nunito|DM Sans|Manrope|Outfit|Sora|Lexend|Rubik|Quicksand|Syne|Playfair Display|Cormorant Garamond|Anton|Bebas Neue|Oswald|Lora|Caveat|Pacifico|Dancing Script|Cinzel|Italiana|Instrument Serif|Fraunces|Raleway|Arial|Times|Cairo|Tajawal|Space Grotesk|Bodoni Moda|Great Vibes'.split('|')
NUMW={'fr':'un deux trois quatre cinq six sept huit neuf dix douze'.split(),'en':'one two three four five six seven eight nine ten twelve'.split(),'ar':'واحد اثنين ثلاثة اربعة خمسة ستة سبعة ثمانية تسعة عشرة'.split(),'tn':'we7ed zouz thletha arb3a 5amsa setta seb3a thmenya tes3a 3achra'.split()}
def num(l,small=True): return R.choice(NUMW[l]) if small and R.random()<.22 else str(R.choice([1,2,3,4,5,6,7,8,9,10,12,15,16,20]) if small else R.choice([5,9,10,15,19,20,25,29,30,35,39,45,49,50,55,60,65,79,80,89,90,99,100,120,150,199,200,250,300,450,900,1200,'12.5','49,9']))
# value words
VAL=lex('''
left: à gauche|vers la gauche|sur la gauche // to the left|left|on the left // على اليسار|لليسار|يسار|عاليسار // 3al isar|lel isar|a gauche|3al ysar
right: à droite|vers la droite|sur la droite // to the right|right|on the right // على اليمين|لليمين|يمين|عاليمين // 3al imin|lel imin|a droite|3al ymin
center: au centre|au milieu|centré|centre // to the center|in the middle|centered|in the centre|center // في الوسط|بالوسط|وسط|في النص // fel wost|au milieu|fil west|centré|fel weset
up: en haut|vers le haut|plus haut|au-dessus // up|higher|above // لفوق|الى الاعلى|فوق|للاعلى // lfou9|el fou9|fou9|lel fou9
down: en bas|vers le bas|plus bas|en dessous // down|lower|below // لتحت|الى الاسفل|تحت|لاسفل // louta|lel louta|el ta7t|lota
bigger: plus grand|plus grande|plus grands|plus gros|plus large|en grand|agrandi // bigger|larger|big|huge|wider // اكبر|كبير|كبيرة // akber|kbir|kbira|akbar|plus grand
smaller: plus petit|plus petite|plus petits|en petit|plus fin // smaller|small|tiny // اصغر|صغير|صغيرة // asgher|sghir|sghira|a9al|plus petit
bold: en gras|gras|plus épais // bold|in bold|thicker // غليظ|عريض|بخط عريض // gras|en gras|bold|ghlidh
italic: en italique|italique|penché // italic|in italic|slanted // مائل|بخط مائل // italique|en italique|mayel
underline: souligné|en souligné // underlined|underline // تحته خط|مسطر // souligné|msattar
caps: en majuscules|en majuscule|en capitales // uppercase|in capitals|in caps|all caps // بحروف كبيرة // en majuscule|majuscules
rounded: arrondis|arrondi|ronds|avec des coins ronds|rond|arrondies // rounded|round|with round corners|with rounded corners // دائري|مدورة|مدور|بزوايا دائرية // mdawer|mdawrin|arrondi|ronds
square: carrés|carré|avec des coins carrés|droits // square|squared|with sharp corners|sharp // مربعة|مربع|بزوايا حادة // carré|mrabba3|mrab3in|carrés
pill: en pilule|en forme de pilule|très arrondis|ovales // pill shaped|like a pill|fully rounded|oval // بيضاوي|بيضاوية // pilule|ovale|bidhaoui
elegant: élégante|élégant|chic|luxe|classe|raffinée|de luxe // elegant|classy|luxury|chic|fancy|serif // انيق|انيقة|راقي|فخم // chic|classe|elegant|luxe|mezyena
modern: moderne|simple|propre|minimaliste // modern|clean|simple|minimal // عصري|عصرية|بسيط|حديث // moderne|3asri|simple|basit
hand: manuscrite|écrite à la main|à la main|cursive // handwritten|cursive|handwriting|script // خط اليد|بخط اليد|يدوي // manuscrite|bel yed|mektouba bel yed
strong: grosse|épaisse|forte|impactante|sportive // strong|heavy|thick|sporty|impactful // قوي|قوية|سميك // 9wiya|ghlidha|forte|sport
slide: sur une ligne qui glisse|en slider|qui glissent|en carrousel|sur une seule ligne // in a sliding line|as a slider|sliding|in one row that slides|as a carousel // في سلايدر|في سطر يتحرك|كسلايدر // en slider|yitzal7a9|fi ligne tetharek|en carousel
mix: grands et petits|en grand et petit|mosaïque|en mosaïque // big and small|as a mosaic|mosaic|masonry // كبير وصغير|موزاييك // kbar w sghar|mosaique|en mosaique
rows: en liste|sous forme de liste|en lignes // as a list|in a list|list view // قائمة|في شكل قائمة|كقائمة // en liste|liste
mess: en désordre|au hasard|dans le désordre|n'importe comment // in disorder|messy|randomly|scattered // بشكل عشوائي|مبعثر|عشوائي // en desordre|mfarkta|au hasard
cat: en catalogue|façon catalogue|comme un catalogue // as a catalogue|like a catalog|catalogue // كاتالوج|مثل كاتالوج // catalogue|en catalogue
tvf: dans des télés|en télévisions|dans des téléviseurs // in televisions|inside tvs|in tvs // في تلفازات|في تلفزات // fi tlefez|dans des teles
film: en pellicule|en bandes de film|sur une pellicule // on film strips|film strip|as film strips // شريط فيلم|على شريط فيلم // pellicule|film
simple: grille simple|normale|en grille simple // simple grid|normal grid|plain grid // شبكة عادية|شبكة بسيطة|عادي // grille normale|3adi|grille simple
summer: d'été|été|estivale|ensoleillée|plage|comme l'été|soleil // summer|summery|sunny|beachy|like summer|like a beach // صيفي|الصيف|كالصيف|شمسي // sif|sifi|kif essif|plage
winter_: d'hiver|hivernale|hiver|comme l'hiver|neige|glaciale // winter|wintery|snowy|icy|cold // شتوي|الشتاء|ثلجي // chte|chtawi|thelj|berd
autumn: d'automne|automnale|automne // autumn|fall|autumnal // خريفي|الخريف // kharif|automne
spring: printanière|de printemps|printemps|fleurie // spring|springlike|floral|fresh // ربيعي|الربيع|مزهر // rbi3|printemps|nawar
lux: de luxe|luxueuse|prestigieuse|haut de gamme|premium|de palace // luxurious|high end|premium|expensive looking|rich // فاخر|فخم|راقي جدا // luxe|haut de gamme|fakher|ghali
joyful: joyeuse|gaie|plus vivante|colorée|fun|pétillante|avec de la vie|amusante // joyful|happy|fun|colorful|lively|playful|vibrant // مرح|فرحان|ملون|حيوي // far7ana|mlawna|fun|fiha 7ayet|joyeux
calm: calme|zen|apaisante|douce|reposante|relaxante // calm|zen|peaceful|relaxing|soothing|soft // هادئ|مريح|ناعم // calme|zen|hedya|raye9
ramadan: de ramadan|ramadan|du mois saint|de l'aïd|orientale // ramadan|eid|oriental // رمضان|رمضاني|العيد|شرقي // romdhan|ramadan|el 3id|charqi
kids: pour enfants|enfantine|pour bébés|pour les petits // for kids|childish|for children|for babies // للاطفال|طفولي // lel sghar|lel awled|enfants
nature: naturelle|nature|bio|écologique|organique|végétale // natural|nature|organic|eco|earthy // طبيعي|الطبيعة|عضوي // tabi3i|nature|bio
romantic: romantique|saint-valentin|d'amour|mariage // romantic|valentine|love|wedding // رومانسي|عيد الحب|زفاف // romantique|7ob|3ers|saint valentin
pro: professionnelle|pro|sérieuse|corporate|crédible // professional|serious|corporate|business|trustworthy // احترافي|مهني|جدي // professionnel|pro|serieux
vintage: vintage|rétro|à l'ancienne|années 70 // vintage|retro|old school|seventies // قديم|ريترو|كلاسيكي قديم // vintage|9dim|retro|mta3 zmen
neon: néon|futuriste|cyberpunk|de gamer // neon|futuristic|cyberpunk|gamer|sci-fi // نيون|مستقبلي // neon|futuriste|gaming
front: devant|au premier plan|par-dessus // to the front|in front|on top // للامام|قدام|في الامام // 9oddem|devant|lel 9oddem
behind: derrière|en arrière|à l'arrière // behind|to the back|backwards // للخلف|وراء|لورا // lewra|wra|derriere
more: plus|moins transparent|plus visible // more visible|less transparent|more opaque // اكثر وضوح|اقل شفافية // plus visible|a9al transparent
less: transparent|plus transparent|semi-transparent|moins visible // transparent|more transparent|see through|less visible // شفاف|شفافة|اكثر شفافية // transparent|chaffaf|plus transparent
''')
PG=lex('''
home: accueil|la page d'accueil|l'accueil|la première page // home|the home page|homepage|the main page // الرئيسية|الصفحة الرئيسية|الاستقبال // accueil|page d'accueil|el page louwla|home
pbuy: la page produit|la page d'achat|produit|la page du produit // the product page|the buying page|product page // صفحة المنتج|صفحة الشراء // page produit|page d'achat|page mta3 el produit
thanks: la page merci|merci|la page de remerciement // the thank you page|thank you page|thanks page // صفحة الشكر|شكرا // page merci|page mta3 merci
''')
TP=lex('''
runway: défilé|mannequins|mode femme|le modèle 1|vêtements avec mannequins|modèle 1 // runway|fashion show|template 1|fashion with models // عرض ازياء|النموذج 1|ازياء // defile|modele 1|mode|modele mannequins
badhabit: streetwear|street wear|hoodies|le modèle 2|modèle 2|vêtements|t-shirts // streetwear|hoodies|template 2|clothes|clothing|t-shirts // ملابس|هوديز|النموذج 2|ستريت وير // 7wayej|streetwear|modele 2|hoodies|debech
cafe: café|un café|coffee shop|salon de thé|une cafétéria // coffee|a coffee shop|cafe|tea room // قهوة|مقهى|كافيه // 9ahwa|cafe|coffee|salon de the
soap: savon|savons|bougies|des savons|produits artisanaux // soap|soaps|candles|handmade products // صابون|شموع|صابون طبيعي // saboun|bougies|chma3|savon
food: restaurant|un resto|nourriture|pizza|burger|pâtisserie|fast food|plats // restaurant|food|pizza|burgers|bakery|fast food // مطعم|اكل|بيتزا|حلويات|ماكلة // restaurant|makla|resto|pizza|7louwet|patisserie
loft: loft|décoration|déco|décor de maison // loft|decoration|home decor // ديكور|زينة المنزل // deco|decoration|decor dar
winter: hiver|vêtements d'hiver|ski|vestes // winter|winter clothes|ski|jackets // شتاء|ملابس شتوية // chte|7wayej chte|hiver
sport: sport|basket|baskets|football|articles de sport|vêtements de sport // sport|sports|sneakers|football|sportswear // رياضة|احذية رياضية|ملابس رياضية // sport|sbadrilet|baskets|koura
leather: cuir|sacs|sacs en cuir|maroquinerie|sacs à main // leather|bags|leather bags|handbags // جلد|حقائب|حقائب جلدية|ساكات // cuir|sakat|sacs|jeld
jewel: bijoux|bijouterie|bagues|colliers|joaillerie // jewelry|jewellery|rings|necklaces // مجوهرات|حلي|خواتم|ذهب // bijoux|sigha|dhheb|bijouterie
skin: cosmétique|skincare|soins de la peau|crèmes|beauté|parfum|maquillage // skincare|cosmetics|beauty|creams|makeup|perfume // عناية بالبشرة|مستحضرات تجميل|كريمات|عطور // skincare|cosmetique|beaute|cremet|parfum|maquillage
tech: tech|téléphones|électronique|high-tech|informatique|ordinateurs|accessoires de téléphone|gaming // tech|phones|electronics|computers|gadgets|gaming // تكنولوجيا|هواتف|الكترونيات|حواسيب // tech|telifounet|electronique|pc|informatique|gaming
trip: souvenirs|voyage|livres|appareils photo|caméras|librairie // souvenirs|travel|books|cameras|bookshop // هدايا تذكارية|سفر|كتب|كاميرات // souvenirs|voyage|livres|ktob|cameras
''')
ADDABLE='title subtitle text button image banner products photos textsec special wheel book rail room ring reel stairs counter chain bath tv tvline pile cols4 walk rope plates video icon block placeholder band menu sidemenu bag header footer empty section'.split()
SPEC='wheel book rail room ring reel stairs counter chain bath tv tvline pile cols4 walk rope plates'.split()
ADDW=[4,3,5,5,4,5,5,4,4,6]+[1.6]*17+[3,3,3,3,3,3,3,2,4,4,3,3]
DELABLE='title subtitle text button image banner products photos special wheel book chain bath rope video icon block band menu sidemenu bag header footer section product price name arrows bg page all this card border logo'.split()
C_T=dict(bg=40,title=16,text=14,price=8,name=5,button=12,btext=5,card=6,arrows=3,border=2,header=5,footer=5,section=6,all=2,this=3,logo=3,band=1.5,menu=3,icon=2,block=2,bag=1.5,page=5,subtitle=2,banner=2)
IN_={'fr':['en','en','en','','de couleur','avec du','en couleur'],'en':['','','to','in',''],'ar':['','','بال','باللون','الى','ب'],'tn':['','','b','en','bel','loun']}
CW={'fr':['','','','la couleur de','la couleur du'],'en':['','','','the color of'],'ar':['','','لون','لون'],'tn':['','','loun','couleur','loun']}
ONw={'fr':'un|une|des|quelques|encore un|encore une|un autre|une autre|2','en':'a|an|some|another|one more','ar':'|||اخر','tn':'||wa7da|we7ed|ekher'}
MK={'fr':['le titre','texte'],'en':[]}
def lab(**k): return dict(act='none',tgt='none',col='none',mod='none',wh='none',sc='none',val='none',**{}) | k
O=lambda s:[(w,'O') for w in s.split()] if s else []
def S(s,t): return [(w,t) for w in s.split()]
def qt(s,t):
    a,b=R.choice([('"','"'),('«','»'),('“','”'),("'","'"),(':','')]); return O(a)+S(s,t)+O(b)
def colour(l):
    k=R.choice(list(COL)); m='none'
    if R.random()<.05: return ['#%06x'%R.randrange(1<<24)],'hex',m
    w=pick(COL,k,l)
    if R.random()<.28 and k not in('black','white','navy','sky','olive','burgundy','mint','gold','silver','turquoise'):
        m=R.choice(['light','dark']); x=pick(MOD,m,l); w=f'{x} {w}' if l=='en' else f'{w} {x}'
        if l=='fr' and (k,m)in(('blue','light'),('red','dark'),('green','light')): m,k={'blue':('none','sky'),'red':('none','burgundy'),'green':('none','mint')}[k]
        if l!='fr' and (k,m)in(('blue','light'),('red','dark'),('green','light')): m,k={'blue':('none','sky'),'red':('none','burgundy'),'green':('none','mint')}[k]
    return w.split(),k,m
def scoped(l,k): # "la deuxième section", "la section 3", all
    n={'fr':{'section':'section','product':'produit','title':'titre','image':'image','button':'bouton'},'en':{'section':'section','product':'product','title':'title','image':'image','button':'button'},'ar':{'section':'القسم','product':'المنتج','title':'العنوان','image':'الصورة','button':'الزر'},'tn':{'section':'section','product':'produit','title':'titre','image':'taswira','button':'bouton'}}[l][k]
    r=R.random()
    if r<.7:
        s=R.choice(list(SC)); o=pick(SC,s,l); return O({'fr':f"{R.choice(['la','le',''])} {o} {n}",'en':f'the {o} {n}','ar':f'{n} {o}','tn':f"{R.choice(['el',''])} {n} {o}"}[l]),s
    return O({'fr':f"{R.choice(['la','le',''])} {n} {R.choice(['','numéro'])}",'en':f"{n} {R.choice(['','number'])}",'ar':n,'tn':f'el {n}'}[l])+S(str(R.randint(1,9)),'NUM'),'num'
G={}
def g(w):
    def f(fn): G[fn.__name__]=(fn,w); return fn
    return f
def J(*a):
    out=[]
    for x in a: out+= O(x) if isinstance(x,str) else list(x)
    return out
@g(24)
def color(l):
    t=R.choices(list(C_T),C_T.values())[0]; c,k,m=colour(l); wh=sc='none'; tk=O(pick(T,t,l)); v=pick(V,'set',l) if R.random()<.78 else ''; w=[]
    if t=='section' and R.random()<.6: tk,sc=scoped(l,'section')
    elif t in('bg','text','title','button','price') and R.random()<.33:
        wh=R.choice(list(WH)); w=O(pick(WH,wh,l))
        if t=='bg' and wh=='section' and R.random()<.5: a,sc=scoped(l,'section'); w=O({'fr':'de','en':'of','ar':'','tn':'mta3'}[l])+a
    elif R.random()<.12 and t in('title','text','button','price','card'): sc='all'; w=O(R.choice(ALLW[l]))
    cw=O(R.choice(CW[l])) if t!='bg' and R.random()<.35 else []; i=O(R.choice(IN_[l])) if v or R.random()<.3 else []
    if l=='ar' and k!='hex' and R.random()<.2: c=['لل'+c[0]]+c[1:]
    cc=[(x,'O') for x in c]
    if l=='en' and t!='all' and R.random()<.25: # "add a black background", "i want red buttons"
        n=tk[-1:] if tk[0][0]=='the' else tk; seq=J(R.choice([v,'','give me','i want',"let's have"]),'a' if R.random()<.4 else '',cc,n,w)
    elif l in('fr','tn') and R.random()<.2: seq=J(v,{'fr':R.choice(['un','des','une','']),'tn':''}[l],tk[-1:],w if R.random()<.5 else [],cc) if len(tk)<3 and not w else J(v,cw,tk,w,i,cc)
    elif R.random()<.08: seq=J(v,{'fr':'du','en':'','ar':'اللون','tn':'el'}[l],cc,{'fr':'dans','en':'on','ar':'على','tn':'fi'}[l],tk,w)
    else: seq=J(v,cw,tk,w,i,cc)
    return seq,lab(act='color',tgt=t,col=k,mod=m,wh=wh,sc=sc)
@g(4)
def color2(l): # said the way people talk, in one breath
    t=R.choices(list(C_T),C_T.values())[0]; c,k,m=colour(l); cc=[(x,'O') for x in c]; tk=pick(T,t,l); r=R.random()
    if r<.55: a={'fr':['change la couleur de','change la couleur du','je n\'aime pas la couleur de','modifie','change'],'en':['change the color of','i dont like the color of','change'],'ar':['بدل لون','غير لون','ما عجبنيش لون'],'tn':['badel loun','ma3jebnich loun','badel couleur']}[l]; b={'fr':[', mets du',', plutôt',', mets','je préfère le',', en'],'en':[', put',', make it','i prefer',', use'],'ar':['، حط','، خليه','نحب'],'tn':[', 7ot',', a3mlou','n7eb','5allih']}[l]; seq=J(R.choice(a),tk,R.choice(b),cc)
    else: a={'fr':['je trouve que','je pense que','et si','j\'aimerais que'],'en':['i think','what if','i would prefer'],'ar':['اظن','نحب لو'],'tn':['n7es elli','n7eb']}[l]; b={'fr':['serait mieux en','était','soit','devrait être'],'en':['would look better in','was','should be'],'ar':['يكون احسن ب','يكون'],'tn':['ykoun','ywalli','ykoun 5ir b']}[l]; seq=J(R.choice(a),tk,R.choice(b),cc)
    return seq,lab(act='color',tgt=t,col=k,mod=m)
@g(4)
def toosize(l): # "the logo is too small"
    t=R.choice('title text button image logo section products this price icon header footer banner subtitle'.split()); v=R.choice(['bigger','smaller']); z={'bigger':{'fr':['trop petit','trop petite','trop petits','pas assez grand','on ne voit pas bien'],'en':['too small','not big enough','tiny'],'ar':['صغير برشا','صغير جدا'],'tn':['sghir barcha','sghira barcha','mouch dhaher']},'smaller':{'fr':['trop grand','trop grande','trop gros','énorme'],'en':['too big','too large','huge'],'ar':['كبير برشا','كبير جدا'],'tn':['kbir barcha','kbira barcha']}}[v][l]
    x={'bigger':{'fr':[', mets le plus grand',', agrandis le',''],'en':[', make it bigger',''],'ar':['، كبرو',''],'tn':[', kabrou','']},'smaller':{'fr':[', mets le plus petit',', réduis le',''],'en':[', make it smaller',''],'ar':['، صغرو',''],'tn':[', saghrou','']}}[v][l]
    return J(pick(T,t,l),{'fr':R.choice(['est','sont','','est vraiment']),'en':R.choice(['is','are','is way']),'ar':'','tn':''}[l],R.choice(z),R.choice(x)),lab(act='size',tgt=t,val=v)
@g(3)
def dislike(l): # "i dont like this button, remove it"
    t=R.choice(DELABLE); a={'fr':['je n\'aime pas','j\'aime pas','je n\'ai pas besoin de','je veux plus'],'en':['i dont like','i don\'t need','i hate','i dont need'],'ar':['لا يعجبني','ما عجبنيش','ما نحبش'],'tn':['ma3jebnich','ma n7ebech','ma nes7a9ch']}[l]; b={'fr':[', supprime le',', enlève le',', vire ça',''],'en':['remove it',', delete it',', take it off'],'ar':['، احذفه','نحيه','، امسحه'],'tn':[', na7ih','na77ih',', fass5ou']}[l]
    return J(R.choice(a),pick(T,t,l),R.choice(b)),lab(act='del',tgt=t)
@g(3)
def ngrid(l):
    n=S(num(l),'NUM'); p={'fr':'produits','en':'products','ar':'منتجات','tn':'produits'}[l]; k=R.choice(['products','products','special','section']); 
    w={'products':{'fr':['dans une grille','en grille','dans une nouvelle grille'],'en':['in a grid','in a new grid'],'ar':['في شبكة','في شبكة جديدة'],'tn':['fi grille','fi grille jdida']},'special':{'fr':['dans un slider','en slider'],'en':['in a slider'],'ar':['في سلايدر'],'tn':['fi slider']},'section':{'fr':['dans une section'],'en':['in a section'],'ar':['في قسم'],'tn':['fi section']}}[k][l]
    return J(pick(V,'add',l),{'fr':R.choice(['','moi']),'en':'','ar':'','tn':''}[l],n,p,R.choice(w)),lab(act='add',tgt='products' if k=='section' else k)
@g(3)
def color_ask(l): # a change without a colour: "éclaircis le fond"
    m=R.choice(['light','dark']); t=R.choice(['bg','bg','section','button','title','text']); v={'light':{'fr':'éclaircis|rends plus clair|plus clair','en':'lighten|make lighter|brighten','ar':'فتح|خلي افتح','tn':'fatta7|a3mel aftah'},'dark':{'fr':'assombris|rends plus foncé|fonce|plus sombre','en':'darken|make darker','ar':'غمق|خلي اغمق','tn':'ghamma9|a3mel aghma9'}}[m][l]
    v=R.choice(v.split('|')); tk=pick(T,t,l)
    if l=='en' and v.startswith('make'): v,z='make',v.split()[1]; return J(v,tk,amt(l),z),lab(act='color',tgt=t,mod=m)
    return J(v,*R.sample([tk,amt(l)],2)),lab(act='color',tgt=t,mod=m)
@g(24)
def add(l):
    t=R.choices(ADDABLE,ADDW)[0]; wh='none'; sc='none'; w=[]; n=[]; x=[]; ph=pick(T,t,l); r=R.random(); val='none'
    if t in('products','special','rope','ring','wheel','chain','bath','walk') and r<.3:
        n=J({'fr':'avec','en':'with','ar':'فيه|مع|ب','tn':'fih|b|fiha|avec'}[l].split('|')[0] if l!='tn' else R.choice(['fih','b','fiha','avec']),S(num(l),'NUM'),{'fr':'produits','en':'products','ar':'منتجات','tn':'produits'}[l])
    elif t in('title','text','button','subtitle','image','icon','bag','menu') and r<.25: wh=R.choice(['header','footer','section','banner']); w=O(pick(WH,wh,l))
    elif t in('title','text','button','subtitle','band') and r<.72: x=S(text(l),'TXT') if R.random()<.38 else (qt(text(l),'TXT') if R.random()<.6 else J({'fr':R.choice(['qui dit','avec écrit','avec le texte','où il y a écrit']),'en':R.choice(['that says','saying','with the text']),'ar':R.choice(['مكتوب فيه','يقول']),'tn':R.choice(['mektoub fih','fih','y9oul'])}[l],S(text(l),'TXT')))
    elif t in('banner','products','photos','textsec','special','empty','section') and r<.5:
        a=R.choice(['last','first','this']); sc={'last':'last','first':'first','this':'this'}[a]
        w=O(R.choice({'last':{'fr':['à la fin','en bas de la page','tout en bas'],'en':['at the end','at the bottom','at the bottom of the page'],'ar':['في الاخير','في اخر الصفحة','اسفل الصفحة'],'tn':['fel le5er','louta','ta7t']},'first':{'fr':['au début','en haut de la page','tout en haut'],'en':['at the top','at the beginning','at the top of the page'],'ar':['في الاول','في اعلى الصفحة'],'tn':['fel louwel','fou9','mel fou9']},'this':{'fr':['ici','après cette section','en dessous','juste ici'],'en':['here','after this section','below this','right here'],'ar':['هنا','هوني','تحت هذا القسم'],'tn':['houni','hne','ba3d el section hedhi']}}[a][l]))
    v=pick(V,'add',l)
    if t in SPEC and R.random()<.4: ph=J({'fr':R.choice(['une section avec','la section','une section','une animation avec','un slider avec']),'en':R.choice(['a section with','the section','a slider with']),'ar':R.choice(['قسم فيه','قسم']),'tn':R.choice(['section fiha','section b','section'])}[l],pick(T,t,l)); return J(v,ph,n,x,w),lab(act='add',tgt=t,wh=wh,sc=sc if sc!='this' else 'this')
    if n and R.random()<.3 and t in('products','special'): return J(v,ph,S(R.choice(['6','8','4','12','3']),'NUM'),{'fr':'produits','en':'products','ar':'منتجات','tn':'produits'}[l]),lab(act='add',tgt=t)
    k={'last':'last','first':'first'}.get(sc,sc)
    return J(v,R.choice(ONw[l].split('|')) if ' ' not in ph and R.random()<.6 else '',ph,n,x,w),lab(act='add',tgt=t,wh=wh,sc=k)
@g(14)
def dele(l):
    t=R.choice(DELABLE); sc='none'; wh='none'; w=[]; tk=O(pick(T,t,l))
    if t in('section','product','title','image','button') and R.random()<.5: tk,sc=scoped(l,t)
    elif t in('title','text','button','image','logo','bag') and R.random()<.3: wh=R.choice(list(WH)); w=O(pick(WH,wh,l))
    elif t in('text','button','image','title','price') and R.random()<.2: sc='all'; tk=O({'fr':{'text':'tous les textes','button':'tous les boutons','image':'toutes les images','title':'tous les titres','price':'tous les prix'},'en':{'text':'all the texts','button':'all buttons','image':'all the images','title':'all titles','price':'all prices'},'ar':{'text':'كل النصوص','button':'كل الازرار','image':'كل الصور','title':'كل العناوين','price':'كل الاسعار'},'tn':{'text':'les textes lkol','button':'les boutons lkol','image':'tsawer lkol','title':'les titres lkol','price':'les prix lkol'}}[l][t])
    elif t=='product' and R.random()<.6: tk=J({'fr':R.choice(['le produit','l\'article','']),'en':R.choice(['the product','the','']),'ar':'المنتج','tn':R.choice(['el produit',''])}[l],S(R.choice(NAMES),'NAM')) 
    if t=='product' and len(tk)<2: t='product'
    if t=='this' and R.random()<.3: tk=O({'fr':'le','en':'it','ar':'ها','tn':'ha'}[l])
    return J(pick(V,'del',l),tk,w),lab(act='del',tgt=t,sc=sc,wh=wh)
MOODS='summer winter_ autumn spring lux joyful calm ramadan kids nature romantic pro vintage neon'.split()
@g(14)
def mood(l):
    m=R.choice(MOODS); w=pick(VAL,m,l); s_={'fr':['le site','la page','mon site','la boutique','tout','','ça'],'en':['the site','the page','my website','the shop','everything','it',''],'ar':['الموقع','الصفحة','السيت','المتجر',''],'tn':['el site','el page','el boutique','']}[l]; s_=R.choice(s_)
    f={'fr':[['je veux une ambiance',w],['donne une ambiance',w,'à',s_],['rends',s_,'plus',w],['mets',s_,'en ambiance',w],['je veux un style',w],['fais quelque chose de',w],['une ambiance',w],['ambiance',w],['je veux que',s_,'fasse',w],['style',w],['fais sentir',w],['fais un truc',w],['ça doit faire',w],['un look',w],['inspire toi de',w],[s_,'pas assez',w]],
     'en':[['make it feel like',w],['i want a',w,'vibe'],['give',s_,'a',w,'look'],['make',s_,'more',w],['make',s_,'look',w],['something',w],[w,'vibes'],['a',w,'style'],['make it feel',w],['i want it',w],[s_,'should feel',w],['do something',w],['not',w,'enough']],
     'ar':[['نحب جو',w],['اجعل',s_,w],['اريد ستايل',w],['خلي',s_,w,'اكثر'],['ستايل',w],['اعطي',s_,'جو',w]],
     'tn':[['n7eb jaw',w],['rod',s_,w],['a3mel style',w],['n7eb',s_,'ykoun',w],['style',w],['ambiance',w],['a3mel 7aja',w],['5alli',s_,w,'akther']]}[l]
    return J(*R.choice(f)),lab(act='theme',val=m)
@g(7)
def vague(l): # what people say when they do not know the words
    k=R.choice(['empty','bore','tight','pale','sell']); 
    x={'empty':{'fr':['c\'est trop vide','la page est vide','il manque quelque chose','ajoute quelque chose de beau','remplis la page','mets quelque chose ici','il y a trop de vide'],'en':['it is too empty','the page looks empty','something is missing','add something nice','fill the page','put something here','its so empty'],'ar':['الصفحة فارغة','ناقص حاجة','اضف شيئا جميلا','فارغة برشا'],'tn':['el page fergha','na9sa 7aja','zid 7aja mezyena','fergha barcha','7ot 7aja houni']},
     'bore':{'fr':['c\'est moche','c\'est ennuyeux','c\'est trop triste','c\'est fade','ça manque de couleurs','ça manque de vie','mets de la couleur','c\'est trop simple'],'en':['it is boring','this looks boring','it is ugly','too plain','it needs more color','add some life','it looks sad','make it pop'],'ar':['ممل','بشع','ينقصه الوان','باهت','حزين'],'tn':['mouch mezyen','ennuyeux','5ayeb','na9ess alwen','7zin','fade']},
     'tight':{'fr':['c\'est trop serré','donne plus d\'espace','plus d\'air','la section est trop serrée'],'en':['it is too tight','give it more space','more breathing room','too cramped','add more space'],'ar':['ضيقة برشا','زيد مساحة','اعط مساحة اكثر'],'tn':['dhay9a','zid espace','m7achya barcha']},
     'pale':{'fr':['on ne voit pas bien le texte','le texte ne se lit pas','je n\'arrive pas à lire','c\'est écrit trop petit','illisible'],'en':['i cant read the text','the text is not readable','hard to read','i cant see the words','the writing is too small'],'ar':['لا استطيع القراءة','النص لا يقرا','الكتيبة موش واضحة'],'tn':['ma nejemch na9ra','el ktiba mouch wadh7a','ma yetthharch el texte']},
     'sell':{'fr':['ça ne fait pas sérieux','ça fait amateur','ça ne donne pas confiance'],'en':['it looks cheap','it looks amateur','it does not look serious'],'ar':['لا يبدو جديا','يبان رخيص'],'tn':['mouch serieux','ydhaher r5is','ya3mel amateur']}}[k][l]
    return O(R.choice(x)),{'empty':lab(act='add',tgt='special'),'bore':lab(act='theme',val='joyful'),'tight':lab(act='size',tgt='section',val='bigger'),'pale':lab(act='size',tgt='text',val='bigger'),'sell':lab(act='theme',val='pro')}[k]
@g(11)
def move(l):
    t=R.choice('title text text text button image section section section logo this price name products icon video banner block subtitle bag menu'.split()); v=R.choice(['left','right','center','up','down','up','down','front','behind']); sc='none'; tk=O(pick(T,t,l))
    if t=='section': v=R.choice(['up','down']); 
    if t=='section' and R.random()<.5: tk,sc=scoped(l,'section')
    elif t=='section' and R.random()<.25: t=R.choice(['products','photos','banner','textsec']); tk=O({'fr':'la section','en':'the','ar':'قسم','tn':'section'}[l])+O(pick(T,t,l).split()[-1])
    vb=pick(V,'move',l); z=O(pick(VAL,v,l))
    if l=='fr' and v in('up','down') and R.random()<.5: return J({'up':R.choice(['monte','remonte','fais monter']),'down':R.choice(['descends','baisse','fais descendre'])}[v],tk),lab(act='move',tgt=t,sc=sc,val=v)
    if v=='center' and R.random()<.4: return J({'fr':'centre','en':'center','ar':'وسط','tn':'centri'}[l],tk),lab(act='move',tgt=t,sc=sc,val=v)
    if vb.split()[0] in('monte','descends'): vb='bouge'
    if v in('left','right','up','down') and t!='section' and R.random()<.55:
        px=J({'fr':R.choice(['de','','de']),'en':R.choice(['by','']),'ar':'ب','tn':R.choice(['b',''])}[l],S(str(R.choice([5,10,15,20,25,30,40,50,60,80,100,150,200])),'NUM'),R.choice(['px','px','pixels','pixel'])) if R.random()<.4 else []
        a=amt(l,.85) if not px else ''; seq=[vb,tk]+R.choice([[a,z,px],[z,a,px],[a,px,z]]) if R.random()<.85 else [vb,a,tk,z,px]
        return J(*seq),lab(act='move',tgt=t,sc=sc,val=v)
    return J(vb,tk,z),lab(act='move',tgt=t,sc=sc,val=v)
@g(4)
def copy(l):
    t=R.choice('section section title button image products this product text banner'.split()); sc='none'; tk=O(pick(T,t,l))
    if t=='section' and R.random()<.4: tk,sc=scoped(l,'section')
    return J(pick(V,'copy',l),tk),lab(act='copy',tgt=t,sc=sc)
@g(9)
def font(l):
    t=R.choice(['none','none','title','text','button','all','name','price','logo','this']); wh='none'; w=[]; f={'fr':'la police|la typo|police|l\'écriture|une police|la font|font','en':'the font|font|typeface|the typography|a font','ar':'الخط|خط|نوع الخط|الفونت','tn':'el font|el police|police|el 5att|font'}[l]; f=R.choice(f.split('|'))
    tk=[] if t=='none' else J({'fr':R.choice(['de','du','des','pour']),'en':R.choice(['of','for']),'ar':R.choice(['متاع','ل','']),'tn':R.choice(['mta3','lel'])}[l],pick(T,t,l)); val='none'; vb=pick(V,'set',l)
    if R.random()<.5: z=J({'fr':R.choice(['en','par','avec','',', mets','plus']),'en':R.choice(['to','with','']),'ar':R.choice(['الى','ب','']),'tn':R.choice(['b','','en'])}[l],S(R.choice(FONTS),'FONT'),{'fr':'partout','en':'everywhere','ar':'في كل مكان','tn':'partout'}[l] if t=='none' and R.random()<.3 else '')
    else: val=R.choice(['elegant','modern','hand','strong']); z=J({'fr':R.choice(['','plus','','très']),'en':R.choice(['to something','','more','']),'ar':'','tn':R.choice(['','aktar'])}[l],pick(VAL,val,l))
    if l=='en' and val!='none' and R.random()<.5: return J(R.choice(['use','i want','set','give me']),'a',pick(VAL,val,l),'font',J('for the',T[t][l][1]) if t!='none' else ''),lab(act='font',tgt=t,val=val)
    if not z or R.random()<.06: z=[]; val='none'
    return J(vb,f,tk,z),lab(act='font',tgt=t,val=val)
@g(4)
def font2(l): # "titles in Anton"
    t=R.choice(['title','title','text','button','logo','price','name']); f=S(R.choice(FONTS),'FONT')
    return J(pick(V,'set',l) if R.random()<.5 else '',pick(T,t,l),{'fr':R.choice(['en','en','avec']),'en':'in','ar':R.choice(['بخط','ب']),'tn':R.choice(['en','b'])}[l],f),lab(act='font',tgt=t)
@g(9)
def size(l):
    t=R.choice('title title text button image logo section products this price icon header footer banner all subtitle video bag'.split()); v=R.choice(['bigger','smaller']); sc='none'; tk=O(pick(T,t,l))
    if t=='section' and R.random()<.4: tk,sc=scoped(l,'section')
    if R.random()<.35: 
        vb={'bigger':{'fr':'agrandis|agrandir|grossis|augmente la taille de|élargis','en':'enlarge|increase the size of|scale up|grow','ar':'كبر|زيد في حجم|كبرلي','tn':'kabber|kabar|kabberli|zid fel taille mta3'},'smaller':{'fr':'réduis|rapetisse|diminue|diminue la taille de|rétrécis','en':'shrink|reduce|decrease the size of|scale down','ar':'صغر|نقص من حجم|صغرلي','tn':'sagher|na99es|sagherli|sghar'}}[v][l]; seq=J(R.choice(vb.split('|')),*(R.sample([tk,amt(l)],2)))
    else: seq=J(pick(V,'set',l),tk,amt(l),pick(VAL,v,l))
    if R.random()<.08: seq=J(pick(V,'set',l),tk,{'fr':'en taille','en':'to size','ar':'حجم','tn':'taille'}[l],S(str(R.randint(12,140)),'NUM')); v='none'
    return seq,lab(act='size',tgt=t,sc=sc,val=v)
@g(15)
def write(l):
    t=R.choices(['title','text','button','subtitle','logo','band','this','none','banner'],[9,5,6,2,3,1,2,3,1])[0]; tk=O(pick(T,t,l)) if t!='none' else []; x=text(l); q=R.random()<.55; X=qt(x,'TXT') if q else S(x,'TXT'); sc=wh='none'
    if t=='title' and R.random()<.12: tk,sc=scoped(l,'title')
    elif t!='none' and R.random()<.12: wh=R.choice(['header','footer','banner','section']); tk=tk+O(pick(WH,wh,l))
    dans={'fr':R.choice(['dans','sur','comme']),'en':R.choice(['in','on','as']),'ar':R.choice(['في','على']),'tn':R.choice(['fi','fel','3la'])}[l]; par={'fr':R.choice(['par','en','à']),'en':R.choice(['to','with','into']),'ar':R.choice(['الى','ب']),'tn':R.choice(['b','rodou','l'])}[l]; r=R.random()
    wr={'fr':['écris','ecris','note','écrire','marque'],'en':['write','type','say'],'ar':['اكتب','اكتبلي'],'tn':['ekteb','okteb','ektebli']}[l]; ch={'fr':['change','remplace','modifie','renomme'],'en':['change','replace','rename','set'],'ar':['غير','بدل','استبدل'],'tn':['badel','badelli','rod']}[l]
    if t=='none': seq=J(R.choice(wr),X)
    elif r<.4: seq=J(R.choice(wr),X,dans,tk)
    elif r<.55: seq=J(R.choice(wr),dans,tk,X)
    elif r<.88: seq=J(R.choice(ch),tk,par,X)
    else: seq=J(tk,{'fr':R.choice(['doit être','devient',':','=','c\'est']),'en':R.choice(['should be','should say',':','=']),'ar':R.choice([':','يكون']),'tn':R.choice([':','ywalli'])}[l],X)
    return seq,lab(act='write',tgt=t,sc=sc,wh=wh)
@g(2)
def write2(l): # change X en Y
    a,b=text(l),text(l); 
    return J({'fr':R.choice(['remplace','change']),'en':R.choice(['replace','change']),'ar':R.choice(['بدل','استبدل']),'tn':'badel'}[l],qt(a,'NAM'),{'fr':'par','en':R.choice(['with','by','to']),'ar':'ب','tn':'b'}[l],qt(b,'TXT')),lab(act='write')
@g(6)
def count(l):
    p={'fr':'produits|articles|images','en':'products|items|images','ar':'منتجات|صور','tn':'produits|tsawer|articles'}[l]; p=R.choice(p.split('|')); n=S(num(l),'NUM'); w={'fr':['','dans la grille','ici','dans cette section','sur le slider'],'en':['','in the grid','here','in this section','in the slider'],'ar':['','في الشبكة','هنا'],'tn':['','fel grille','houni','fel slider']}[l]
    v={'fr':'mets|affiche|montre|je veux|garde|il faut|passe à','en':'show|put|display|i want|keep|have|make it','ar':'حط|اعرض|نحب|خلي','tn':'7ot|n7eb|5alli|warri|affichi'}[l]
    return J(R.choice(v.split('|')),{'fr':R.choice(['','seulement']),'en':R.choice(['','only']),'ar':'','tn':R.choice(['','kahaw'])}[l],n,p,R.choice(w)),lab(act='count')
@g(5)
def cols(l):
    c={'fr':'colonnes|par ligne|produits par ligne|colonne|par rangée','en':'columns|per row|products per row|column|in a row','ar':'اعمدة|في السطر|منتجات في السطر|عمود','tn':'colonnes|fel ligne|produits fel ligne|fi kol ligne'}[l]; v={'fr':'mets|en|sur|avec|je veux|fais|passe la grille en|affiche les produits sur','en':'use|in|show|with|make it|make the grid|put the products in','ar':'حط|في|نحب|خلي المنتجات في|على','tn':'7ot|fi|n7eb|3la|5alli el produits fi|en'}[l]
    return J(R.choice(v.split('|')),S(num(l),'NUM'),R.choice(c.split('|'))),lab(act='cols')
@g(7)
def form(l):
    v=R.choice('slide mix rows mess cat tvf film simple'.split()); t={'fr':'les produits|la grille|produits|les articles','en':'the products|the grid|products','ar':'المنتجات|الشبكة','tn':'les produits|el grille|el produits'}[l]; vb={'fr':'mets|affiche|présente|range|montre|organise','en':'show|put|display|arrange|make','ar':'حط|اعرض|رتب|خلي','tn':'7ot|warri|affichi|5alli|organisi'}[l]
    return J(R.choice(vb.split('|')),R.choice(t.split('|')),pick(VAL,v,l)),lab(act='form',tgt='products',val=v)
@g(11)
def price(l):
    n=S(num(l,False),'NUM'); cur=R.choice(['dt','dt','dinars','','','tnd','د','dinar','euros'] if l!='ar' else ['دينار','','د ت','دنانير']); allp=R.random()<.3; sc='all' if allp else 'none'
    nm=[] if R.random()<.12 else S(R.choice(NAMES),'NAM'); r=R.random()
    if allp: p=O({'fr':R.choice(['tous les produits','tous les prix','chaque produit','tout']),'en':R.choice(['all products','every product','all prices','everything']),'ar':R.choice(['كل المنتجات','كل الاسعار']),'tn':R.choice(['les produits lkol','kol produit','lkol'])}[l])
    else: p=nm or O({'fr':'ce produit','en':'this product','ar':'هذا المنتج','tn':'el produit hedha'}[l]); sc='none' if nm else 'this'
    P={'fr':R.choice(['le prix de','le prix du','prix','le prix','le tarif de']),'en':R.choice(['the price of','price of','the price for']),'ar':R.choice(['سعر','ثمن','السعر متاع']),'tn':R.choice(['prix mta3','el prix mta3','soum','el soum mta3','souma'])}[l]; A={'fr':R.choice(['à','a','en','=','est']),'en':R.choice(['to','at','is','=']),'ar':R.choice(['الى','ب','هو','']),'tn':R.choice(['b','l','','='])}[l]
    if r<.6: seq=J(pick(V,'set',l),P,p,A,n,cur)
    elif r<.85: seq=J(R.choice(V['set'][l]),p,A,n,cur or {'fr':'dt','en':'dt','ar':'دينار','tn':'dt'}[l])
    else: seq=J(p,{'fr':R.choice(['coûte','coute','à']),'en':R.choice(['costs','for']),'ar':'ب','tn':'b'}[l],n,cur or 'dt')
    return seq,lab(act='price',tgt='price' if 0 else 'product',sc=sc)
@g(7)
def sale(l):
    n=S(str(R.choice([5,10,15,20,25,30,40,50,60,70])),'NUM')+O(R.choice(['%','%','%',{'fr':'pourcent','en':'percent','ar':'بالمئة','tn':'fel mya'}[l]])); sc='none'; r=R.random()
    if r<.4: p=O({'fr':R.choice(['sur tout','sur tous les produits','partout','sur tout le site']),'en':R.choice(['on everything','on all products','on the whole shop']),'ar':R.choice(['على كل المنتجات','على الكل']),'tn':R.choice(['3la kol chay','3al produits lkol','3la lkol'])}[l]); sc='all'
    elif r<.75: p=J({'fr':'sur','en':'on','ar':'على','tn':'3la'}[l],S(R.choice(NAMES),'NAM'))
    else: p=[]
    k={'fr':R.choice(['une promo de','une réduction de','une remise de','un rabais de','des soldes de','-','promo','solde']),'en':R.choice(['a discount of','a sale of','discount','-','a promo of','sale']),'ar':R.choice(['تخفيض','خصم','تخفيضات','سولد']),'tn':R.choice(['promo','remise','solde','ta5fidh','réduction'])}[l]
    if l=='en' and R.random()<.4: return J(R.choice(['put','add','give','make']),n,R.choice(['off','discount','sale']),p),lab(act='sale',sc=sc,tgt='product')
    if R.random()<.12: 
        return J({'fr':R.choice(['enlève la promo','supprime les soldes','arrête la remise','plus de promo']),'en':R.choice(['remove the discount','stop the sale','no more discount','cancel the promo']),'ar':R.choice(['نحي التخفيض','احذف الخصم']),'tn':R.choice(['na7i el promo','na77i el remise','7abbes el solde'])}[l],p),lab(act='sale',sc=sc,tgt='product',val='less')
    return J(pick(V,'add',l) if R.random()<.8 else '',k,n,p),lab(act='sale',sc=sc,tgt='product')
@g(6)
def product(l):
    v=R.choice(V['add'][l]); r=R.random(); ph=pick(T,'product',l) if l!='fr' else R.choice(['un produit','un nouveau produit','un article','produit'])
    nm=S(R.choice(NAMES),'NAM') if r<.6 else []; q=R.random()<.4 and nm; mid={'fr':R.choice(['appelé','nommé','','qui s\'appelle']),'en':R.choice(['called','named','']),'ar':R.choice(['اسمه','']),'tn':R.choice(['esmou',''])}[l] if nm else ''
    pr=J({'fr':'à','en':R.choice(['at','for']),'ar':'ب','tn':'b'}[l],S(num(l,False),'NUM'),{'fr':'dt','en':'dt','ar':'دينار','tn':'dt'}[l]) if nm and R.random()<.5 else []
    return J(v,ph,mid,(O('"')+nm+O('"')) if q else nm,pr),lab(act='product',tgt='product')
@g(4)
def prename(l):
    return J({'fr':R.choice(['renomme','change le nom de','appelle','change le nom du produit','renomme le produit']),'en':R.choice(['rename','change the name of','rename the product','call the product']),'ar':R.choice(['غير اسم','بدل اسم','بدل اسم المنتج']),'tn':R.choice(['badel esm','badel esm el produit','sammi'])}[l],S(R.choice(NAMES),'NAM'),{'fr':R.choice(['en','par']),'en':R.choice(['to','as']),'ar':R.choice(['الى','ب']),'tn':R.choice(['b','l'])}[l],(qt if R.random()<.4 else S)(R.choice(NAMES+[text(l)]),'TXT')),lab(act='prename',tgt='product')
@g(4)
def desc(l):
    return J({'fr':R.choice(['mets la description de','change la description du produit','description de','écris la description de']),'en':R.choice(['set the description of','change the description of','write the description of','description of']),'ar':R.choice(['بدل وصف','اكتب وصف','وصف']),'tn':R.choice(['badel description mta3','ekteb description mta3','description mta3'])}[l],S(R.choice(NAMES),'NAM'),(qt(text(l),'TXT') if R.random()<.6 else J(':',S(text(l),'TXT')))),lab(act='desc',tgt='product')
@g(4)
def sold(l):
    b=R.random()<.3; n=S(R.choice(NAMES),'NAM') if R.random()<.8 else O({'fr':'ce produit','en':'this product','ar':'هذا المنتج','tn':'el produit hedha'}[l])
    z={0:{'fr':['en rupture de stock','épuisé','est fini','en rupture','vendu','n\'est plus disponible'],'en':['as sold out','sold out','out of stock','is finished','is not available'],'ar':['نفذ','غير متوفر','وفى','نفذت الكمية'],'tn':['wfa','epuisé','en rupture','kmel','mouch mawjoud']},1:{'fr':['de nouveau disponible','en stock','est disponible','revient en stock'],'en':['back in stock','available again','in stock','is available'],'ar':['متوفر','رجع','موجود'],'tn':['mawjoud','disponible','rja3','en stock']}}[int(b)][l]
    return J(R.choice([pick(V,'set',l),'','']),n,R.choice(z)),lab(act='instock' if b else 'sold',tgt='product')
def simple(name,w,d,**k):
    G[name]=(lambda l:(J(R.choice(d[l].split('|'))),lab(act=k.get('act',name),**{a:b for a,b in k.items() if a!='act'})),w)
simple('undo',4,{'fr':'annule|annuler|reviens en arrière|retour|défais|annule ça|annule la dernière action|remets comme avant|reviens|non annule|retour en arrière|c\'était mieux avant','en':'undo|undo that|undo that please|go back|revert|cancel that|put it back|undo the last change|as it was before|cancel|it was better before','ar':'تراجع|ارجع|الغاء|رجع كيف كان|رجعها|ارجع للخلف|رجع كي قبل|الغ التغيير','tn':'rajja3|rja3|annuli|raja3ha|rajja3 kima kenet|undo|rod kima kbal|raje3 lewra|rajja3li'})
simple('redo',2,{'fr':'refais|rétablis|rétablir|remets le changement|refais ce que tu as annulé|avance','en':'redo|redo that|do it again|put the change back|redo the last change','ar':'اعد|اعادة|اعد التغيير|رجع التغيير','tn':'redo|3awedha|rétabli|3awed el changement'})
simple('preview',3,{'fr':'aperçu|montre le site|voir le site|prévisualise|ouvre l\'aperçu|je veux voir le résultat|affiche le site|montre moi','en':'preview|show me the site|preview the site|open the preview|let me see the website|show the result','ar':'معاينة|وريني السيت|اعرض الموقع|شوف الموقع|افتح المعاينة','tn':'warini el site|apercu|warrini|n7eb nchouf el site|preview|7ell el apercu'})
simple('help',3,{'fr':'aide|que peux-tu faire|qu\'est-ce que tu sais faire|comment ça marche|aide-moi|tu fais quoi|quelles commandes|c\'est quoi que tu peux faire','en':'help|what can you do|how does it work|what do you know|help me|show me the commands|what are the commands','ar':'مساعدة|شنوا تنجم تعمل|ماذا يمكنك ان تفعل|ساعدني|كيفاش تخدم|عاوني','tn':'chnowa tnajem ta3mel|3awenni|kifeh te5dem|aide|chneya ta3ref ta3mel|help|chnia el commandes'})
@g(4)
def newpage(l):
    r=R.random(); nm=[]; v=pick(V,'add',l); p={'fr':'une page|une nouvelle page|page','en':'a page|a new page|page','ar':'صفحة|صفحة جديدة','tn':'page|page jdida'}[l]
    if r<.6: nm=J({'fr':R.choice(['appelée','nommée','','qui s\'appelle']),'en':R.choice(['called','named']),'ar':R.choice(['اسمها','']),'tn':R.choice(['esmha',''])}[l],S(R.choice(['contact','à propos','about','blog','faq','اتصل بنا','collection','nos magasins','livraison','من نحن','galerie','avis']),'TXT'))
    return J(v,R.choice(p.split('|')),nm),lab(act='newpage',tgt='page')
@g(4)
def goto(l):
    v={'fr':'va à|va sur|ouvre|aller à|montre|affiche|emmène moi à|va dans','en':'go to|open|show|take me to|switch to','ar':'اذهب الى|افتح|حل|امشي ل|وريني','tn':'7ell|7el|emchi l|ouvri|warini'}[l]; k=R.choice(list(PG))
    if R.random()<.25: return J(R.choice(v.split('|')),{'fr':'la page','en':'the page','ar':'صفحة','tn':'page'}[l],S(R.choice(['contact','blog','faq','collection','livraison','about']),'NAM')),lab(act='goto',tgt='page')
    return J(R.choice(v.split('|')),pick(PG,k,l)),lab(act='goto',tgt='page',val=k)
@g(3)
def rename(l):
    return J({'fr':R.choice(['renomme le site en','change le nom du site en','appelle mon site','le nom de la boutique est','change le nom de la boutique en','nomme le site']),'en':R.choice(['rename the site to','change the site name to','call my shop','the shop name is','rename my website','change the name of the shop to']),'ar':R.choice(['غير اسم الموقع الى','بدل اسم المحل ب','سمي الموقع','اسم المتجر']),'tn':R.choice(['badel esm el site b','sammi el site','esm el boutique','badel esm el boutique l'])}[l],(qt if R.random()<.4 else S)(' '.join(text(l).split()[:3]),'TXT')),lab(act='rename',tgt='logo')
@g(3)
def opacity(l):
    t=R.choice('image text title block button section this card logo header'.split()); v=R.choice(['less','less','more']); tk=O(pick(T,t,l))
    if R.random()<.35: return J({'fr':R.choice(['opacité de','mets l\'opacité de']),'en':R.choice(['opacity of','set the opacity of']),'ar':'شفافية','tn':'opacité mta3'}[l],tk,{'fr':'à','en':'to','ar':'الى','tn':'b'}[l],S(str(R.randrange(10,101,5)),'NUM'),R.choice(['%',''])),lab(act='opacity',tgt=t)
    return J(pick(V,'set',l),tk,amt(l,.25),pick(VAL,v,l)),lab(act='opacity',tgt=t,val=v)
@g(5)
def photo(l):
    t=R.choice(['bg','bg','section','banner','header','footer','image','product','title','none','logo']); sc='none'; ph={'fr':'une photo|une image|ma photo|mon image','en':'a photo|an image|a picture|my photo','ar':'صورة|تصويرة|صورتي','tn':'taswira|photo|image|taswirti'}[l]; inn={'fr':'dans|sur|en|comme|derrière','en':'in|on|as|behind','ar':'في|على|ك','tn':'fi|fel|3la|ka|wra'}[l]
    if t=='bg': 
        z={'fr':R.choice(['une photo de fond','une image de fond','une photo en fond','une image en arrière-plan','une photo derrière la section']),'en':R.choice(['a background photo','a background image','a photo in the background','an image as background']),'ar':R.choice(['صورة خلفية','صورة في الخلفية','تصويرة في الفون']),'tn':R.choice(['photo de fond','taswira fel background','image fel fond','taswira wra'])}[l]
        return J(R.choice(V['add'][l]+V['set'][l][:3]),z,pick(WH,R.choice(['section','page']),l) if R.random()<.25 else ''),lab(act='photo',tgt='bg')
    if t in('none','image'): return J({'fr':R.choice(['change la photo','remplace l\'image','importe une photo','choisis une image','change l\'image']),'en':R.choice(['change the photo','replace the image','upload a photo','choose a picture','upload an image']),'ar':R.choice(['غير الصورة','بدل التصويرة','حمل صورة']),'tn':R.choice(['badel el taswira','badel el photo','uploadi taswira','badel el image'])}[l]),lab(act='photo',tgt='image')
    return J(pick(V,'add',l),R.choice(ph.split('|')),R.choice(inn.split('|')),pick(T,t,l) if t!='product' else {'fr':'le produit','en':'the product','ar':'المنتج','tn':'el produit'}[l]),lab(act='photo',tgt=t)
@g(6)
def style(l):
    t=R.choice('title text button price subtitle this name logo all'.split()); v=R.choice(['bold','italic','underline','caps','bold']); neg=R.random()<.18
    if neg: return J(pick(V,'del',l),{'bold':{'fr':'le gras','en':'the bold','ar':'الخط العريض','tn':'el gras'},'italic':{'fr':'l\'italique','en':'the italic','ar':'الخط المائل','tn':'el italique'},'underline':{'fr':'le soulignement','en':'the underline','ar':'التسطير','tn':'el soulignement'},'caps':{'fr':'les majuscules','en':'the capitals','ar':'الحروف الكبيرة','tn':'les majuscules'}}[v][l]),lab(act='style',val=v,mod='less')
    return J(pick(V,'set',l),pick(T,t,l),pick(VAL,v,l)),lab(act='style',tgt=t,val=v)
@g(5)
def align(l):
    t=R.choice('title text price products button this'.split()); v=R.choice(['left','right','center']); a={'fr':'aligne|aligner|cale','en':'align|justify','ar':'محاذاة|صف|رتب','tn':'aligni|saffef'}[l]
    return J(R.choice(a.split('|')),pick(T,t,l),pick(VAL,v,l)),lab(act='align',tgt=t,val=v)
@g(6)
def corner(l):
    t=R.choice('button button button image card block this section'.split()); v=R.choice(['rounded','square','pill','rounded']); r=R.random()
    if r<.2: return J({'fr':'arrondis','en':'round','ar':'دور','tn':'dawer'}[l],{'fr':R.choice(['','les coins de']),'en':R.choice(['','the corners of']),'ar':R.choice(['','زوايا']),'tn':''}[l],pick(T,t,l)),lab(act='corner',tgt=t,val='rounded')
    if l=='en' and r<.5: return J(R.choice(['make','i want','use']),pick(VAL,v,l).split()[0],T[t][l][1]),lab(act='corner',tgt=t,val=v)
    return J(pick(V,'set',l),pick(T,t,l),pick(VAL,v,l)),lab(act='corner',tgt=t,val=v)
@g(7)
def theme(l):
    s={'fr':'le site|mon site|la boutique|tout le site|le thème|le style','en':'the site|my website|the whole site|the shop|the theme|the whole website','ar':'الموقع|السيت|المتجر|الموقع كامل|الثيم','tn':'el site|el site kolou|el boutique|el theme'}[l]; s=R.choice(s.split('|')); r=R.random(); v=pick(V,'set',l)
    if r<.35: c,k,m=colour(l); return J(v,s,{'fr':R.choice(['en','','dans les tons']),'en':'','ar':'','tn':R.choice(['','b','en'])}[l],[(x,'O') for x in c]),lab(act='theme',col=k,mod=m)
    if r<.6:
        m=R.choice(['dark','dark','light']); z={'dark':{'fr':R.choice(['sombre','en mode sombre','en mode nuit','dark']),'en':R.choice(['dark','dark mode','in dark mode']),'ar':R.choice(['داكن','الوضع الليلي','مظلم']),'tn':R.choice(['dark mode','sombre','mode nuit','dark'])},'light':{'fr':R.choice(['clair','en mode clair','lumineux']),'en':R.choice(['light','light mode','bright']),'ar':R.choice(['فاتح','الوضع النهاري']),'tn':R.choice(['light mode','clair','fete7'])}}[m][l]
        return J(R.choice([v,'']),s if R.random()<.8 else '',z),lab(act='theme',mod=m)
    k=R.choice(['elegant','modern','strong','hand']); return J(v,s,{'fr':'plus','en':'more','ar':'اكثر','tn':'aktar'}[l] if R.random()<.5 else '',pick(VAL,k,l)),lab(act='theme',val=k)
@g(12)
def template(l):
    k=R.choice(list(TP)); p=pick(TP,k,l); r=R.random()
    a={'fr':R.choice(['fais-moi un site de','crée une boutique de','je veux un site pour','fais une boutique de','je vends des','je vends','on vend des','j\'ai une boutique de','crée un site pour vendre des','utilise le modèle','change le modèle pour','une boutique de','je veux vendre des','mets le template']),'en':R.choice(['make me a site for','create a shop for','i want a website for','build a shop that sells','i sell','make a store for','use the template','switch to the template','a shop for','build me a site to sell','change the template to']),'ar':R.choice(['اعمل موقع','انشئ متجر','نحب سيت متاع','نبيع','اريد موقع لبيع','استعمل نموذج','بدل النموذج الى','متجر']),'tn':R.choice(['a3melli site mta3','n7eb site mta3','a3mel boutique mta3','nbi3','n7eb nbi3','7ot el template mta3','badel el template l','boutique mta3','site mta3'])}[l]
    return J(a,p,colour_tail(l) if 0 else ''),lab(act='template',val=k)
def colour_tail(l): return ''
@g(14)
def none(l):
    J1={'fr':'quel temps fait-il|bonjour|salut ça va|merci beaucoup|raconte moi une blague|qui es-tu|combien coûte un site|c\'est quoi la capitale de la france|je suis fatigué|tu es bête|quelle heure est-il|résous cette équation|bonne nuit|ok super|c\'est bien|oui|non|d\'accord|traduis cette phrase|appelle ma mère|envoie un email à mon client|combien de ventes aujourd\'hui|pourquoi le ciel est bleu|comment payer mes impôts|je ne sais pas|donne moi une idée de cadeau|qui a gagné le match|écris un poème sur la mer','en':'what is the weather|hello|hi how are you|thank you so much|tell me a joke|who are you|how much does it cost|what is the capital of france|i am tired|you are stupid|what time is it|solve this equation|good night|ok great|nice|yes|no|translate this sentence|call my mother|send an email to my client|how many sales today|why is the sky blue|i dont know|give me a gift idea|who won the game|write a poem about the sea','ar':'كيف الطقس|مرحبا|السلام عليكم|شكرا جزيلا|احكيلي نكتة|من انت|قداش الساعة|تصبح على خير|باهي برشا|نعم|لا|شنحوالك|ما هي عاصمة فرنسا|انا تعبان|ابعث رسالة لصديقي|كم عدد المبيعات اليوم','tn':'chna7welek|labes|salem|9addech el se3a|chkoun enti|a7kili nokta|behi barcha|ey|le|tesba7 3la 5ir|kifeh el ta9s|3tini fekra cadeau|chkoun rba7 el match|ena ta3ben|ab3ath email lel client|9addech be3na lyoum|ya3tik esa7a|cv'}[l]
    r=R.random()
    if r<.55: return J(R.choice(J1.split('|'))),lab()
    if r<.75: return S(text(l),'O'),lab()
    return O(' '.join(''.join(R.choice(JUNK) for _ in range(R.randint(2,8))) for _ in range(R.randint(1,3)))),lab()
def same(l,prev): # second command without its verb: "et un bouton", "et le footer"
    a=prev['act']
    if a=='add': t=R.choices(ADDABLE,ADDW)[0]
    elif a in('del','move','copy','size','style','align','corner','opacity','font'): t=R.choice('title text button image header footer section price logo subtitle'.split())
    else: return None
    return O(pick(T,t,l)),lab(act='same',tgt=t)
CONJ={'fr':['et','et','et','puis',',','.','et après','ensuite','et aussi',', et','+'],'en':['and','and','and','then',',','.','and then','also','and also',', and'],'ar':['و','و','ثم','،','.','وبعد','و زيد'],'tn':['w','w','ou','w ba3d',',','.','et','w zeda','ba3d','wa']}
names=[k for k in G]; wt=[G[k][1] for k in names]
def typo(w):
    if len(w)<4 or not w.isalpha(): return w
    i=R.randrange(len(w)-1); r=R.random(); c=w[i+1]
    if r<.3: return w[:i]+w[i+1:]
    if r<.55: return w[:i]+w[i+1]+w[i]+w[i+2:]
    if r<.75: return w[:i]+w[i]+w[i:]
    near={'a':'qz','e':'rz','i':'uo','o':'ip','u':'yi','s':'sd','c':'ck','t':'ry','n':'nb','m':'nm','r':'et','l':'kl'}.get(w[i],'aeiou'); return w[:i]+R.choice(near)+w[i+1:]
def retok(seq): # my words -> real tokens, each with its tag
    out=[]
    for w,t in seq:
        for x in TOK.findall(norm(w)): out.append((x,t if (x.isalnum() or t=='O' or t=='TXT') else t))
    return out
def sample():
    l=R.choices(L,W)[0]; n=R.choices([1,2,3],[62,29,9])[0]; toks=[]; starts=[]; labs=[]; prev=None
    a=O(R.choice(FILL_A[l]))
    for i in range(n):
        if i and l!='ar' and R.random()<.12: l=R.choice(('fr','tn','en'))
        s=None
        if prev and R.random()<.3: s=same(l,prev)
        if not s:
            k=R.choices(names,wt)[0]
            if n>1 and k in('none','help','undo','redo','preview','template') : k='color' if R.random()<.5 else 'add'
            s=G[k][0](l)
        seq,lb=s
        if i:
            c=R.choice(CONJ[l]); 
            if l=='ar' and c=='و' and seq and R.random()<.6 and seq[0][0][0] not in '"«“\':': seq=[('و'+seq[0][0],seq[0][1])]+seq[1:]
            else: seq=O(c)+seq
        else: seq=a+seq
        seq=retok(seq)
        if not seq: continue
        starts.append(len(toks)); toks+=seq; labs.append(lb); prev=lb if lb['act']!='same' else prev
    toks+=retok(O(R.choice(FILL_Z[l]))) if R.random()<.5 else []
    p=R.choice([0,0,.08,.16,.28]); toks=[(typo(w) if t=='O' and R.random()<p else w,t) for w,t in toks][:44]
    st=[1 if i in starts else 0 for i in range(len(toks))]; ok=[(s,x) for s,x in zip(starts,labs) if s<len(toks)]
    return [w for w,_ in toks],[t for _,t in toks],st,[x for _,x in ok]
if __name__=='__main__':
    for _ in range(25): t,g_,s,l=sample(); print(' '.join(('|'if a else '')+w+('' if b=='O' else '/'+b) for w,b,a in zip(t,g_,s)),[{k:v for k,v in x.items() if v!='none'} for x in l])
