// ---------- Languages ----------
// The site is written in English. To change a translation, edit the French or Arabic text here.
const LANGS = { ar: "العربية", fr: "Français", en: "English" };
const WORDS = {
  "Privacy": ["Confidentialité", "الخصوصية"], "Terms": ["Conditions", "الشروط"],
  // Welcome page
  "WebForge: create your own website": ["WebForge : créez votre site web", "WebForge: أنشئ موقعك"],
  "Menu": ["Menu", "القائمة"],
  "Why WebForge": ["Pourquoi WebForge", "لماذا WebForge"],
  "How it works": ["Comment ça marche", "كيف يعمل"],
  "What’s included": ["Ce qui est inclus", "ماذا يشمل"],
  "Products": ["Produits", "المنتجات"],
  "Templates": ["Modèles", "القوالب"],
  "Payments": ["Paiements", "الدفع"],
  "Delivery": ["Livraison", "التوصيل"],
  "Pricing": ["Tarifs", "الأسعار"],
  "Enterprise": ["Entreprise", "الشركات"],
  "Log in": ["Connexion", "تسجيل الدخول"],
  "Forge your next": ["Forgez votre", "ابنِ اليوم"],
  "website": ["site web", "موقعك"],
  "shop": ["boutique", "متجرك"],
  "brand": ["marque", "علامتك التجارية"],
  "big idea": ["grande idée", "فكرتك الكبيرة"],
  "Forge your next website": ["Forgez votre site web", "ابنِ اليوم موقعك"],
  "Dream big and build fast on WebForge.": ["Voyez grand et créez vite avec WebForge.", "احلم كبيرًا وابنِ بسرعة مع WebForge."],
  "Tunisia’s best commerce platform.": ["La meilleure plateforme de commerce en Tunisie.", "أفضل منصة تجارة في تونس."],
  "Start for free": ["Commencer gratuitement", "ابدأ مجانًا"],
  // Buttons
  "Back": ["Retour", "رجوع"],
  "Your websites": ["Vos sites", "مواقعك"],
  "Delete {page}": ["Supprimer {page}", "حذف {page}"],
  "Delete {page}?": ["Supprimer {page} ?", "حذف {page}؟"],
  "Use this template": ["Utiliser ce modèle", "استخدم هذا القالب"],
  "Continue": ["Continuer", "متابعة"],
  "Save": ["Enregistrer", "حفظ"],
  // Dashboard
  "Dashboard | WebForge": ["Tableau de bord | WebForge", "لوحة التحكم | WebForge"],
  "What’s your website name?": ["Quel est le nom de votre site ?", "ما اسم موقعك؟"],
  "My shop": ["Ma boutique", "متجري"],
  "Previous template": ["Modèle précédent", "القالب السابق"],
  "Next template": ["Modèle suivant", "القالب التالي"],
  "Type a name to continue.": ["Écrivez un nom pour continuer.", "اكتب اسمًا للمتابعة."],
  "How do you want to build your website?": ["Comment voulez⁠-⁠vous créer votre site ?", "كيف تريد أن تبني موقعك؟"],
  "Template 1": ["Modèle 1", "القالب 1"],
  "Template 2": ["Modèle 2", "القالب 2"],
  "Soap and care": ["Savons et soins", "صابون وعناية"], "Food": ["Restaurant", "مأكولات"], "Fashion": ["Mode", "موضة"], "Winter wear": ["Mode d’hiver", "ملابس شتوية"], "Sport": ["Sport", "رياضة"], "Leather goods": ["Maroquinerie", "منتجات جلدية"],
  "Template 3": ["Modèle 3", "قالب 3"], "Template 4": ["Modèle 4", "قالب 4"], "Template 5": ["Modèle 5", "قالب 5"], "Template 6": ["Modèle 6", "قالب 6"], "Template 7": ["Modèle 7", "قالب 7"], "Template 8": ["Modèle 8", "قالب 8"], "Template 9": ["Modèle 9", "قالب 9"], "Jewelry": ["Bijoux", "مجوهرات"], "Template 10": ["Modèle 10", "قالب 10"], "Skincare": ["Soins de la peau", "عناية بالبشرة"], "Template 11": ["Modèle 11", "قالب 11"], "Tech": ["High-tech", "إلكترونيات"], "Template 12": ["Modèle 12", "قالب 12"], "Souvenirs and cameras": ["Souvenirs et appareils photo", "تذكارات وكاميرات"],
  "Café and pastry": ["Café et pâtisserie", "مقهى وحلويات"],
  "Fashion runway": ["Défilé de mode", "عرض أزياء"],
  "Clothes": ["Vêtements", "ملابس"],
  "Chairs": ["Chaises", "كراسي"],
  "Women’s clothes": ["Vêtements femme", "ملابس نسائية"],
  "Template 13": ["Modèle 13", "قالب 13"],
  "Template 14": ["Modèle 14", "قالب 14"],
  "Template 31": ["Modèle 31", "قالب 31"], "Template 32": ["Modèle 32", "قالب 32"], "Phones": ["Téléphones", "هواتف"], "Computers": ["Ordinateurs", "حواسيب"], "Template 40": ["Modèle 40", "قالب 40"], "Streetwear": ["Streetwear", "ملابس الشارع"], "Posters on a wall": ["Affiches sur un mur", "ملصقات على حائط"], "Template 38": ["Modèle 38", "قالب 38"], "Template 39": ["Modèle 39", "قالب 39"], "Fresh fruit": ["Fruits frais", "فواكه طازجة"], "Rugs by the metre": ["Tapis au mètre", "سجاد بالمتر"], "Fruit that lands": ["Fruits qui tombent", "فواكه تسقط"], "Photos on pins": ["Photos épinglées", "صور مثبتة"], "Template 36": ["Modèle 36", "قالب 36"], "Template 37": ["Modèle 37", "قالب 37"], "Perfumes for men": ["Parfums homme", "عطور رجالية"], "Perfumes for women": ["Parfums femme", "عطور نسائية"], "Sofas_": ["Canapés", "أرائك"], "Sofas on cut paper": ["Canapés sur papier découpé", "أرائك على ورق مقصوص"], "Bottles that float": ["Flacons qui flottent", "قوارير تطفو"], "Bottles that fall": ["Flacons qui tombent", "قوارير تسقط"], "Template 35": ["Modèle 35", "قالب 35"], "Furniture": ["Meubles", "أثاث"], "Furniture on green paper": ["Meubles sur papier vert", "أثاث على ورق أخضر"], "Template 33": ["Modèle 33", "قالب 33"], "Template 34": ["Modèle 34", "قالب 34"], "Belts": ["Ceintures", "أحزمة"], "Sunscreen": ["Crème solaire", "واقي الشمس"], "Blue card on graph paper": ["Carte bleue sur papier quadrillé", "بطاقة زرقاء على ورق مربعات"], "Photos on red": ["Photos sur rouge", "صور على الأحمر"], "Phones on wires": ["Téléphones suspendus", "هواتف معلقة"], "Windows on a desktop": ["Fenêtres sur un bureau", "نوافذ على سطح المكتب"], "Template 29": ["Modèle 29", "قالب 29"], "Template 30": ["Modèle 30", "قالب 30"], "Ceramics": ["Céramique", "خزف"], "Paper and letters": ["Papier et lettres", "ورق ورسائل"], "Clay and sand": ["Argile et sable", "طين ورمل"], "Template 22": ["Modèle 22", "قالب 22"], "Old books": ["Livres anciens", "كتب قديمة"], "Template 23": ["Modèle 23", "قالب 23"], "Template 24": ["Modèle 24", "قالب 24"], "Template 25": ["Modèle 25", "قالب 25"], "Gym equipment": ["Matériel de sport", "معدات رياضية"], "On the gym floor": ["Sur le sol de la salle", "على أرضية القاعة"], "Harissa and chillies": ["Harissa et piments", "هريسة وفلفل حار"], "Template 27": ["Modèle 27", "قالب 27"], "Sunglasses": ["Lunettes de soleil", "نظارات شمسية"], "Template 28": ["Modèle 28", "قالب 28"], "Candles": ["Bougies", "شموع"], "Down_": ["Vers le bas", "للأسفل"], "Side_": ["Sur le côté", "للجانب"], "The website slides down": ["Le site défile vers le bas", "الموقع ينزلق إلى الأسفل"], "The website slides to the side": ["Le site défile sur le côté", "الموقع ينزلق إلى الجانب"], "Glasses in a row": ["Lunettes alignées", "نظارات في صف"], "By candlelight": ["À la bougie", "على ضوء الشموع"], "Template 26": ["Modèle 26", "قالب 26"], "Japanese tea": ["Thé japonais", "شاي ياباني"], "Manga": ["Manga", "مانغا"], "Olive oil and honey": ["Huile d’olive et miel", "زيت زيتون وعسل"],
  "Template 20": ["Modèle 20", "قالب 20"], "Things for the house": ["Objets de maison", "أغراض المنزل"], "Template 21": ["Modèle 21", "قالب 21"], "Flower bouquets": ["Bouquets de fleurs", "باقات زهور"],
  "Template 15": ["Modèle 15", "قالب 15"], "Flowers": ["Fleurs", "زهور"], "Template 16": ["Modèle 16", "قالب 16"], "Hiking and camping": ["Randonnée et camping", "مشي وتخييم"], "Template 17": ["Modèle 17", "قالب 17"], "Bedding and sleep": ["Literie et sommeil", "مفروشات ونوم"], "Template 18": ["Modèle 18", "قالب 18"], "Pet food": ["Nourriture pour animaux", "طعام الحيوانات"], "Template 19": ["Modèle 19", "قالب 19"], "Pet food, museum style": ["Nourriture pour animaux, façon musée", "طعام الحيوانات بأسلوب المتحف"],
  "Choose a template": ["Choisir un modèle", "اختر قالبًا"],
  "Start from a finished design.": ["Partez d’un design déjà prêt.", "ابدأ من تصميم جاهز."],
  "Use code": ["Utiliser du code", "استخدم الكود"],
  "Write it yourself.": ["Écrivez-le vous-même.", "اكتبه بنفسك."],
  "Custom": ["Sur mesure", "مخصّص"],
  "Build it your way, block by block.": ["Créez-le à votre façon, bloc par bloc.", "أنشئه على طريقتك، قطعة قطعة."],
  "Drag and drop": ["Glisser-déposer", "السحب والإفلات"],
  "Move blocks into place.": ["Placez les blocs où vous voulez.", "ضع العناصر في مكانها."],
  "Artificial intelligence": ["Intelligence artificielle", "الذكاء الاصطناعي"],
  "API key": ["Clé API", "مفتاح API"],
  "To copy a photo and understand every sentence. It stays in this browser until you remove it. What you ask is sent to Google, so nothing private in it.": ["Pour imiter une photo et mieux comprendre vos phrases. Elle reste dans ce navigateur jusqu’à ce que vous l’enleviez. Vos demandes sont envoyées à Google : n’y mettez rien de privé.", "لتقليد صورة وفهم جملك أفضل. يبقى في هذا المتصفح حتى تزيله. تُرسل طلباتك إلى غوغل، فلا تضع فيها شيئًا خاصًا."],
  "Make a free key": ["Créer une clé gratuite", "إنشاء مفتاح مجاني"],
  "The key is saved.": ["La clé est enregistrée.", "تم حفظ المفتاح."],
  "The key is removed.": ["La clé est enlevée.", "تمت إزالة المفتاح."],
  "This key is too short. Copy it again.": ["Cette clé est trop courte. Copiez-la encore.", "هذا المفتاح قصير جدًا. انسخه من جديد."],
  "The key can’t be saved in this browser.": ["La clé ne peut pas être enregistrée dans ce navigateur.", "لا يمكن حفظ المفتاح في هذا المتصفح."],
  "Remove": ["Enlever", "إزالة"],
  "Settings": ["Paramètres", "الإعدادات"],
  "Welcome to WebForge": ["Bienvenue sur WebForge", "أهلًا بك في WebForge"],
  "your website": ["votre site", "موقعك"],
  "Create your website": ["Créez votre site", "أنشئ موقعك"],
  "My profile": ["Mon profil", "ملفي الشخصي"],
  "Profile name": ["Nom du profil", "اسم الملف الشخصي"],
  "Change profile": ["Changer de profil", "تغيير الملف الشخصي"],
  "New profile": ["Nouveau profil", "ملف شخصي جديد"],
  "Add": ["Ajouter", "إضافة"],
  "Website name": ["Nom du site", "اسم الموقع"],
  "Everything in it will be erased for good.": ["Tout ce qu’il contient sera effacé pour toujours.", "سيُمحى كل ما فيه نهائيًا."],
  "Cancel": ["Annuler", "إلغاء"],
  "Delete": ["Supprimer", "حذف"],
  "General": ["Général", "عام"],
  "Theme": ["Thème", "المظهر"],
  "Same as the computer": ["Comme l’ordinateur", "مثل الحاسوب"],
  "Font": ["Police", "الخط"],
  "System": ["Système", "النظام"],
  "Rounded": ["Arrondie", "مستدير"],
  "Serif": ["Avec empattement", "بزوائد"],
  "When WebForge opens": ["À l’ouverture", "عند الفتح"],
  "New website page": ["Nouveau site", "صفحة موقع جديد"],
  "My last website": ["Mon dernier site", "آخر موقع لي"],
  "Editor": ["Éditeur", "المحرر"],
  "Remove the background of photos": ["Enlever le fond des photos", "إزالة خلفية الصور"],
  "The cut-out is made on this computer. Your photos are not sent anywhere.": ["Le détourage se fait sur cet ordinateur. Vos photos ne sont envoyées nulle part.", "يتم القص على هذا الحاسوب. لا تُرسل صورك إلى أي مكان."],
  "White backgrounds": ["Fonds blancs", "الخلفيات البيضاء"],
  "All backgrounds": ["Tous les fonds", "كل الخلفيات"],
  "Never": ["Jamais", "أبدًا"],
  "Preview on": ["Aperçu sur", "المعاينة على"],
  "Computer": ["Ordinateur", "حاسوب"],
  "Phone": ["Téléphone", "هاتف"],
  "Alignment lines": ["Lignes d’alignement", "خطوط المحاذاة"],
  "What you move sticks to the edges and middles of the rest.": ["Ce que vous déplacez se colle aux bords et aux milieux du reste.", "ما تحركه يلتصق بحواف العناصر الأخرى ووسطها."],
  "Comfort": ["Confort", "الراحة"],
  "Animations": ["Animations", "الحركات"],
  "More contrast": ["Plus de contraste", "تباين أكبر"],
  "Darker texts and clearer lines.": ["Des textes plus marqués et des lignes plus nettes.", "نصوص أوضح وخطوط أبرز."],
  "Ask before deleting a website": ["Demander avant de supprimer un site", "السؤال قبل حذف موقع"],
  "Your data": ["Vos données", "بياناتك"],
  "Save a copy of my websites": ["Enregistrer une copie de mes sites", "حفظ نسخة من مواقعي"],
  "Your websites are only in this browser. A copy protects them.": ["Vos sites sont seulement dans ce navigateur. Une copie les protège.", "مواقعك محفوظة في هذا المتصفح فقط. النسخة تحميها."],
  "Save a copy": ["Enregistrer", "حفظ"],
  "Bring back a copy": ["Récupérer une copie", "استرجاع نسخة"],
  "The websites of the copy are added to yours.": ["Les sites de la copie s’ajoutent aux vôtres.", "تُضاف مواقع النسخة إلى مواقعك."],
  "Choose the file": ["Choisir le fichier", "اختر الملف"],
  "No website to save yet.": ["Aucun site à enregistrer pour l’instant.", "لا يوجد موقع لحفظه بعد."],
  "This file is not a WebForge copy.": ["Ce fichier n’est pas une copie WebForge.", "هذا الملف ليس نسخة WebForge."],
  "Websites added: {n}": ["Sites ajoutés : {n}", "المواقع المضافة: {n}"],
  "Preparing the copy…": ["Préparation de la copie…", "جارٍ تحضير النسخة…"],
  "1 website": ["1 site", "موقع واحد"],
  "{n} websites": ["{n} sites", "المواقع: {n}"],
  "This website will be permanently deleted. This can’t be undone.": ["Ce site sera supprimé définitivement. Vous ne pourrez pas revenir en arrière.", "سيُحذف هذا الموقع نهائيًا. لا يمكن التراجع."],
  "This profile and its {n} websites will be permanently deleted. This can’t be undone.": ["Ce profil et ses {n} sites seront supprimés définitivement. Vous ne pourrez pas revenir en arrière.", "سيُحذف هذا الملف الشخصي ومواقعه ({n}) نهائيًا. لا يمكن التراجع."],
  "Profile": ["Profil", "الملف الشخصي"],
  "Your name": ["Votre nom", "اسمك"],
  "Change the photo": ["Changer la photo", "تغيير الصورة"],
  "Remove the photo": ["Enlever la photo", "إزالة الصورة"],
  "Your colour": ["Votre couleur", "لونك"],
  "All profiles": ["Tous les profils", "كل الملفات الشخصية"],
  "Each profile has its own websites.": ["Chaque profil a ses propres sites.", "لكل ملف شخصي مواقعه."],
  "Name of the new profile": ["Nom du nouveau profil", "اسم الملف الجديد"],
  "Active": ["Actif", "نشط"],
  "Close": ["Fermer", "إغلاق"],
  "Hide or show the side bar": ["Cacher ou afficher la barre", "إخفاء الشريط أو إظهاره"],
  "No website": ["Aucun site", "لا مواقع"],
  "This profile will be permanently deleted. This can’t be undone.": ["Ce profil sera supprimé définitivement. Vous ne pourrez pas revenir en arrière.", "سيُحذف هذا الملف الشخصي نهائيًا. لا يمكن التراجع."],
  "Appearance": ["Apparence", "المظهر"],
  "Light": ["Clair", "فاتح"],
  "Dark": ["Sombre", "داكن"],
  "Dashboard": ["Tableau de bord", "لوحة التحكم"],
  "New website": ["Nouveau site", "موقع جديد"],
  "View website": ["Voir le site", "عرض الموقع"],
  "Edit": ["Modifier", "تعديل"],
  "Nothing here yet.": ["Rien ici pour l’instant.", "لا شيء هنا بعد."],
  "The dashboard of this website will come here.": ["Le tableau de bord de ce site viendra ici.", "ستكون لوحة تحكم هذا الموقع هنا."],
  "Language": ["Langue", "اللغة"],
  // Pages that are not built yet
  "This page isn’t built yet.": ["Cette page n’est pas encore prête.", "هذه الصفحة ليست جاهزة بعد."],
  "{page} isn’t built yet.": ["{page} : pas encore prêt.", "{page}: غير جاهز بعد."],
  "It’s next on the list.": ["C’est la prochaine étape.", "إنها التالية في القائمة."],
  "Back to the welcome page": ["Retour à la page d’accueil", "العودة إلى الصفحة الرئيسية"],
};

// ---------- Light or dark: chosen in the settings, for the dashboard and the editor ----------
const PREFS = { font: "arial", motion: 1, contrast: 0, start: "plus", ask: 1, cut: "never", snap: 1, view: "computer" }; // what each setting is at first
const prefs = () => { try { const p = { ...PREFS, ...JSON.parse(localStorage.getItem("prefs")) }; if (!p.cut2) p.cut = "never"; return p; } catch { return { ...PREFS }; } };
const setPref = (key, v) => { try { localStorage.setItem("prefs", JSON.stringify({ ...prefs(), cut2: 1, [key]: v })); } catch {} drawTheme(); };
const nightNow = matchMedia("(prefers-color-scheme: dark)");
const themeChoice = () => { try { return localStorage.getItem("theme") || "light"; } catch { return "light"; } }; // light, dark, or system
const theme = () => { const v = themeChoice(); return v === "dark" || (v === "system" && nightNow.matches) ? "dark" : "light"; };
const drawTheme = () => {
  const root = document.documentElement, p = prefs();
  Object.assign(root.dataset, { theme: theme(), font: p.font, motion: p.motion ? "on" : "off", contrast: p.contrast ? "more" : "normal", fold: p.fold ? "1" : "0" });
  document.querySelectorAll("[data-look]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.look === themeChoice()));
};
// The colours go softly from one to the other
function changeTheme() {
  const root = document.documentElement;
  if (root.dataset.theme === theme() || !document.startViewTransition || !prefs().motion || matchMedia("(prefers-reduced-motion: reduce)").matches) return drawTheme();
  root.dataset.move = "theme";
  document.querySelectorAll("[data-look]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.look === themeChoice()));
  const v = document.startViewTransition(drawTheme); v.ready.catch(() => {}); v.finished.catch(() => {}).then(() => { if (root.dataset.move === "theme") delete root.dataset.move; });
}
drawTheme();
nightNow.addEventListener("change", changeTheme);
addEventListener("storage", (e) => { if (e.key === "theme" || e.key === "prefs") (e.key === "theme" ? changeTheme : drawTheme)(); });

let lang = "en";
try { lang = localStorage.getItem("lang") || "en"; } catch {}
if (!LANGS[lang]) lang = "en";

// The face of a profile: its photo, or the drawing of a person, on its colour if it has one
const faceHtml = ({ photo, hue } = {}, p = { photo: /^(?:data:image\/(?:png|jpeg|webp|gif|avif);|blob:)[\w:;,/+=.%-]+$/.test(photo || "") ? photo : "", hue: /^[\w#%.,() -]+$/.test(hue || "") ? hue : "" }) => `<span class="pface${p.photo || p.hue ? " full" : ""}" style="${p.hue ? `--hue:${p.hue};` : ""}">${p.photo ? `<img src="${p.photo}" alt="">` : '<svg viewBox="152 100 396 396" aria-hidden="true"><circle cx="350" cy="213" r="90"/><path d="M182 475V457A106 106 0 0 1 288 351H412A106 106 0 0 1 518 457V475"/></svg>'}</span>`;
// The letters in the circle of the profile
const initials = (name) => { const w = name.trim().split(/\s+/); return ([...w[0]][0] + (w.length > 1 ? [...w[w.length - 1]][0] : "")).toUpperCase(); };

// The words whose key is a code: their English
const ENGLISH_ = {"HS_after": "After", "HS_all": "All the images", "HS_before": "Before", "HS_bg": "Colour behind", "HS_empty": "Empty it", "HS_fill": "Fills", "HS_flip": "Mirrored", "HS_high": "Stretch in height", "HS_less": "Delete this place", "HS_out": "Take out of the group", "HS_put": "Put a video", "HS_reset": "As at the start", "HS_same": "Same style on all", "HS_turn": "Turn", "HS_whole": "Whole", "HS_wide": "Stretch in width", "HS_x": "Left, right", "HS_y": "Up, down", "HS_zoom": "Zoom", "IT_all": "Same on all the icons", "IT_back": "Background of the icon", "IT_circle": "Perfect circle", "IT_done": "Done on all the icons.", "IT_icon": "Icon", "IT_looks": "Same background on all the icons", "IT_other": "Other animations", "IT_room": "Space around", "ML_all": "The whole list", "ML_list": "What is in the list", "ML_off": "Remove the list", "NK_blank": "Blank section", "NK_empty": "Empty", "NK_note": "Empty sections, one of each kind: only the places to fill.", "PB_max": "60 products at most.", "PB_put": "Insert the table of products", "PB_table": "Table of products", "PB_yours": "Your products", "SM_add": "Add to the list", "SM_al": "Text placed", "SM_allplace": "Put everything back in place", "SM_back": "The whole menu", "SM_bbg": "Buttons", "SM_bg": "Background", "SM_bink": "Text of the buttons", "SM_bo": "Opacity of the background", "SM_br": "Round buttons", "SM_clothes": "Clothes", "SM_colours": "Colours of the menu", "SM_cross": "Cross", "SM_down": "Move down", "SM_fold": "Colours and shape", "SM_font": "Font", "SM_form": "Shape of the menu", "SM_ground": "Background", "SM_help": "Click something in the menu to choose it, pull it to move it, double-click to write.", "SM_icon": "The three lines", "SM_ink": "Text", "SM_left": "Left", "SM_line": "Lines", "SM_lines": "Lines between the links", "SM_links": "What is in the menu", "SM_list": "List", "SM_logo": "Logo", "SM_make": "Make it a dropdown list", "SM_med": "In the menu", "SM_men": "Men", "SM_mh": "Height", "SM_mid": "Center", "SM_off": "Remove", "SM_opens": "Opens a page", "SM_photo": "Background photo", "SM_pic": "An image", "SM_place": "Put it back in place", "SM_pt": "Colour over it", "SM_put": "Add in the menu", "SM_right": "Right", "SM_side": "Side", "SM_sub": "Dropdown list", "SM_sz": "Size of the text", "SM_v": "Page darkened", "SM_vid": "A video", "SM_video": "Background video", "SM_w": "Width", "SM_women": "Women", "SM_x": "Cross"};
// t("Continue") gives the text in the chosen language
function t(text, fill = {}) {
  const found = WORDS[text];
  let out = !found ? text : lang === "en" ? ENGLISH_[text] ?? text.replace(/_$/, "") : found[lang === "fr" ? 0 : 1];
  for (const k in fill) out = out.replace(`{${k}}`, fill[k]);
  return out;
}
function markPage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
}
function translatePage() {
  markPage();
  drawTheme();
  document.querySelectorAll("[data-t]").forEach((e) => {
    e.dataset.t = e.dataset.t || e.textContent.trim(); // remember the English text
    e.textContent = t(e.dataset.t);
  });
  // Menu items keep the width of their longest translation, so nothing moves when the language changes
  document.querySelectorAll("[data-keep]").forEach((e) => {
    const text = (e.matches("[data-t]") ? e : e.querySelector("[data-t]")).dataset.t;
    [e.dataset.w1, e.dataset.w2, e.dataset.w3] = [text, ...WORDS[text]];
  });
  const tongue = document.getElementById("tongueNow");
  if (tongue) tongue.textContent = LANGS[lang];
  const now = document.getElementById("langNow");
  if (now) now.textContent = lang.toUpperCase();
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
}
markPage();
document.addEventListener("DOMContentLoaded", () => {
  translatePage();
  document.addEventListener("click", (e) => {
    const tongue = e.target.closest("#tongue"); // the language of the profile menu unfolds
    if (tongue) { const yes = document.getElementById("tongues").classList.toggle("open"); tongue.setAttribute("aria-expanded", yes); return; }
    const look = e.target.closest("[data-look]");
    if (look) { try { localStorage.setItem("theme", look.dataset.look); } catch {} changeTheme(); return; }
    const b = e.target.closest("[data-lang]");
    if (!b) return;
    lang = b.dataset.lang;
    try { localStorage.setItem("lang", lang); } catch {}
    translatePage();
    document.dispatchEvent(new Event("languagechange"));
  });
});
