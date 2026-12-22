// Boot in Hindi. One dictionary from English UI text to Hindi; a walker translates the page and anything added later.
// Quotes from product pages are never translated: they are evidence and must stay word for word.
(() => {
  const HI = {
    // header, tabs, common
    "Check": "जाँचें", "Find": "खोजें", "My brand": "मेरा ब्रांड", "More": "और", "My files": "मेरी फ़ाइलें", "Guide": "गाइड",
    "Copy": "कॉपी करें", "Clear": "हटाएँ", "Done": "हो गया", "Paste": "पेस्ट करें", "Price": "कीमत", "Label": "लेबल", "Summary": "सार", "Checks": "जाँच",
    "Boot, home": "Boot, होम", "By Zeroing: open zeroingnow.com": "Zeroing की ओर से: zeroingnow.com खोलें", "Boot by": "Boot, ",
    // check screen
    "Before you pay, see what the page really says.": "पैसे देने से पहले देखिए, पेज असल में क्या कहता है।",
    "Paste a product link from any Indian shop. In seconds Boot shows what the page promises, what the law says it must show, what it leaves out, and who made it. Free. No brand can pay to change it.": "किसी भी भारतीय दुकान का प्रोडक्ट लिंक पेस्ट करें। कुछ ही सेकंड में Boot बताता है कि पेज क्या वादा करता है, क़ानून के हिसाब से उसे क्या दिखाना चाहिए, क्या छूट गया है, और इसे किसने बनाया। मुफ़्त। कोई ब्रांड पैसे देकर इसे बदल नहीं सकता।",
    "How it works": "यह कैसे काम करता है", "Copy a product link": "प्रोडक्ट का लिंक कॉपी करें", "Paste it here": "यहाँ पेस्ट करें", "See the facts and what to ask": "तथ्य देखें और जानें क्या पूछना है",
    "Product link": "प्रोडक्ट लिंक", "Check this product": "यह प्रोडक्ट जाँचें", "Reading the page…": "पेज पढ़ा जा रहा है…",
    "No link handy?": "लिंक नहीं है?", "Try a real example": "एक असली उदाहरण देखें",
    "Shopping, not checking?": "ख़रीदारी कर रहे हैं, जाँच नहीं?", "Find something good": "कुछ अच्छा खोजें", "· Run a brand?": "· ब्रांड चलाते हैं?", "Get help": "मदद लें",
    "Your last checks": "आपकी पिछली जाँचें", "Scan a label or product": "लेबल या प्रोडक्ट स्कैन करें",
    "Point your camera at the pack. Boot reads it and finds similar.": "कैमरा पैक पर रखें। Boot उसे पढ़कर मिलते-जुलते प्रोडक्ट ढूँढता है।",
    "Photo": "फ़ोटो", "Search with a photo": "फ़ोटो से खोजें", "Take a photo": "फ़ोटो लें", "Choose from gallery": "गैलरी से चुनें", "Lens": "लेंस",
    "Take or choose a photo of a product or its label. It's read once and not stored.": "प्रोडक्ट या उसके लेबल की फ़ोटो लें या चुनें। इसे एक बार पढ़ा जाता है, सहेजा नहीं जाता।",
    // result
    "The page shows": "पेज दिखाता है", "It leaves out": "इसमें नहीं है", "Ask the brand": "ब्रांड से पूछें",
    "How Boot checks, and how it earns ›": "Boot कैसे जाँचता है और कैसे कमाता है ›",
    "Strong fit, worth a closer look": "अच्छा मेल, ध्यान से देखने लायक", "Not yet": "अभी नहीं", "Can't tell yet": "अभी कहा नहीं जा सकता", "Does not fit the Zeroing standard": "Zeroing मानक पर खरा नहीं",
    "Meets": "पूरा करता है", "Partly": "आंशिक", "Falls short": "कमी है", "Not shown": "नहीं दिखाया", "Unclear": "साफ़ नहीं", "not on the page": "पेज पर नहीं",
    "Origin": "मूल", "Honesty": "ईमानदारी", "Craft": "कारीगरी", "Design": "डिज़ाइन", "Culture": "संस्कृति", "Sustainability": "टिकाऊपन",
    "Key facts": "मुख्य तथ्य", "Seven checks": "सात जाँचें", "Tap one to see why, the words Boot found, and what to ask.": "किसी एक पर टैप करें: क्यों, Boot को कौन से शब्द मिले, और क्या पूछना है।",
    "What the label should show": "लेबल पर क्या होना चाहिए", "Price, in detail": "कीमत, विस्तार से", "AI reading": "AI सार",
    "MRP": "MRP", "Discount": "छूट", "None shown": "कोई नहीं दिखाई", "Inclusive of all taxes": "सभी टैक्स सहित", "30-day lowest price": "30 दिन की सबसे कम कीमत",
    "Cash on delivery": "कैश ऑन डिलीवरी", "Returns": "वापसी", "Delivery": "डिलीवरी", "Yes": "हाँ",
    "From 1 January 2027, shops must show the lowest price of the last 30 days next to any discount.": "1 जनवरी 2027 से दुकानों को किसी भी छूट के साथ पिछले 30 दिनों की सबसे कम कीमत दिखानी होगी।",
    "Maker or marketer, with address": "निर्माता या मार्केटर, पते के साथ", "Country of origin": "मूल देश", "Net quantity": "कुल मात्रा", "MRP (inclusive of all taxes)": "MRP (सभी टैक्स सहित)",
    "Best before or expiry": "बेस्ट बिफ़ोर या एक्सपायरी", "Customer care contact": "कस्टमर केयर संपर्क", "Full ingredient or material list": "पूरी सामग्री या मटीरियल सूची",
    "Licence and registration numbers": "लाइसेंस और रजिस्ट्रेशन नंबर",
    "Copy these questions": "ये सवाल कॉपी करें", "Ask them publicly": "उनसे सबके सामने पूछें",
    "Asking in public works: brands fix pages faster when shoppers ask where others can see.": "सबके सामने पूछना असर करता है: जब ख़रीदार खुले में पूछते हैं तो ब्रांड पेज जल्दी ठीक करते हैं।",
    "Share this check": "यह जाँच शेयर करें", "Check another": "दूसरा जाँचें", "Views of this check": "इस जाँच के हिस्से", "What this can't see": "यह क्या नहीं देख सकता",
    "A reading of what the page says, not a verdict on the brand. Not legal advice.": "यह पेज की बातों का सार है, ब्रांड पर फ़ैसला नहीं। क़ानूनी सलाह नहीं।",
    "An AI model read the page. Boot keeps a line only if its words appear on the page exactly; anything it could not quote is dropped.": "एक AI मॉडल ने पेज पढ़ा। Boot कोई बात तभी रखता है जब उसके शब्द पेज पर हूबहू हों; जो उद्धृत नहीं हो सका, वह हटा दिया जाता है।",
    // order help
    "Something went wrong with an order?": "ऑर्डर में कोई गड़बड़ हुई?", "Get it fixed, step by step": "क़दम दर क़दम ठीक करवाएँ",
    "Write to the seller first.": "पहले विक्रेता को लिखें।", "Boot drafts the message with this page's details. Send it from your own email or chat.": "Boot इस पेज की जानकारी के साथ संदेश तैयार करता है। इसे अपने ईमेल या चैट से भेजें।",
    "Not delivered": "डिलीवर नहीं हुआ", "Wrong item": "ग़लत सामान", "Damaged": "टूटा या ख़राब", "Refund not received": "रिफ़ंड नहीं मिला", "Misleading claim": "भ्रामक दावा",
    "Copy message": "संदेश कॉपी करें", "What went wrong": "क्या ग़लत हुआ", "No reply in 48 hours?": "48 घंटे में जवाब नहीं?",
    "Ask for the seller's grievance officer. Shops in India must name one on their site.": "विक्रेता के शिकायत अधिकारी (ग्रीवेंस ऑफ़िसर) से संपर्क माँगें। भारत में दुकानों को अपनी साइट पर उनका नाम देना ज़रूरी है।",
    "Still stuck?": "फिर भी हल नहीं हुआ?", "Call the National Consumer Helpline on": "राष्ट्रीय उपभोक्ता हेल्पलाइन पर कॉल करें:", "or WhatsApp": "या WhatsApp", "(8 am to 8 pm, 17 languages), or file at": "(सुबह 8 से रात 8, 17 भाषाएँ), या यहाँ शिकायत दर्ज करें:",
    "Warn others.": "दूसरों को सावधान करें।", "Post it below as a complaint. It stays up and lowers this page's score.": "इसे नीचे शिकायत के रूप में लिखें। यह दिखती रहेगी और इस पेज का स्कोर घटाएगी।",
    // reviews
    "Ratings, reviews and complaints": "रेटिंग, रिव्यू और शिकायतें", "Reviews and complaints": "रिव्यू और शिकायतें", "Rate it": "रेटिंग दें", "Report a problem": "समस्या बताएँ", "Share a tip": "सुझाव दें",
    "In your words": "अपने शब्दों में", "Name (optional)": "नाम (वैकल्पिक)", "You are": "आप हैं", "A shopper": "ख़रीदार", "A creator": "क्रिएटर", "The brand": "ब्रांड", "Post": "पोस्ट करें",
    "Would you buy it again?": "क्या आप इसे दोबारा ख़रीदेंगे?", "No": "नहीं", "Used it for": "कितने समय इस्तेमाल किया", "Your skin": "आपकी त्वचा",
    "Be strict. 3 means fine, 5 means better than you expected. Rate at least four.": "सख़्ती से आँकें। 3 यानी ठीक, 5 यानी उम्मीद से बेहतर। कम से कम चार चीज़ों पर रेटिंग दें।",
    "No one has posted yet. Be the first, and be honest.": "अभी तक किसी ने कुछ नहीं लिखा। पहले बनें, और ईमानदारी से लिखें।",
    "Not enough reviews yet to score fairly.": "निष्पक्ष स्कोर के लिए अभी पर्याप्त रिव्यू नहीं हैं।",
    "Hard criticism stays up. Abuse is starred out. Threats, slurs and anyone's phone number or address are held back. No account, nothing that identifies you.": "कड़ी आलोचना दिखती रहती है। गाली छिपा दी जाती है। धमकी, अपशब्द और किसी का फ़ोन नंबर या पता रोक लिया जाता है। कोई अकाउंट नहीं, आपकी पहचान कुछ नहीं।",
    "Top rated by shoppers": "ख़रीदारों की सबसे ऊँची रेटिंग",
    // find
    "Good things from homegrown Indian brands, side by side.": "भारतीय घरेलू ब्रांडों की अच्छी चीज़ें, एक साथ।",
    "Anyone": "कोई भी", "Myself": "अपने लिए", "A gift": "तोहफ़ा", "Everything": "सब कुछ", "Skincare": "स्किनकेयर", "Hair and body": "बाल और शरीर", "Clothing": "कपड़े",
    "Bags and accessories": "बैग और एक्सेसरीज़", "Food and drink": "खाना-पीना", "Home": "घर", "Stationery": "स्टेशनरी",
    "Search: saree, coffee, sunscreen, gift…": "खोजें: साड़ी, कॉफ़ी, सनस्क्रीन, तोहफ़ा…", "Search products and brands": "प्रोडक्ट और ब्रांड खोजें",
    "Mixed": "मिला-जुला", "Price: low to high": "कीमत: कम से ज़्यादा", "Price: high to low": "कीमत: ज़्यादा से कम", "Price, low to high": "कीमत, कम से ज़्यादा", "Price, high to low": "कीमत, ज़्यादा से कम",
    "Brand, A to Z": "ब्रांड, A से Z", "Filters": "फ़िल्टर", "Sort": "क्रम", "Sort by": "क्रम से", "Budget": "बजट", "Any": "कोई भी", "Brand": "ब्रांड", "All brands": "सभी ब्रांड",
    "Under ₹600": "₹600 से कम", "Under ₹2,000": "₹2,000 से कम", "Under ₹4,000": "₹4,000 से कम", "Under ₹10,000": "₹10,000 से कम",
    "What matters": "क्या मायने रखता है", "Who it is for": "किसके लिए", "Made in India": "भारत में बना", "Handloom": "हथकरघा", "Upcycled": "अपसाइकल्ड", "For Indian weather": "भारतीय मौसम के लिए",
    "Every ingredient listed": "हर सामग्री लिखी है", "Quoted only": "सिर्फ़ उद्धृत", "Kids": "बच्चे", "Unisex": "यूनिसेक्स", "Wellness": "वेलनेस", "Eyewear": "चश्मे",
    "Visit the shop ↗": "दुकान पर जाएँ ↗", "Check it": "इसे जाँचें", "picks from": "चुनी हुई चीज़ें,", "brands": "ब्रांड",
    "Prices as shown on each brand's own website on the date given. Some of these brands work with Zeroing; we earn nothing from any sale.": "कीमतें हर ब्रांड की अपनी वेबसाइट से, दी गई तारीख़ की। इनमें से कुछ ब्रांड Zeroing के साथ काम करते हैं; किसी बिक्री से हम कुछ नहीं कमाते।",
    "How we choose ↗": "हम कैसे चुनते हैं ↗",
    "Know an honest Indian brand we're missing?": "कोई ईमानदार भारतीय ब्रांड जानते हैं जो यहाँ नहीं है?",
    "Suggest it. A person checks every suggestion against the Zeroing standard before it's added.": "सुझाइए। जोड़ने से पहले हर सुझाव को एक व्यक्ति Zeroing मानक पर जाँचता है।",
    "Brand name": "ब्रांड का नाम", "Their website (optional)": "उनकी वेबसाइट (वैकल्पिक)", "Why they're good (optional)": "वे अच्छे क्यों हैं (वैकल्पिक)", "Suggest this brand": "यह ब्रांड सुझाएँ",
    "For skin that reacts, and people who read the back first.": "संवेदनशील त्वचा के लिए, और उनके लिए जो पहले पीछे का लेबल पढ़ते हैं।",
    "For people who want it to last past the tenth wash.": "उनके लिए जो चाहते हैं कि कपड़ा दसवीं धुलाई के बाद भी टिके।",
    "For a pantry you can read.": "ऐसी रसोई के लिए जिसका लेबल आप पढ़ सकें।",
    "No top list yet. A product needs three honest ratings to be ranked. Open any guide and be the first.": "अभी कोई टॉप सूची नहीं। रैंक के लिए किसी प्रोडक्ट को तीन ईमानदार रेटिंग चाहिए। कोई भी गाइड खोलें और पहली रेटिंग दें।",
    // my brand
    "A free core team for a small brand: research, search, design, honest marketing and fact-checking.": "छोटे ब्रांड के लिए मुफ़्त टीम: रिसर्च, सर्च, डिज़ाइन, ईमानदार मार्केटिंग और तथ्य-जाँच।",
    "Ask a question": "सवाल पूछें", "Check my site": "मेरी साइट जाँचें", "Fix my product page": "मेरा प्रोडक्ट पेज सुधारें",
    "Ask in your own words. Boot picks the right expert.": "अपने शब्दों में पूछें। Boot सही विशेषज्ञ चुनता है।", "Your question": "आपका सवाल", "Ask": "पूछें", "Boot is thinking…": "Boot सोच रहा है…",
    "Page to read (optional)": "पढ़ने के लिए पेज (वैकल्पिक)", "Saved to My files on this phone.": "इस फ़ोन पर मेरी फ़ाइलों में सहेजा गया।",
    "Website, Instagram or shop link": "वेबसाइट, Instagram या दुकान का लिंक", "What you sell": "आप क्या बेचते हैं", "Choose one": "एक चुनें", "Where most buyers are": "ज़्यादातर ख़रीदार कहाँ हैं",
    "Metro": "मेट्रो", "Tier 2": "टियर 2", "Tier 3 and smaller": "टियर 3 और छोटे शहर", "All over India": "पूरे भारत में", "Goal for the next 90 days": "अगले 90 दिनों का लक्ष्य",
    "First 100 customers": "पहले 100 ग्राहक", "More repeat orders": "ज़्यादा दोबारा ऑर्डर", "A launch": "लॉन्च", "Press and credibility": "प्रेस और भरोसा", "Lower ad costs": "विज्ञापन ख़र्च कम", "Get on a marketplace": "मार्केटप्लेस पर आना",
    "A word shoppers would search": "ऐसा शब्द जो ख़रीदार खोजेंगे", "Run the check": "जाँच चलाएँ", "Copy the brief": "ब्रीफ़ कॉपी करें", "Get your full plan": "पूरी योजना पाएँ",
    "Claims that need proof": "जिन दावों का सबूत चाहिए", "What shoppers type": "ख़रीदार क्या टाइप करते हैं", "Website basics": "वेबसाइट की बुनियादी बातें", "What we found": "हमें क्या मिला",
    "A flag is a question to answer, not a verdict. Not legal advice.": "फ़्लैग एक सवाल है, फ़ैसला नहीं। क़ानूनी सलाह नहीं।",
    "Your private fix list": "आपकी निजी सुधार सूची", "Check my page": "मेरा पेज जाँचें",
    "Paste one of your own product pages. Boot shows what a shopper would miss and exactly what to add. Nothing is posted or shared.": "अपने किसी प्रोडक्ट पेज का लिंक पेस्ट करें। Boot बताता है कि ख़रीदार को क्या नहीं मिलेगा और ठीक-ठीक क्या जोड़ना है। कुछ भी पोस्ट या शेयर नहीं होता।",
    "Already good": "पहले से ठीक", "Add this": "यह जोड़ें", "Think Boot read your page wrongly?": "लगता है Boot ने आपका पेज ग़लत पढ़ा?", "Send an appeal": "अपील भेजें",
    "What Boot got wrong, and where it is on the page": "Boot ने क्या ग़लत पढ़ा, और यह पेज पर कहाँ है", "Email or phone for our reply (optional)": "हमारे जवाब के लिए ईमेल या फ़ोन (वैकल्पिक)",
    "Rated on results after weeks of use, gentleness, and a full ingredient list.": "रेटिंग: हफ़्तों के इस्तेमाल के बाद असर, कोमलता, और पूरी सामग्री सूची।",
    "Rated on results, gentleness, feel and a full label.": "रेटिंग: असर, कोमलता, अहसास और पूरा लेबल।", "For everyday care without the guesswork.": "बिना अंदाज़े के रोज़ की देखभाल के लिए।",
    "Rated on true size, fabric, stitching and how it washes.": "रेटिंग: सही साइज़, कपड़ा, सिलाई और धुलाई के बाद।",
    "For things you carry every day.": "उन चीज़ों के लिए जो आप रोज़ साथ रखते हैं।", "Rated on build, comfort and how they hold up after months.": "रेटिंग: बनावट, आराम और महीनों बाद की हालत।",
    "Rated on taste, freshness, honest ingredients and price per 100 g.": "रेटिंग: स्वाद, ताज़गी, ईमानदार सामग्री और प्रति 100 ग्राम कीमत।",
    "For homes built slowly, piece by piece.": "धीरे-धीरे, एक-एक चीज़ से सजे घरों के लिए।", "Rated on build, finish and how it holds up in daily use.": "रेटिंग: बनावट, फ़िनिश और रोज़ के इस्तेमाल में टिकाऊपन।",
    "For people who still write things down.": "उनके लिए जो आज भी काग़ज़ पर लिखते हैं।", "Rated on paper, binding and how it holds up.": "रेटिंग: काग़ज़, बाइंडिंग और टिकाऊपन।",
    "Fix the page, then check it again. Boot reads the live page, so the public reading updates on its own.": "पेज ठीक करें, फिर दोबारा जाँचें। Boot लाइव पेज पढ़ता है, इसलिए सार्वजनिक रीडिंग अपने आप अपडेट हो जाती है।",
    "Your page covers everything Boot checks.": "आपका पेज वह सब दिखाता है जो Boot जाँचता है।",
    // fix list
    "Name who made or marketed it, with the full address": "जिसने बनाया या बेचा, उसका नाम पूरे पते के साथ लिखें", "Add a line such as \"Manufactured by: [unit name], [full address]\". Marketplaces and the Legal Metrology rules require it.": "\"निर्माता: [यूनिट का नाम], [पूरा पता]\" जैसी पंक्ति जोड़ें। मार्केटप्लेस और लीगल मेट्रोलॉजी नियम इसे ज़रूरी बनाते हैं।",
    "Say the country of origin": "मूल देश बताएँ", "Add \"Country of origin: India\" near the price or in product details.": "कीमत के पास या प्रोडक्ट विवरण में \"मूल देश: भारत\" जोड़ें।",
    "Give the net quantity": "कुल मात्रा लिखें", "Add \"Net quantity: 100 g\" (or ml, or number of pieces) as printed on the pack.": "पैक पर छपे अनुसार \"कुल मात्रा: 100 ग्राम\" (या ml, या नग) जोड़ें।",
    "Show the MRP as inclusive of all taxes": "MRP को सभी टैक्स सहित दिखाएँ", "Write \"MRP ₹1,200 (inclusive of all taxes)\" next to the selling price.": "बिक्री कीमत के पास \"MRP ₹1,200 (सभी टैक्स सहित)\" लिखें।",
    "Show best before or expiry": "बेस्ट बिफ़ोर या एक्सपायरी दिखाएँ", "For food and skincare, add \"Best before 12 months from manufacture\" or the expiry date format used on the pack.": "खाने और स्किनकेयर के लिए \"निर्माण से 12 महीने तक उपयोग करें\" या पैक पर इस्तेमाल होने वाला एक्सपायरी फ़ॉर्मेट जोड़ें।",
    "Give a customer-care contact": "कस्टमर केयर संपर्क दें", "Add a phone or email and your grievance officer's name, as the E-Commerce Rules require.": "फ़ोन या ईमेल और अपने शिकायत अधिकारी का नाम जोड़ें, जैसा ई-कॉमर्स नियम कहते हैं।",
    "List every ingredient or material": "हर सामग्री या मटीरियल की सूची दें", "Give the full list in order, as on the pack, not just the hero ingredients.": "पैक की तरह पूरी सूची क्रम से दें, सिर्फ़ मुख्य सामग्री नहीं।",
    "Name who makes it and where": "बताएँ कि इसे कौन और कहाँ बनाता है", "Say the workshop, unit or artisan group and the town. Shoppers trust a name.": "वर्कशॉप, यूनिट या कारीगर समूह और शहर का नाम दें। ख़रीदार नाम पर भरोसा करते हैं।",
    "Back up or soften bold claims": "बड़े दावों का सबूत दें या उन्हें नरम करें", "For words like \"organic\", \"clinically tested\" or \"chemical-free\", link the certificate or report, or remove the word.": "\"ऑर्गेनिक\", \"क्लिनिकली टेस्टेड\" या \"केमिकल-फ़्री\" जैसे शब्दों के लिए सर्टिफ़िकेट या रिपोर्ट का लिंक दें, या शब्द हटा दें।",
    "Say what it's made of and how": "बताएँ कि यह किससे और कैसे बना है", "Name the material in full and the process: handloom, hand block print, cold process, small batch.": "मटीरियल का पूरा नाम और प्रक्रिया लिखें: हथकरघा, हाथ से ब्लॉक प्रिंट, कोल्ड प्रोसेस, छोटे बैच।",
    "Say who designed it": "बताएँ कि इसे किसने डिज़ाइन किया", "Credit the designer or studio, and say if it's an original design.": "डिज़ाइनर या स्टूडियो को श्रेय दें, और बताएँ कि क्या यह मौलिक डिज़ाइन है।",
    "Credit the tradition": "परंपरा को श्रेय दें", "Name the craft and region it comes from, and the community behind it.": "शिल्प और उसके क्षेत्र का नाम लिखें, और उसके पीछे के समुदाय का भी।",
    "Show the practice, not the word": "शब्द नहीं, काम दिखाएँ", "Replace \"eco-friendly\" with the specific thing: plastic-free pack, natural dye, take-back scheme.": "\"इको-फ़्रेंडली\" की जगह ठोस बात लिखें: प्लास्टिक-मुक्त पैक, प्राकृतिक रंग, वापसी योजना।",
    "Make the price honest": "कीमत ईमानदार रखें", "Show the MRP only if it really sold at that price. From 1 January 2027, show the lowest price of the last 30 days beside any discount.": "MRP तभी दिखाएँ जब सच में उस कीमत पर बिका हो। 1 जनवरी 2027 से किसी भी छूट के साथ पिछले 30 दिनों की सबसे कम कीमत दिखाएँ।",
    "Put a Boot badge on your page": "अपने पेज पर Boot बैज लगाएँ", "Download all picks as a spreadsheet (open data)": "सभी चीज़ें स्प्रेडशीट में डाउनलोड करें (ओपन डेटा)", "How Boot works and earns": "Boot कैसे काम करता है और कैसे कमाता है",
    "Copied": "कॉपी हो गया",
    "Shows a lot": "काफ़ी कुछ बताता है", "Shows some": "कुछ बताता है", "Leaves a lot out": "बहुत कुछ छोड़ देता है", "Shows very little": "बहुत कम बताता है",
    "Page score: how much this page tells you, not how good the product is.": "पेज स्कोर: यह पेज आपको कितना बताता है, प्रोडक्ट कितना अच्छा है यह नहीं।",
    "Found on the brand's other pages": "ब्रांड के दूसरे पेजों पर मिला", "Not on the product page itself, where the rules want it, but the brand does publish it.": "प्रोडक्ट पेज पर नहीं है, जहाँ नियम इसे चाहते हैं, पर ब्रांड इसे प्रकाशित करता है।", "Read it on the brand's site": "ब्रांड की साइट पर पढ़ें",
    "Reading your photo…": "आपकी फ़ोटो पढ़ी जा रही है…", "Boot sees:": "Boot को दिख रहा है:", "Similar kinds of thing from homegrown Indian brands, not the same product:": "भारतीय घरेलू ब्रांडों की मिलती-जुलती चीज़ें, वही प्रोडक्ट नहीं:",
    "Read from your photo once and not stored. Check anything important on the pack itself.": "आपकी फ़ोटो से एक बार पढ़ा गया, सहेजा नहीं गया। ज़रूरी बातें पैक पर ख़ुद जाँच लें।",
    // review fixes
    "Food": "खाना-पीना",
    "Accessories": "एक्सेसरीज़",
    "Falls short on": "कमी है",
    "From price": "शुरुआती कीमत",
    "Not shown on the page.": "पेज पर नहीं दिखाया।",
    "Not needed for this kind of product.": "इस तरह के प्रोडक्ट के लिए ज़रूरी नहीं।",
    "Sending…": "भेजा जा रहा है…",
    "Thank you.": "धन्यवाद।",
    "Copied. Add your order number and send": "कॉपी हो गया। अपना ऑर्डर नंबर जोड़कर भेजें",
    "Name the brand.": "ब्रांड का नाम लिखें।",
    "Posting…": "पोस्ट हो रहा है…",
    "Posted.": "पोस्ट हो गया।",
    "Paste your product link above first; the badge code appears here.": "पहले ऊपर अपना प्रोडक्ट लिंक पेस्ट करें; बैज कोड यहाँ आएगा।",
    "Copied. Paste it in a message to the brand": "कॉपी हो गया। इसे ब्रांड को संदेश में पेस्ट करें",
    "Say a little more, at least a sentence.": "थोड़ा और लिखें, कम से कम एक वाक्य।",
    "Rate at least four of the six things.": "छह में से कम से कम चार चीज़ों पर रेटिंग दें।",
    "Couldn't load reviews right now.": "अभी रिव्यू लोड नहीं हो सके।",
    "Loading…": "लोड हो रहा है…",
    "very little Boot could confirm": "बहुत कम, जिसकी Boot पुष्टि कर सका",
    "nothing Boot checks for": "कुछ नहीं जो Boot जाँचता है",
    "nothing left to ask": "पूछने को कुछ नहीं बचा",
    "Boot reads only the public page you point it to, as text. Your checks and answers stay on this phone, in My files. Boot also remembers here which tab you use most, your usual Find choices and your language, so it can open where you left off.": "Boot सिर्फ़ वही सार्वजनिक पेज पढ़ता है जो आप बताते हैं, टेक्स्ट के रूप में। आपकी जाँचें और जवाब इसी फ़ोन पर, मेरी फ़ाइलों में रहते हैं। Boot यहाँ यह भी याद रखता है कि आप कौन सा टैब सबसे ज़्यादा इस्तेमाल करते हैं, खोज में आपकी आम पसंद और आपकी भाषा, ताकि वहीं से खुले जहाँ आपने छोड़ा था।",
    "What we count, without cookies and without knowing who you are (PostHog, EU servers): that the app was opened and how, which tab was viewed, that a check ran and its overall result, Find choices (category and sort, and only whether you typed a search), and that a feature was used: Ask, Share, Try a real example, order help, Ask them publicly, the fix list, the badge, open data, Lens, a review or appeal being sent, a brand being suggested, and the language switch. Never the link you paste, product names, what you type, or anything that identifies you. The engine also keeps a daily count of which tool ran and its overall result.": "हम क्या गिनते हैं, बिना कुकी और बिना यह जाने कि आप कौन हैं (PostHog, EU सर्वर): ऐप खुला और कैसे, कौन सा टैब देखा, जाँच चली और उसका कुल नतीजा, खोज की पसंद (कैटेगरी और क्रम, और सिर्फ़ यह कि आपने कुछ टाइप किया या नहीं), और कि कोई सुविधा इस्तेमाल हुई: पूछें, शेयर, असली उदाहरण, ऑर्डर मदद, सबके सामने पूछें, सुधार सूची, बैज, ओपन डेटा, लेंस, रिव्यू या अपील भेजना, ब्रांड सुझाना, और भाषा बदलना। आपका पेस्ट किया लिंक, प्रोडक्ट के नाम, आपका लिखा या आपकी पहचान बताने वाली कोई चीज़ कभी नहीं। इंजन रोज़ यह भी गिनता है कि कौन सा टूल चला और उसका कुल नतीजा क्या रहा।",
    "If you tick “Help Boot learn” in My brand, we keep a summary with no personal details: your site's domain, category, city tier, goal, how many findings of each level, the types of claims flagged and your search word. We publish only totals for groups of five or more brands, and you get a delete code on this device.": "अगर आप 'मेरा ब्रांड' में “Boot को सीखने दें” पर टिक करते हैं, तो हम बिना निजी जानकारी के एक सार रखते हैं: आपकी साइट का डोमेन, कैटेगरी, शहर का टियर, लक्ष्य, हर स्तर की कितनी बातें मिलीं, फ़्लैग हुए दावों के प्रकार और आपका सर्च शब्द। हम सिर्फ़ पाँच या ज़्यादा ब्रांडों के समूहों के कुल आँकड़े प्रकाशित करते हैं, और इस डिवाइस पर आपको हटाने का कोड मिलता है।",
    "Photos for Lens are shrunk on your phone, sent once to Boot's engine on Cloudflare to be read, and not stored anywhere.": "लेंस की फ़ोटो आपके फ़ोन पर छोटी की जाती है, पढ़ने के लिए एक बार Cloudflare पर Boot के इंजन को भेजी जाती है, और कहीं सहेजी नहीं जाती।",
    "Reviews, tips and complaints you post are public, with the name you choose or none. Phone numbers, emails and links in them are removed, and we keep only a daily scrambled code of your connection to stop spam. The four first-visit questions are saved as anonymous totals.": "आपके रिव्यू, सुझाव और शिकायतें सार्वजनिक होती हैं, आपके चुने नाम के साथ या बिना नाम के। उनमें फ़ोन नंबर, ईमेल और लिंक हटा दिए जाते हैं, और स्पैम रोकने के लिए हम सिर्फ़ आपके कनेक्शन का एक रोज़ बदलने वाला गुप्त कोड रखते हैं। पहली बार के चार सवाल गुमनाम कुल आँकड़ों के रूप में सहेजे जाते हैं।",
    "Brand suggestions and appeals are read by a person. An appeal keeps the email or phone you choose to give, only so we can reply, and we delete it once the appeal is closed. Questions:": "ब्रांड सुझाव और अपीलें एक व्यक्ति पढ़ता है। अपील में वही ईमेल या फ़ोन रहता है जो आप देना चुनें, सिर्फ़ जवाब देने के लिए, और अपील बंद होते ही हम उसे हटा देते हैं। सवाल:",
    "Delete my shared entry": "मेरी शेयर की गई एंट्री हटाएँ",
    "Boot by": "Boot, ",
    "· Free and open source (MIT) ·": "· मुफ़्त और ओपन सोर्स (MIT) ·",
    "Code": "कोड",
    // how page
    "Open Boot": "Boot खोलें",
    "How Boot works, and how it earns": "Boot कैसे काम करता है, और कैसे कमाता है",
    "Boot reads a product page the way a careful shopper would, quotes what it finds, and tells you what is missing. It is free, and no brand can pay to change what it shows.": "Boot प्रोडक्ट पेज वैसे पढ़ता है जैसे एक सावधान ख़रीदार पढ़ेगा, जो मिलता है उसे उद्धृत करता है, और बताता है कि क्या नहीं है। यह मुफ़्त है, और कोई ब्रांड पैसे देकर इसके नतीजे नहीं बदल सकता।",
    "What happens when you paste a link": "लिंक पेस्ट करने पर क्या होता है",
    "Boot fetches the product's own page, the same page you see, and reads only the part about that product.": "Boot प्रोडक्ट का अपना पेज लाता है, वही जो आप देखते हैं, और सिर्फ़ उस प्रोडक्ट वाला हिस्सा पढ़ता है।",
    "It looks for what Indian rules say a page must show: who made or sold it and their address, country of origin, MRP including taxes, net quantity, care or ingredients, a customer-care contact, and from 1 January 2027 the lowest price of the last 30 days beside any discount.": "यह वह खोजता है जो भारतीय नियमों के हिसाब से पेज पर होना चाहिए: किसने बनाया या बेचा और उनका पता, मूल देश, टैक्स सहित MRP, कुल मात्रा, देखभाल या सामग्री, कस्टमर केयर संपर्क, और 1 जनवरी 2027 से किसी भी छूट के साथ पिछले 30 दिनों की सबसे कम कीमत।",
    "It checks the page against the seven parts of the": "यह पेज को इसके सात हिस्सों पर जाँचता है:",
    "Zeroing standard": "Zeroing मानक",
    ": Origin, Honesty, Craft, Design, Culture, Sustainability and Price.": ": मूल, ईमानदारी, कारीगरी, डिज़ाइन, संस्कृति, टिकाऊपन और कीमत।",
    "Every finding comes with the page's own words and the date Boot read it. If something isn't there, Boot says \"not on the page\". It never says a product is fake.": "हर नतीजे के साथ पेज के अपने शब्द और वह तारीख़ होती है जब Boot ने उसे पढ़ा। अगर कुछ नहीं है, तो Boot कहता है \"पेज पर नहीं\"। यह कभी नहीं कहता कि कोई प्रोडक्ट नक़ली है।",
    "You get questions to ask the brand, and honest alternatives from other homegrown brands.": "आपको ब्रांड से पूछने के लिए सवाल मिलते हैं, और दूसरे घरेलू ब्रांडों के ईमानदार विकल्प।",
    "What Boot cannot see": "Boot क्या नहीं देख सकता",
    "Boot reads the page, not the product. It cannot test what's inside, visit the workshop or confirm a certificate. A brand can be honest and still have a thin page; that's why Boot offers questions, not verdicts, and why every brand can appeal.": "Boot पेज पढ़ता है, प्रोडक्ट नहीं। यह अंदर की चीज़ की जाँच नहीं कर सकता, वर्कशॉप नहीं जा सकता, न सर्टिफ़िकेट की पुष्टि कर सकता है। कोई ब्रांड ईमानदार होकर भी कम जानकारी वाला पेज रख सकता है; इसीलिए Boot फ़ैसले नहीं, सवाल देता है, और इसीलिए हर ब्रांड अपील कर सकता है।",
    "How ratings and reviews work": "रेटिंग और रिव्यू कैसे काम करते हैं",
    "Each category is rated on six things that matter to its buyers. Clothing, for example, is rated on true size, fabric, washing and stitching; skincare on results over weeks, gentleness and a full label.": "हर कैटेगरी को उन छह चीज़ों पर आँका जाता है जो उसके ख़रीदारों के लिए मायने रखती हैं। जैसे कपड़ों को सही साइज़, कपड़े, धुलाई और सिलाई पर; स्किनकेयर को हफ़्तों बाद के असर, कोमलता और पूरे लेबल पर।",
    "A score appears only after three ratings, is held near the middle until many people rate, and drops with each complaint.": "स्कोर तीन रेटिंग के बाद ही दिखता है, जब तक बहुत लोग रेटिंग न दें तब तक बीच के आसपास रहता है, और हर शिकायत से घटता है।",
    "Hard criticism stays up. Abuse is starred out; threats, slurs and anyone's phone number or address are held back.": "कड़ी आलोचना बनी रहती है। गाली छिपा दी जाती है; धमकी, अपशब्द और किसी का फ़ोन नंबर या पता रोक लिया जाता है।",
    "Brands can appeal if they think Boot read a page wrongly. A person reviews each appeal within 7 days. Public brand replies under reviews are coming next.": "अगर ब्रांड को लगे कि Boot ने पेज ग़लत पढ़ा, तो वह अपील कर सकता है। हर अपील को एक व्यक्ति 7 दिनों में देखता है। रिव्यू के नीचे ब्रांड के सार्वजनिक जवाब अगली सुविधा है।",
    "How Boot pays for itself": "Boot अपना ख़र्च कैसे चलाता है",
    "Today Boot earns nothing. Zeroing funds it. As it grows, Boot will earn only from tools and work, never from scores:": "आज Boot कुछ नहीं कमाता। Zeroing इसका ख़र्च उठाता है। बढ़ने पर Boot सिर्फ़ टूल और काम से कमाएगा, स्कोर से कभी नहीं:",
    "Who pays": "कौन देता है",
    "For what": "किस चीज़ के लिए",
    "Nobody": "कोई नहीं",
    "Checks, Find, guides, Lens, ratings and complaints stay free": "जाँच, खोज, गाइड, लेंस, रेटिंग और शिकायतें मुफ़्त रहेंगी",
    "Shoppers who want extras": "अतिरिक्त सुविधाएँ चाहने वाले ख़रीदार",
    "Price-drop alerts, saved lists and other conveniences (planned)": "कीमत घटने की सूचना, सहेजी सूचियाँ और दूसरी सुविधाएँ (योजना में)",
    "A \"Zeroing Verified\" mark only after passing an independent check, and help writing a complete page (planned)": "स्वतंत्र जाँच पास करने के बाद ही \"Zeroing Verified\" मार्क, और पूरा पेज लिखने में मदद (योजना में)",
    "Marketplaces and platforms": "मार्केटप्लेस और प्लेटफ़ॉर्म",
    "Bulk checks and compliance reports (planned)": "बड़ी संख्या में जाँच और अनुपालन रिपोर्ट (योजना में)",
    "Moderation, in the open": "मॉडरेशन, खुले में",
    "Loading live numbers…": "लाइव आँकड़े लोड हो रहे हैं…",
    "What Boot will never sell": "Boot क्या कभी नहीं बेचेगा",
    "A better score, a higher place in a list, or a mark without passing": "बेहतर स्कोर, सूची में ऊँची जगह, या बिना पास किए मार्क",
    "Removing or hiding a review or complaint": "किसी रिव्यू या शिकायत को हटाना या छिपाना",
    "Ads": "विज्ञापन",
    "Your data. Boot has no accounts. Counts are anonymous and cookieless unless you choose \"Remember this device\", which keeps only an anonymous ID": "आपका डेटा। Boot में कोई अकाउंट नहीं। गिनती गुमनाम और बिना कुकी के होती है, जब तक आप \"यह डिवाइस याद रखें\" न चुनें, जिसमें सिर्फ़ एक गुमनाम ID रहती है",
    "Commissions that change what you see. Boot earns nothing from any sale": "ऐसा कमीशन जो आपको दिखने वाली चीज़ बदल दे। Boot किसी बिक्री से कुछ नहीं कमाता",
    "Something wrong?": "कुछ ग़लत है?",
    "If Boot got a page wrong, or you are a brand that wants to respond, write to": "अगर Boot ने कोई पेज ग़लत पढ़ा, या आप ब्रांड हैं और जवाब देना चाहते हैं, तो लिखें:",
    ". For a problem with an order, the National Consumer Helpline is on": "। ऑर्डर की समस्या के लिए राष्ट्रीय उपभोक्ता हेल्पलाइन:",
    "and WhatsApp": "और WhatsApp",
    "Boot is open source.": "Boot ओपन सोर्स है।",
    "Read the code and the bot guidelines on GitHub": "GitHub पर कोड और बॉट दिशानिर्देश पढ़ें",
    "Last 30 days": "पिछले 30 दिन",
    "All time": "अब तक",
    "Reviews, tips and complaints posted": "पोस्ट हुए रिव्यू, सुझाव और शिकायतें",
    "Live on Boot": "Boot पर दिख रहे",
    "Held back (too short, threats, slurs or personal details)": "रोके गए (बहुत छोटे, धमकी, अपशब्द या निजी जानकारी)",
    "Complaints": "शिकायतें",
    "Removed because a brand paid": "ब्रांड के पैसे देने पर हटाए गए",
    "Live from Boot's database. Brands can't pay to remove anything, so the last row is always zero.": "Boot के डेटाबेस से लाइव। ब्रांड पैसे देकर कुछ नहीं हटवा सकते, इसलिए आख़िरी पंक्ति हमेशा शून्य रहती है।",
    // verdict lines
    "The page backs up most of the standard. Ask the questions below before you trust it fully.": "पेज मानक की ज़्यादातर बातों का सबूत देता है। पूरा भरोसा करने से पहले नीचे के सवाल पूछें।",
    "The page leaves too much unsaid. The questions below are what a shopper should ask.": "पेज बहुत कुछ नहीं बताता। नीचे वे सवाल हैं जो एक ख़रीदार को पूछने चाहिए।",
    "The page says it is made outside India.": "पेज कहता है कि यह भारत के बाहर बना है।",
    "Remember this device": "यह डिवाइस याद रखें", "Forget this device": "यह डिवाइस भूल जाएँ",
    "Remember this device: only if you choose it, Boot keeps an anonymous ID in a cookie and this browser's storage, so we can see whether people come back and which features they return to. It never holds your name, email or anything you type, and it isn't used for ads. Turn it off any time below.": "यह डिवाइस याद रखें: सिर्फ़ आपके चुनने पर Boot एक कुकी और इस ब्राउज़र की स्टोरेज में एक गुमनाम ID रखता है, ताकि हम देख सकें कि लोग दोबारा आते हैं या नहीं और किन सुविधाओं पर लौटते हैं। इसमें आपका नाम, ईमेल या आपका लिखा कुछ नहीं होता, और यह विज्ञापन के लिए इस्तेमाल नहीं होता। नीचे से कभी भी बंद करें।",
    "Fix my page": "पेज सुधारें", "My site": "मेरी साइट", "Zeroing standard:": "Zeroing मानक:", "Not in Boot's list": "Boot की सूची में नहीं",
    "Paste a link from any Indian shop. Boot shows what the page promises, what it leaves out and who made it. Free, and no brand can pay to change it.": "किसी भी भारतीय दुकान का लिंक पेस्ट करें। Boot दिखाता है कि पेज क्या वादा करता है, क्या छोड़ देता है और इसे किसने बनाया। मुफ़्त, और कोई ब्रांड पैसे देकर इसे नहीं बदल सकता।",
    // more, privacy
    "Every check and answer you get is kept here, on this phone only. Nothing is sent anywhere unless you export it.": "आपकी हर जाँच और जवाब सिर्फ़ इसी फ़ोन पर रहते हैं। जब तक आप एक्सपोर्ट न करें, कुछ भी कहीं नहीं भेजा जाता।",
    "Nothing yet. Check a product or ask Boot something, and it lands here.": "अभी कुछ नहीं। कोई प्रोडक्ट जाँचें या Boot से कुछ पूछें, वह यहाँ आ जाएगा।",
    "Export my files": "मेरी फ़ाइलें एक्सपोर्ट करें", "Your checks and answers stay on this phone": "आपकी जाँचें और जवाब इसी फ़ोन पर रहते हैं",
    "What we keep, and why": "हम क्या रखते हैं, और क्यों", "What we count.": "हम क्या गिनते हैं।", "Don't count my visits": "मेरी विज़िट न गिनें",
    "Read the standard": "मानक पढ़ें", "The standard brands are read against": "वह मानक जिस पर ब्रांड परखे जाते हैं",
    "Homegrown brands worth knowing": "जानने लायक घरेलू ब्रांड", "List your brand on Boot": "अपना ब्रांड Boot पर जोड़ें", "Take the team with you": "टीम को साथ ले जाएँ",
    "Use Boot inside ChatGPT or Claude": "ChatGPT या Claude के अंदर Boot इस्तेमाल करें", "Get Boot: phone, computer, Claude, ChatGPT": "Boot पाएँ: फ़ोन, कंप्यूटर, Claude, ChatGPT",
    "Free research sources": "मुफ़्त रिसर्च स्रोत", "Sections": "भाग", "Topic": "विषय", "What": "क्या", "What to do": "क्या करें", "Other": "अन्य", "Outside India": "भारत के बाहर",
    // intake
    "Who are you shopping for?": "आप किसके लिए ख़रीदारी कर रहे हैं?", "Skip": "छोड़ें",
  };
  // patterns for strings with names or numbers inside
  const RX = [
    [/^(.+), opens the brand's shop$/, "$1, ब्रांड की दुकान खोलता है"],
    [/^Show (\d+) more of (\d+)$/, "$2 में से $1 और दिखाएँ"], [/^Show (\d+) picks?$/, "$1 चीज़ें दिखाएँ"],
    [/^Price on the brand's site, (.+)$/, "ब्रांड की साइट पर कीमत, $1"], [/^(\d+) of (\d+) shown$/, "$2 में से $1 दिखाए"],
    [/^(\d+) not on the page$/, "$1 पेज पर नहीं"], [/^(\d+) meets$/, "$1 पूरा"], [/^(\d+) partly$/, "$1 आंशिक"], [/^(\d+) falls short$/, "$1 में कमी"],
    [/^Page score (\d+) out of 100: (.+)$/, "पेज स्कोर 100 में से $1: $2"], [/^(\d+)% would buy again$/, "$1% दोबारा ख़रीदेंगे"], [/^of (\d+) picks$/, "/ $1 चीज़ें"], [/^(\d+) things to add, (\d+) already good$/, "$1 चीज़ें जोड़नी हैं, $2 पहले से ठीक"],
    [/^Couldn't read that page: (.*)$/, "वह पेज पढ़ा नहीं जा सका: $1"],
  ];
  const cap = (w) => HI[w.charAt(0).toUpperCase() + w.slice(1)] || w;
  const tr = (s) => { const k = s.replace(/\s+/g, " ").trim(); if (!k) return null; if (HI[k]) return s.replace(k, HI[k]);
    const ff = k.match(/^Fix first: (.+)\.$/); if (ff) return s.replace(k, "पहले ठीक करें: " + ff[1].split(", ").map(cap).join(", ") + "।");
    for (const [re, to] of RX) if (re.test(k)) return s.replace(k, k.replace(re, to)); return null; };
  const KEY = "boot:lang"; let lang = "en";
  try { lang = localStorage.getItem(KEY) || localStorage.getItem("z:lang") || ((navigator.language || "").startsWith("hi") ? "hi" : "en"); } catch { /* storage off */ }
  const orig = new WeakMap(), attrsOrig = new WeakMap();
  const SKIP = "script,style,blockquote,q,.quote,.rv-body li p,input,textarea,[data-noi18n]";
  function walk(root) {
    if (lang !== "hi" || !root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const p = n.parentElement; if (!p || p.closest(SKIP)) continue; const t = tr(n.nodeValue); if (t && t !== n.nodeValue) { if (!orig.has(n)) orig.set(n, n.nodeValue); n.nodeValue = t; } }
    (root.querySelectorAll ? root.querySelectorAll("[placeholder],[aria-label],[title]") : []).forEach((e) => ["placeholder", "aria-label", "title"].forEach((a) => {
      const v = e.getAttribute(a); const t = v && tr(v); if (t && t !== v) { const m = attrsOrig.get(e) || {}; if (!(a in m)) m[a] = v; attrsOrig.set(e, m); e.setAttribute(a, t); } }));
  }
  function restore() { location.reload(); }
  const mo = new MutationObserver((ms) => { if (lang !== "hi") return; mo.disconnect(); for (const m of ms) { m.addedNodes.forEach((x) => (x.nodeType === 1 ? walk(x) : x.nodeType === 3 && x.parentElement && walk(x.parentElement))); if (m.type === "characterData" && m.target.parentElement) walk(m.target.parentElement); } observe(); });
  const observe = () => mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  function set(l) { lang = l; try { localStorage.setItem(KEY, l); localStorage.setItem("z:lang", l); } catch { /* ignore */ } document.documentElement.lang = l === "hi" ? "hi" : "en"; document.documentElement.classList.toggle("hi", l === "hi");
    const b = document.getElementById("langbtn"); if (b) { b.textContent = l === "hi" ? "English" : "हिंदी"; b.setAttribute("aria-label", l === "hi" ? "Switch to English" : "हिंदी में देखें"); }
    if (l === "hi") { walk(document.body); observe(); } }
  window.BootI18n = { t: (s) => (lang === "hi" && tr(s)) || s, lang: () => lang, set };
  const css = document.createElement("style");
  css.textContent = `@font-face{font-family:Hind;src:url(fonts/hind-400.woff2) format("woff2");font-weight:400 500;font-display:swap;unicode-range:U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+25CC,U+A830-A839,U+A8E0-A8FF}
@font-face{font-family:Hind;src:url(fonts/hind-600.woff2) format("woff2");font-weight:600 900;font-display:swap;unicode-range:U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+25CC,U+A830-A839,U+A8E0-A8FF}
html.hi body,html.hi button,html.hi input,html.hi select,html.hi textarea{font-family:"General Sans",Hind,system-ui,sans-serif}html.hi h1,html.hi h2,html.hi h3{font-family:Satoshi,Hind,system-ui,sans-serif;line-height:1.3}html.hi body{line-height:1.6}
.langbtn{margin-left:auto;background:none;border:1px solid var(--line);color:var(--ink);border-radius:999px;padding:6px 12px;font:600 .85rem/1 "General Sans",Hind,sans-serif;cursor:pointer;margin-right:8px}`;
  document.head.appendChild(css);
  const start = () => { const hdr = document.querySelector("header .zmark") || document.querySelector("header a:last-of-type");
    if (hdr && !document.getElementById("langbtn")) { const b = document.createElement("button"); b.id = "langbtn"; b.type = "button"; b.className = "langbtn"; b.dataset.noi18n = "";
      b.addEventListener("click", () => { if (lang === "hi") { set("en"); try { localStorage.setItem(KEY, "en"); } catch { /* ignore */ } restore(); } else set("hi"); if (window.posthog?.capture) window.posthog.capture("language", { lang }); });
      hdr.parentElement.insertBefore(b, hdr); }
    set(lang); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
