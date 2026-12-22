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
  const tr = (s) => { const k = s.replace(/\s+/g, " ").trim(); if (!k) return null; if (HI[k]) return s.replace(k, HI[k]);
    for (const [re, to] of RX) if (re.test(k)) return s.replace(k, k.replace(re, to)); return null; };
  const KEY = "boot:lang"; let lang = "en";
  try { lang = localStorage.getItem(KEY) || (navigator.language || "").startsWith("hi") && "hi" || "en"; } catch { /* storage off */ }
  const orig = new WeakMap(), attrsOrig = new WeakMap();
  const SKIP = "script,style,blockquote,q,.quote,.chk p,.rv-body li p,input,textarea,[data-noi18n]";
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
  function set(l) { lang = l; try { localStorage.setItem(KEY, l); } catch { /* ignore */ } document.documentElement.lang = l === "hi" ? "hi" : "en"; document.documentElement.classList.toggle("hi", l === "hi");
    const b = document.getElementById("langbtn"); if (b) { b.textContent = l === "hi" ? "English" : "हिंदी"; b.setAttribute("aria-label", l === "hi" ? "Switch to English" : "हिंदी में देखें"); }
    if (l === "hi") { walk(document.body); observe(); } }
  window.BootI18n = { t: (s) => (lang === "hi" && tr(s)) || s, lang: () => lang, set };
  const css = document.createElement("style");
  css.textContent = `@font-face{font-family:Hind;src:url(fonts/hind-400.woff2) format("woff2");font-weight:400 500;font-display:swap;unicode-range:U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+25CC,U+A830-A839,U+A8E0-A8FF}
@font-face{font-family:Hind;src:url(fonts/hind-600.woff2) format("woff2");font-weight:600 900;font-display:swap;unicode-range:U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+25CC,U+A830-A839,U+A8E0-A8FF}
html.hi body,html.hi button,html.hi input,html.hi select,html.hi textarea{font-family:"General Sans",Hind,system-ui,sans-serif}html.hi h1,html.hi h2,html.hi h3{font-family:Satoshi,Hind,system-ui,sans-serif;line-height:1.3}html.hi body{line-height:1.6}
.langbtn{background:none;border:1px solid var(--line);color:var(--ink);border-radius:999px;padding:6px 12px;font:600 .85rem/1 "General Sans",Hind,sans-serif;cursor:pointer;margin-right:8px}`;
  document.head.appendChild(css);
  const start = () => { const hdr = document.querySelector("header .zmark") || document.querySelector("header a:last-of-type");
    if (hdr && !document.getElementById("langbtn")) { const b = document.createElement("button"); b.id = "langbtn"; b.type = "button"; b.className = "langbtn"; b.dataset.noi18n = "";
      b.addEventListener("click", () => { if (lang === "hi") { set("en"); try { localStorage.setItem(KEY, "en"); } catch { /* ignore */ } restore(); } else set("hi"); if (window.posthog?.capture) window.posthog.capture("language", { lang }); });
      hdr.parentElement.insertBefore(b, hdr); }
    set(lang); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
