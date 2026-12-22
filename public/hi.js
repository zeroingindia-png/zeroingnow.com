// zeroingnow.com in Hindi: a switch in the header, a dictionary for the site's words, and a walker for the page.
// Names, sources, numbers and quotes stay as written.
(() => {
  const HI = {
    // header and menu
    "Community": "ब्रांड", "Explore": "देखें", "Shop": "ख़रीदें", "Podcast": "पॉडकास्ट", "Research": "रिसर्च", "Join": "जुड़ें", "Menu": "मेन्यू", "Close": "बंद करें",
    "The Zeroing standard": "Zeroing मानक", "Take part": "हिस्सा लें", "Explore: shelves and brands": "देखें: शेल्फ़ और ब्रांड", "Shop the brands": "ब्रांडों से ख़रीदें",
    "Podcast: Independent Society": "पॉडकास्ट: Independent Society", "Research: The Other Details": "रिसर्च: The Other Details", "Boot: check before you buy": "Boot: ख़रीदने से पहले जाँचें",
    "Journal": "जर्नल", "Contact": "संपर्क", "Apply to join Zeroing": "Zeroing से जुड़ने के लिए आवेदन करें", "Zeroing, home": "Zeroing, होम", "Main": "मुख्य",
    // footer
    "Independent Society": "Independent Society", "All episodes": "सभी एपिसोड", "Latest conversation": "नई बातचीत", "Suggest a guest": "मेहमान सुझाएँ",
    "Brands": "ब्रांड", "Brands worth knowing": "जानने लायक ब्रांड", "Get Boot": "Boot पाएँ", "How Boot works and earns": "Boot कैसे काम करता है और कैसे कमाता है",
    "What we learned": "हमने क्या सीखा", "Open notebook": "खुली नोटबुक", "Startup money guide": "स्टार्टअप फ़ंडिंग गाइड", "Send us a detail": "हमें कोई जानकारी भेजें",
    "Creators: collaborate": "क्रिएटर: साथ काम करें", "Creators: collaborate with us": "क्रिएटर: हमारे साथ काम करें", "Follow the founder": "संस्थापक को फ़ॉलो करें",
    "Disclaimer, privacy and terms": "अस्वीकरण, गोपनीयता और शर्तें", "Grievances": "शिकायतें", "contact us": "हमसे संपर्क करें",
    "© 2026 Zeroing. Instagram @zeroingnow and @theotherdetails. New Delhi.": "© 2026 Zeroing. Instagram @zeroingnow और @theotherdetails. नई दिल्ली।",
    "Words, photographs and films are the property of Zeroing or of the guests and brands who shared them, used with permission. Brand names and logos belong to their owners. Data belongs to its original sources, credited beside each figure. Please ask before reusing any of it:": "शब्द, तस्वीरें और फ़िल्में Zeroing की, या उन्हें साझा करने वाले मेहमानों और ब्रांडों की संपत्ति हैं, अनुमति से इस्तेमाल की गई हैं। ब्रांड के नाम और लोगो उनके मालिकों के हैं। डेटा उसके मूल स्रोतों का है, जिनका श्रेय हर आँकड़े के पास दिया है। दोबारा इस्तेमाल से पहले कृपया पूछें:",
    "One letter when a new conversation goes on record. Nothing else.": "नई बातचीत रिकॉर्ड होने पर एक चिट्ठी। और कुछ नहीं।", "Email": "ईमेल", "Send me the letter": "मुझे चिट्ठी भेजें",
    "I agree that Zeroing can email me about new episodes. I can unsubscribe at any time.": "मैं सहमत हूँ कि Zeroing मुझे नए एपिसोड के बारे में ईमेल कर सकता है। मैं कभी भी सदस्यता छोड़ सकता/सकती हूँ।",
    // welcome chooser
    "What brings you": "आपको क्या लाया", "to Zeroing?": "Zeroing तक?", "Pick one. We will take you straight there.": "एक चुनें। हम आपको सीधे वहीं ले चलेंगे।",
    "I make something in India": "मैं भारत में कुछ बनाता/बनाती हूँ", "Take a stall →": "स्टॉल लें →", "I buy homegrown": "मैं घरेलू ब्रांड से ख़रीदता/ख़रीदती हूँ", "Shop the brands →": "ब्रांडों से ख़रीदें →",
    "I came for the stories": "मैं कहानियों के लिए आया/आई", "Independent Society →": "Independent Society →", "I came for the numbers": "मैं आँकड़ों के लिए आया/आई", "The Other Details →": "The Other Details →", "Not now": "अभी नहीं",
    // home
    "Homegrown Indian brands, side by side": "भारतीय घरेलू ब्रांड, एक साथ", "One stall is easy to miss.": "एक स्टॉल आसानी से छूट जाता है।", "A whole lane is not.": "पूरी गली नहीं।",
    "Zeroing brings homegrown Indian brands and the people behind them together. We open doors for each other. Our podcast and our research lab write down how the work really gets done.": "Zeroing भारतीय घरेलू ब्रांडों और उनके पीछे के लोगों को साथ लाता है। हम एक-दूसरे के लिए दरवाज़े खोलते हैं। हमारा पॉडकास्ट और रिसर्च लैब लिखते हैं कि काम असल में कैसे होता है।",
    "Meet the brands": "ब्रांडों से मिलें", "Listen to Independent Society": "Independent Society सुनें", "Real footage from our brands and Independent Society, with clips via": "हमारे ब्रांडों और Independent Society की असली फ़ुटेज, कुछ क्लिप यहाँ से:",
    "How Zeroing works.": "Zeroing कैसे काम करता है।", "A small brand spends years finding its customers one by one. Here, everyone who finds one brand is shown the others.": "एक छोटा ब्रांड सालों तक एक-एक करके ग्राहक ढूँढता है। यहाँ, जो एक ब्रांड तक पहुँचता है उसे बाक़ी भी दिखाए जाते हैं।",
    "One story brings people in.": "एक कहानी लोगों को लाती है।", "A conversation on Independent Society or a study from The Other Details reaches people who have never heard of the brands.": "Independent Society की एक बातचीत या The Other Details की एक स्टडी उन लोगों तक पहुँचती है जिन्होंने इन ब्रांडों का नाम भी नहीं सुना।",
    "They meet several brands, not one.": "वे एक नहीं, कई ब्रांडों से मिलते हैं।", "INDSO, Ampor Eyewear and Vedi Kade sit side by side, each with its own page.": "INDSO, Ampor Eyewear और Vedi Kade साथ-साथ हैं, हर एक का अपना पेज है।",
    "They buy from the brand directly.": "वे सीधे ब्रांड से ख़रीदते हैं।", "Every button opens the brand's own shop. Zeroing takes no cut and no payment.": "हर बटन ब्रांड की अपनी दुकान खोलता है। Zeroing न कमीशन लेता है, न भुगतान।",
    "Made by hand": "हाथ से बना", "Stall by stall": "स्टॉल दर स्टॉल", "Many stalls": "कई स्टॉल", "Pictures of Indian making via": "भारतीय कारीगरी की तस्वीरें यहाँ से:", "and": "और",
    ", free to use under their licenses. They show the idea, not Zeroing brands.": ", उनके लाइसेंस के तहत मुफ़्त। ये विचार दिखाती हैं, Zeroing के ब्रांड नहीं।",
    "Made here, by people you can meet.": "यहीं बना, उन लोगों के हाथों जिनसे आप मिल सकते हैं।", "Homegrown and made in India, as each founder tells us. Every brand keeps its own shop. Buy from them directly.": "घरेलू और भारत में बना, जैसा हर संस्थापक हमें बताता है। हर ब्रांड की अपनी दुकान है। सीधे उनसे ख़रीदें।",
    "Made in India": "भारत में बना", "Homegrown": "घरेलू", "Botanical skincare": "बॉटनिकल स्किनकेयर", "Sunglasses": "धूप के चश्मे", "Clothing and handloom sarees": "कपड़े और हथकरघा साड़ियाँ",
    "All the brands": "सभी ब्रांड", "Seven brands in all, more pages coming": "कुल सात ब्रांड, और पेज आ रहे हैं", "See all →": "सब देखें →",
    "How we work": "हम कैसे काम करते हैं", "Three things we look after. Every brand, episode and study answers to them.": "तीन चीज़ें जिनका हम ध्यान रखते हैं। हर ब्रांड, एपिसोड और स्टडी इन्हीं पर खरी उतरती है।",
    "Nature": "प्रकृति", "We give time to the people who look after it.": "हम उन लोगों को समय देते हैं जो इसकी देखभाल करते हैं।",
    "Independent Society sits with people who look after the land and its species.": "Independent Society उन लोगों के साथ बैठता है जो धरती और उसके जीवों की देखभाल करते हैं।",
    "The Other Details traces what our habits cost the land, like the water behind the cloud.": "The Other Details खोजता है कि हमारी आदतों की क़ीमत धरती चुकाती है, जैसे क्लाउड के पीछे का पानी।",
    "Culture": "संस्कृति", "We keep what India already made.": "भारत ने जो पहले से बनाया है, हम उसे सँजोते हैं।",
    "Brands here carry what Indian homes and crafts already made into things for everyday life.": "यहाँ के ब्रांड भारतीय घरों और शिल्प की बनी चीज़ों को रोज़ की ज़िंदगी में लाते हैं।",
    "Each brand page tells its own story, in the founder's words.": "हर ब्रांड पेज अपनी कहानी संस्थापक के शब्दों में कहता है।",
    "Sustainability": "टिकाऊपन", "We ask every brand for one honest next step.": "हम हर ब्रांड से एक ईमानदार अगला क़दम माँगते हैं।",
    "We call no brand sustainable. As founders share them, we publish what each brand does now on materials, packaging or making, and what comes next, labelled by how far we have checked it.": "हम किसी ब्रांड को टिकाऊ नहीं कहते। जैसे-जैसे संस्थापक बताते हैं, हम प्रकाशित करते हैं कि हर ब्रांड अभी मटीरियल, पैकेजिंग या बनावट में क्या करता है और आगे क्या करेगा, यह बताते हुए कि हमने कितना जाँचा है।",
    "We grow at the makers' pace, one founder conversation at a time.": "हम कारीगरों की रफ़्तार से बढ़ते हैं, एक-एक संस्थापक से बातचीत करके।",
    "How a brand joins": "ब्रांड कैसे जुड़ता है", "Apply": "आवेदन करें", "Tell us what you make, where, and one door you could open for another brand.": "बताइए आप क्या और कहाँ बनाते हैं, और किसी दूसरे ब्रांड के लिए कौन सा एक दरवाज़ा खोल सकते हैं।",
    "Meet the founder": "संस्थापक से मिलें", "A short call, so both sides know it fits.": "एक छोटी कॉल, ताकि दोनों तरफ़ पता चले कि तालमेल है।",
    "Introductions": "परिचय", "To brands whose customers, suppliers or stalls overlap with yours.": "उन ब्रांडों से जिनके ग्राहक, सप्लायर या स्टॉल आपसे मिलते हैं।",
    "Grow in public": "सबके सामने बढ़ें", "Brands present Independent Society together, and each one is credited on the conversation it presents.": "ब्रांड मिलकर Independent Society प्रस्तुत करते हैं, और हर एक को उस बातचीत पर श्रेय मिलता है जो वह प्रस्तुत करता है।",
    "Boot · Free and open source": "Boot · मुफ़्त और ओपन सोर्स", "Check any product before you buy it.": "ख़रीदने से पहले कोई भी प्रोडक्ट जाँचें।",
    "Check a product": "प्रोडक्ट जाँचें", "Other ways to use it": "इस्तेमाल के दूसरे तरीक़े",
    "Paste a product link from any shop. Boot reads the page and checks it against the Zeroing standard: where it is made, the claims, the materials, the price. It quotes what it found and tells you what to ask the brand. For small brands, Boot also gives market research, keyword ideas, a claim check against Indian advertising rules and a design check. Shoppers use it to find a few good homegrown picks. No sign-up, no ads.": "किसी भी दुकान का प्रोडक्ट लिंक पेस्ट करें। Boot पेज पढ़कर उसे Zeroing मानक पर जाँचता है: कहाँ बना, क्या दावे हैं, मटीरियल, कीमत। जो मिला उसे उद्धृत करता है और बताता है कि ब्रांड से क्या पूछें। छोटे ब्रांडों के लिए Boot मार्केट रिसर्च, कीवर्ड, भारतीय विज्ञापन नियमों पर दावों की जाँच और डिज़ाइन जाँच भी देता है। ख़रीदार इससे कुछ अच्छे घरेलू विकल्प ढूँढते हैं। न साइन-अप, न विज्ञापन।",
    "Why Zeroing exists": "Zeroing क्यों है", "India runs on small businesses and on people whose work is never written down. These are the numbers we started from.": "भारत छोटे कारोबारों और उन लोगों पर चलता है जिनका काम कभी दर्ज नहीं होता। हमने इन आँकड़ों से शुरुआत की।",
    "businesses registered on Udyam and the Udyam Assist Platform, June 2026": "उद्यम और उद्यम असिस्ट प्लेटफ़ॉर्म पर पंजीकृत कारोबार, जून 2026",
    "Together they make about 31% of India's GDP and almost half of its exports, and employ 38.9 crore people.": "ये मिलकर भारत की GDP का लगभग 31% और निर्यात का लगभग आधा हिस्सा बनाते हैं, और 38.9 करोड़ लोगों को रोज़गार देते हैं।",
    "Source:": "स्रोत:", "official MSME fact sheet, reported by IANS, 26 June 2026": "आधिकारिक MSME फ़ैक्ट शीट, IANS की रिपोर्ट, 26 जून 2026",
    "13 in 100": "100 में 13", "use social media to market themselves": "अपनी मार्केटिंग के लिए सोशल मीडिया का इस्तेमाल करते हैं",
    "Seven in ten still rely on word of mouth and traditional selling. Many find it hard to sell beyond their own town, and credit is still hard to get.": "दस में से सात अब भी मुँह-ज़बानी प्रचार और पारंपरिक बिक्री पर निर्भर हैं। कई के लिए अपने शहर से बाहर बेचना मुश्किल है, और क़र्ज़ मिलना अब भी कठिन है।",
    "9 in 10": "10 में 9", "Indian workers work informally": "भारतीय कामगार अनौपचारिक रूप से काम करते हैं",
    "Fewer than one in ten has a job contract longer than a year, and about one in ten has any social security. Most of the country's working life leaves no record.": "दस में से एक से भी कम के पास एक साल से लंबा नौकरी अनुबंध है, और लगभग दस में से एक के पास कोई सामाजिक सुरक्षा है। देश की ज़्यादातर कामकाजी ज़िंदगी का कोई रिकॉर्ड नहीं रहता।",
    "Together": "साथ मिलकर", "small firms get better at their craft": "छोटी फ़र्में अपने काम में बेहतर होती हैं",
    "A study of two foundry clusters in South India found that firms which cooperated, with each other and along their supply chain, built significantly stronger technical capability.": "दक्षिण भारत के दो फ़ाउंड्री क्लस्टरों की एक स्टडी में पाया गया कि जिन फ़र्मों ने आपस में और अपनी सप्लाई चेन में सहयोग किया, उनकी तकनीकी क्षमता काफ़ी मज़बूत हुई।",
    "Every figure here is traced to its source by": "यहाँ हर आँकड़े का स्रोत खोजा है:", ", the research lab of Zeroing.": ", Zeroing की रिसर्च लैब ने।",
    "So we find each other's customers, instead of paying for them.": "इसलिए हम ग्राहकों के लिए पैसे देने के बजाय एक-दूसरे के ग्राहक ढूँढते हैं।",
    "Making something in India? Take a stall with us.": "भारत में कुछ बनाते हैं? हमारे साथ स्टॉल लीजिए।", "Tell us about your brand. We read every application and reply within 14 days.": "अपने ब्रांड के बारे में बताइए। हम हर आवेदन पढ़ते हैं और 14 दिनों में जवाब देते हैं।",
    "The brands in the lane": "गली के ब्रांड", "Zeroing brands, in 24 seconds": "Zeroing ब्रांड, 24 सेकंड में", "How it works on this site": "इस साइट पर यह कैसे काम करता है",
    "Indian making, in pictures": "भारतीय कारीगरी, तस्वीरों में", "Meet all the brands": "सभी ब्रांडों से मिलें", "Zeroing logo": "Zeroing लोगो",
    "Film: one stall is easy to miss. INDSO, Ampor, Vedi Kade, Independent Society and The Other Details light up one by one. A whole lane is not.": "फ़िल्म: एक स्टॉल आसानी से छूट जाता है। INDSO, Ampor, Vedi Kade, Independent Society और The Other Details एक-एक कर रोशन होते हैं। पूरी गली नहीं छूटती।",
    // get boot
    "Before you pay, see what the page really says.": "पैसे देने से पहले देखिए, पेज असल में क्या कहता है।",
    "Paste any product link from any Indian shop. Boot shows what the page promises, what the law says it must show, what it leaves out, and who made it, with the page's own words as proof. Free, and no brand can pay to change it (": "किसी भी भारतीय दुकान का कोई भी प्रोडक्ट लिंक पेस्ट करें। Boot दिखाता है कि पेज क्या वादा करता है, क़ानून के हिसाब से उसे क्या दिखाना चाहिए, क्या छूट गया है, और इसे किसने बनाया, पेज के अपने शब्दों के सबूत के साथ। मुफ़्त, और कोई ब्रांड पैसे देकर इसे नहीं बदल सकता (",
    "how Boot works and earns": "Boot कैसे काम करता है और कैसे कमाता है",
    "). For small Indian brands it is also a free core team: a private check of your own pages, market research, keywords and a claim check. Run it in your browser, keep it on your phone, run it on your own computer, or use it inside Claude or ChatGPT.": ")। छोटे भारतीय ब्रांडों के लिए यह मुफ़्त टीम भी है: अपने पेजों की निजी जाँच, मार्केट रिसर्च, कीवर्ड और दावों की जाँच। इसे ब्राउज़र में चलाएँ, फ़ोन पर रखें, अपने कंप्यूटर पर चलाएँ, या Claude या ChatGPT के अंदर इस्तेमाल करें।",
    "Open Boot in your browser": "ब्राउज़र में Boot खोलें", "No sign-up · No ads": "न साइन-अप · न विज्ञापन", "MIT licence": "MIT लाइसेंस", "Four ways to use Boot": "Boot इस्तेमाल करने के चार तरीक़े",
    "All four are free. Nothing you type is saved unless you tick \"share to improve Boot\", and you can delete a shared entry any time.": "चारों मुफ़्त हैं। जब तक आप \"Boot सुधारने के लिए शेयर करें\" पर टिक न करें, आपका लिखा कुछ भी सहेजा नहीं जाता, और शेयर की गई एंट्री आप कभी भी हटा सकते हैं।",
    "Easiest · Any phone or computer": "सबसे आसान · कोई भी फ़ोन या कंप्यूटर", "Run it on the website": "वेबसाइट पर चलाएँ",
    "Open Boot in any browser. Find gives you a short list of homegrown picks with filters and sorting. My brand builds a plan for your brand and hands it to Claude or ChatGPT.": "किसी भी ब्राउज़र में Boot खोलें। 'खोजें' फ़िल्टर और क्रम के साथ घरेलू विकल्पों की छोटी सूची देता है। 'मेरा ब्रांड' आपके ब्रांड के लिए योजना बनाकर Claude या ChatGPT को सौंपता है।",
    "Android and iPhone · Works offline once opened": "Android और iPhone · एक बार खोलने के बाद ऑफ़लाइन चलता है", "Keep it on your phone": "फ़ोन पर रखें",
    "Open Boot on your phone, then add it to your home screen. On Android, tap the browser menu and choose Install app or Add to Home screen. On iPhone, tap Share in Safari, then Add to Home Screen. It opens like an app and uses very little data.": "फ़ोन पर Boot खोलें, फिर उसे होम स्क्रीन पर जोड़ें। Android पर ब्राउज़र मेन्यू में Install app या Add to Home screen चुनें। iPhone पर Safari में Share, फिर Add to Home Screen दबाएँ। यह ऐप की तरह खुलता है और बहुत कम डेटा लेता है।",
    "Android app:": "Android ऐप:", "Download Boot for Android": "Android के लिए Boot डाउनलोड करें",
    "Windows, Mac or Linux · Your data stays with you": "Windows, Mac या Linux · आपका डेटा आपके पास रहता है", "Run it on your own computer": "अपने कंप्यूटर पर चलाएँ",
    "Download Boot, unzip it, and run": "Boot डाउनलोड करें, अनज़िप करें, और चलाएँ", "in the folder. Boot opens at": "उस फ़ोल्डर में। Boot यहाँ खुलता है:",
    "and works without our servers. The engine for website checks can run on your own free Cloudflare account; the README explains each step.": "और हमारे सर्वर के बिना चलता है। वेबसाइट जाँच का इंजन आपके अपने मुफ़्त Cloudflare अकाउंट पर चल सकता है; README हर क़दम समझाता है।",
    "Download Boot (zip)": "Boot डाउनलोड करें (zip)", "Source code on GitHub": "GitHub पर सोर्स कोड", "For founders · Claude and ChatGPT": "संस्थापकों के लिए · Claude और ChatGPT",
    "Use it inside Claude or ChatGPT": "Claude या ChatGPT के अंदर इस्तेमाल करें",
    "Add Boot's skills to Claude, or paste Boot's instructions into a ChatGPT project. Your assistant then works like a small brand team: researching competitors, finding keywords Indians search, and checking claims before you post.": "Claude में Boot की स्किल जोड़ें, या ChatGPT प्रोजेक्ट में Boot के निर्देश पेस्ट करें। फिर आपका असिस्टेंट एक छोटी ब्रांड टीम की तरह काम करता है: प्रतिस्पर्धियों पर रिसर्च, भारतीयों के खोजे जाने वाले कीवर्ड, और पोस्ट से पहले दावों की जाँच।",
    "Download Boot skills": "Boot स्किल डाउनलोड करें", "ChatGPT instructions": "ChatGPT निर्देश",
    // standard
    "The Zeroing standard · How brands are chosen": "Zeroing मानक · ब्रांड कैसे चुने जाते हैं", "Made in India. Made to last. Made honestly.": "भारत में बना। टिकने के लिए बना। ईमानदारी से बना।",
    "Zeroing is not a directory. A brand joins Zeroing only when it meets the standard on this page, and it stays only while it keeps meeting it. Here is what the standard asks of every brand, and why it matters to the people who buy from them.": "Zeroing कोई डायरेक्टरी नहीं है। कोई ब्रांड तभी जुड़ता है जब वह इस पेज के मानक पर खरा उतरे, और तभी तक रहता है जब तक खरा उतरता रहे। यहाँ बताया है कि मानक हर ब्रांड से क्या माँगता है, और उनसे ख़रीदने वालों के लिए यह क्यों मायने रखता है।",
    "Read the standard": "मानक पढ़ें", "Apply to join": "जुड़ने के लिए आवेदन करें", "Applies to every brand in Zeroing": "Zeroing के हर ब्रांड पर लागू", "Written December 2026": "दिसंबर 2026 में लिखा गया",
    "Eight guidelines": "आठ दिशानिर्देश", "Each one says why it matters, what we ask of a brand, and what you can check for yourself.": "हर एक बताता है कि यह क्यों मायने रखता है, हम ब्रांड से क्या माँगते हैं, और आप ख़ुद क्या जाँच सकते हैं।",
    "Origin": "मूल", "Made in India, by people we can name.": "भारत में बना, उन लोगों के हाथों जिनका नाम हम ले सकते हैं।", "Shoppers want to know who made what they are holding.": "ख़रीदार जानना चाहते हैं कि जो उनके हाथ में है, उसे किसने बनाया।",
    "What we ask:": "हम क्या माँगते हैं:", "What you can check:": "आप क्या जाँच सकते हैं:",
    "the brand designs its products and makes them, or has them made, in India, and can say where and by whom.": "ब्रांड अपने प्रोडक्ट भारत में डिज़ाइन करता है और बनाता है या बनवाता है, और बता सकता है कि कहाँ और किसने।",
    "every brand page in Zeroing says what the brand makes and links straight to its own shop.": "Zeroing का हर ब्रांड पेज बताता है कि ब्रांड क्या बनाता है और सीधे उसकी दुकान का लिंक देता है।",
    "Honesty": "ईमानदारी", "Claim only what you can show.": "वही दावा करें जो दिखा सकें।", "One claim that does not hold undoes every claim beside it.": "एक झूठा दावा उसके साथ के हर दावे को बेकार कर देता है।",
    "every claim on a label, page or ad has a document behind it. A claim that cannot be backed is taken down. INDSO did this on its own pages before asking it of anyone else.": "लेबल, पेज या विज्ञापन के हर दावे के पीछे एक दस्तावेज़ हो। जिस दावे का सबूत न हो, उसे हटा दिया जाता है। INDSO ने दूसरों से माँगने से पहले यह अपने पेजों पर किया।",
    "ask any brand here for the proof behind a claim. If it cannot show you, tell us.": "यहाँ किसी भी ब्रांड से किसी दावे का सबूत माँगें। अगर वह न दिखा सके, तो हमें बताएँ।",
    "Craft": "कारीगरी", "Skill you can see.": "हुनर जो दिखे।", "The work is the value. It should not be hidden.": "काम ही मूल्य है। इसे छिपाना नहीं चाहिए।",
    "name the craft and the material, and show how the thing is made.": "शिल्प और मटीरियल का नाम लें, और दिखाएँ कि चीज़ कैसे बनती है।", "brand pages show what the products are made of and how.": "ब्रांड पेज दिखाते हैं कि प्रोडक्ट किससे और कैसे बने हैं।",
    "Design": "डिज़ाइन", "Designed here, not copied.": "यहीं डिज़ाइन किया, नक़ल नहीं।", "Original design is what makes a brand worth seeking out.": "मौलिक डिज़ाइन ही किसी ब्रांड को ढूँढने लायक बनाता है।",
    "the brand's products are its own designs, not white-label stock with a new logo.": "ब्रांड के प्रोडक्ट उसके अपने डिज़ाइन हों, नए लोगो वाला किसी और का माल नहीं।", "if you have seen the same product sold elsewhere under another name, tell us.": "अगर आपने वही प्रोडक्ट कहीं और किसी दूसरे नाम से बिकते देखा है, तो हमें बताएँ।",
    "Culture worn every day, not as a costume.": "संस्कृति जो रोज़ पहनी जाए, पोशाक की तरह नहीं।",
    "Vedi Kade works with Madras checks and Tamil handloom. INDSO starts from haldi doodh, the turmeric milk made at home. Tradition stays alive when it is part of ordinary life, not saved for a festival shoot.": "Vedi Kade मद्रास चेक और तमिल हथकरघे के साथ काम करता है। INDSO घर के हल्दी दूध से शुरू होता है। परंपरा तब ज़िंदा रहती है जब वह रोज़ की ज़िंदगी का हिस्सा हो, सिर्फ़ त्योहार के फ़ोटोशूट के लिए न रखी जाए।",
    "the brand is rooted in a real tradition, makes it for life today, and credits the people and places it comes from.": "ब्रांड किसी असली परंपरा से जुड़ा हो, उसे आज की ज़िंदगी के लिए बनाए, और उन लोगों और जगहों को श्रेय दे जहाँ से वह आती है।",
    "brand pages tell the story behind the craft and the place it comes from.": "ब्रांड पेज शिल्प और उसकी जगह के पीछे की कहानी बताते हैं।",
    "Show the practice, not the word.": "शब्द नहीं, काम दिखाएँ।", "A named material tells a shopper more than the word \"sustainable\".": "किसी मटीरियल का नाम ख़रीदार को \"सस्टेनेबल\" शब्द से ज़्यादा बताता है।",
    "share specific practices in materials, making, packaging and care, and say who checked each one: the founder, or someone independent.": "मटीरियल, बनावट, पैकेजिंग और देखभाल के ठोस तरीक़े बताएँ, और यह भी कि हर एक को किसने जाँचा: संस्थापक ने, या किसी स्वतंत्र व्यक्ति ने।",
    "once three brands have shared their practices, the Shop page lists them, each labelled with who stands behind it.": "जब तीन ब्रांड अपने तरीक़े बता देंगे, Shop पेज उन्हें दिखाएगा, हर एक के साथ यह कि उसकी ज़िम्मेदारी किसकी है।",
    "Price": "कीमत", "One honest price.": "एक ईमानदार कीमत।", "A price that changes between the ad and the checkout spends trust that took years to build.": "विज्ञापन और चेकआउट के बीच बदलने वाली कीमत सालों में बना भरोसा ख़र्च कर देती है।",
    "no invented \"was\" prices, and the same offer wherever the brand shows it.": "कोई गढ़ी हुई \"पहले की\" कीमत नहीं, और ब्रांड जहाँ भी दिखाए वहाँ एक ही ऑफ़र।", "compare a brand's ad, product page and checkout. They should say the same thing.": "ब्रांड का विज्ञापन, प्रोडक्ट पेज और चेकआउट मिलाएँ। तीनों एक ही बात कहें।",
    "Every brand opens a door for another.": "हर ब्रांड दूसरे के लिए एक दरवाज़ा खोलता है।", "Small brands grow faster when they share suppliers, customers and lessons.": "छोटे ब्रांड सप्लायर, ग्राहक और सबक साझा करके तेज़ी से बढ़ते हैं।",
    "every brand names one door it can open for another brand in Zeroing, and opens it.": "हर ब्रांड बताता है कि वह Zeroing के किसी दूसरे ब्रांड के लिए कौन सा दरवाज़ा खोल सकता है, और उसे खोलता है।", "the Open notebook shares lessons from a real shop, mistakes included.": "खुली नोटबुक एक असली दुकान के सबक साझा करती है, ग़लतियों समेत।",
    "What shoppers will ask for next": "ख़रीदार आगे क्या माँगेंगे", "The standard is written for where buying is going, not where it has been.": "यह मानक इस बात के लिए लिखा है कि ख़रीदारी किधर जा रही है, न कि किधर से आई है।",
    "Who made it, and where.": "किसने बनाया, और कहाँ।", "A name and a place, not a warehouse address.": "एक नाम और एक जगह, गोदाम का पता नहीं।", "Every ingredient and material, in full.": "हर सामग्री और मटीरियल, पूरा।",
    "The whole list, with what each thing is there to do.": "पूरी सूची, साथ में यह कि हर चीज़ किस काम के लिए है।", "Fewer things that last longer.": "कम चीज़ें जो ज़्यादा टिकें।", "Things that are worth looking after and can be mended.": "ऐसी चीज़ें जिनकी देखभाल हो सके और जो मरम्मत से फिर चल सकें।",
    "Culture they can live in.": "संस्कृति जिसमें वे जी सकें।", "Made for a Tuesday, not only for a wedding.": "किसी आम मंगलवार के लिए बना, सिर्फ़ शादी के लिए नहीं।", "Prices without tricks.": "बिना चालाकी की कीमतें।", "One price, one offer, explained.": "एक कीमत, एक ऑफ़र, समझाया हुआ।",
    "How a brand comes in": "ब्रांड कैसे शामिल होता है", "The Zeroing process, start to finish.": "Zeroing की प्रक्रिया, शुरू से अंत तक।",
    "Step 1": "क़दम 1", "Step 2": "क़दम 2", "Step 3": "क़दम 3", "Step 4": "क़दम 4", "Step 5": "क़दम 5", "Apply.": "आवेदन करें।",
    "The brand tells us what it makes, where, and one door it could open for another brand. We reply within 14 days.": "ब्रांड बताता है कि वह क्या और कहाँ बनाता है, और किसी दूसरे ब्रांड के लिए कौन सा दरवाज़ा खोल सकता है। हम 14 दिनों में जवाब देते हैं।",
    "Read against the standard.": "मानक पर परखना।", "We go through the eight guidelines with the founder, claim by claim.": "हम संस्थापक के साथ आठों दिशानिर्देश, दावा दर दावा, देखते हैं।",
    "Try the product.": "प्रोडक्ट आज़माना।", "We use what the brand makes, the way a customer would.": "हम ब्रांड की बनाई चीज़ वैसे ही इस्तेमाल करते हैं जैसे एक ग्राहक करेगा।",
    "Open the door.": "दरवाज़ा खोलना।", "The brand joins Zeroing and makes good on the door it named.": "ब्रांड Zeroing से जुड़ता है और जिस दरवाज़े का वादा किया था, उसे पूरा करता है।",
    "Check again every year.": "हर साल फिर से जाँच।", "A brand stays while it keeps meeting the standard.": "ब्रांड तभी तक रहता है जब तक मानक पर खरा उतरता रहे।",
    "How we find brands": "हम ब्रांड कैसे ढूँढते हैं", "Most good brands don't apply. We go looking, and this is what we look for.": "ज़्यादातर अच्छे ब्रांड आवेदन नहीं करते। हम ख़ुद ढूँढने जाते हैं, और यह देखते हैं।",
    "Where we look": "हम कहाँ देखते हैं", "Where things are made, not where they are advertised.": "जहाँ चीज़ें बनती हैं, वहाँ नहीं जहाँ उनका विज्ञापन होता है।",
    "Craft towns and weaving clusters, makers' markets, a founder's own website, and the brands our customers tell us about. We almost never start from an ad.": "शिल्प वाले शहर और बुनकर क्लस्टर, कारीगरों के बाज़ार, संस्थापक की अपनी वेबसाइट, और वे ब्रांड जिनके बारे में हमारे ग्राहक बताते हैं। हम शायद ही कभी किसी विज्ञापन से शुरू करते हैं।",
    "Signal 1": "संकेत 1", "Signal 2": "संकेत 2", "Signal 3": "संकेत 3", "Signal 4": "संकेत 4", "Signal 5": "संकेत 5",
    "Something you can't buy anywhere else.": "कुछ ऐसा जो और कहीं न मिले।", "A product, a material or a design that is the brand's own.": "कोई प्रोडक्ट, मटीरियल या डिज़ाइन जो ब्रांड का अपना हो।",
    "A maker you can name.": "एक कारीगर जिसका नाम लिया जा सके।", "The founder, the workshop, the town. If nobody can tell us who made it, we stop there.": "संस्थापक, वर्कशॉप, शहर। अगर कोई नहीं बता सकता कि इसे किसने बनाया, तो हम वहीं रुक जाते हैं।",
    "A claim that survives one question.": "एक दावा जो एक सवाल झेल सके।", "We pick the boldest claim on the page and ask for the proof. The answer tells us more than the rest of the site.": "हम पेज का सबसे बड़ा दावा चुनकर उसका सबूत माँगते हैं। जवाब बाक़ी साइट से ज़्यादा बता देता है।",
    "A price that explains itself.": "एक कीमत जो ख़ुद को समझाए।", "The brand can say what the money pays for: material, hands, time.": "ब्रांड बता सके कि पैसा किस चीज़ का है: मटीरियल, हाथ, समय।",
    "A reason to exist now.": "आज होने की एक वजह।", "It answers something people are asking for today, not only what they bought ten years ago.": "यह उस चीज़ का जवाब है जो लोग आज माँग रहे हैं, सिर्फ़ उसका नहीं जो उन्होंने दस साल पहले ख़रीदा।",
    "What rules a brand out": "ब्रांड को क्या बाहर करता है", "Four things, at any stage.": "चार चीज़ें, किसी भी चरण पर।",
    "Stock bought from a catalogue and sold under a new logo. Invented \"was\" prices. Claims with nothing behind them. Another maker's design passed off as its own.": "कैटलॉग से ख़रीदा माल नए लोगो के साथ बेचना। गढ़ी हुई \"पहले की\" कीमतें। बिना आधार के दावे। किसी और कारीगर का डिज़ाइन अपना बताकर बेचना।",
    "Some brands we admire are not part of Zeroing. We list them, with links to their own sites, on": "कुछ ब्रांड जिन्हें हम पसंद करते हैं, Zeroing का हिस्सा नहीं हैं। हम उन्हें उनकी साइट के लिंक के साथ यहाँ दिखाते हैं:", "Homegrown brands worth knowing": "जानने लायक घरेलू ब्रांड",
    "How we talk about our brands": "हम अपने ब्रांडों के बारे में कैसे बात करते हैं", "The same honesty applies to every post, page and pitch Zeroing puts out, for our brands and about anyone else.": "Zeroing की हर पोस्ट, पेज और पिच पर यही ईमानदारी लागू होती है, हमारे ब्रांडों के लिए भी और किसी और के बारे में भी।",
    "Start from real life.": "असली ज़िंदगी से शुरू करें।", "A moment people know, like a friend asking \"where did you get this?\", before any product or logo.": "किसी प्रोडक्ट या लोगो से पहले, ऐसा पल जिसे लोग जानते हैं, जैसे किसी दोस्त का पूछना \"यह कहाँ से लिया?\"।",
    "One idea at a time.": "एक बार में एक विचार।", "Each post makes one point and gives one reason to believe it.": "हर पोस्ट एक बात कहती है और उस पर भरोसे की एक वजह देती है।",
    "Every number has a source.": "हर आँकड़े का स्रोत होता है।", "The report, the year and the sample are named on the post itself. If a figure can't be traced, it doesn't go out.": "रिपोर्ट, साल और सैंपल पोस्ट पर ही लिखे होते हैं। जिस आँकड़े का स्रोत न मिले, वह नहीं जाता।",
    "A brand's claims are the brand's to make.": "ब्रांड के दावे ब्रांड ही करे।", "We say something about a brand's product only when the brand has confirmed it in writing.": "हम किसी ब्रांड के प्रोडक्ट के बारे में तभी कुछ कहते हैं जब ब्रांड ने लिखित में पुष्टि की हो।",
    "Nothing against anyone.": "किसी के ख़िलाफ़ कुछ नहीं।", "We don't run down other brands, ours or anyone else's. We show what is good and let it stand.": "हम दूसरे ब्रांडों को नीचा नहीं दिखाते, अपने हों या किसी और के। हम अच्छा दिखाते हैं और उसे अपने दम पर खड़ा रहने देते हैं।",
    "Gifted and paid posts say so.": "तोहफ़े में मिली और पेड पोस्ट यह साफ़ बताती हैं।", "Every gifted or paid creator post is labelled as an ad, as India's advertising standards require.": "हर तोहफ़े वाली या पेड क्रिएटर पोस्ट पर 'विज्ञापन' लिखा होता है, जैसा भारत के विज्ञापन मानक कहते हैं।",
    "No paid features dressed as news.": "ख़बर के भेस में कोई पेड फ़ीचर नहीं।", "We don't buy articles. If press writes about a brand, it is because a journalist chose to.": "हम लेख नहीं ख़रीदते। अगर प्रेस किसी ब्रांड पर लिखता है, तो इसलिए कि किसी पत्रकार ने ऐसा चुना।",
    "Offers are never the headline.": "ऑफ़र कभी हेडलाइन नहीं होते।", "A brand is worth buying for what it makes, not for this week's discount.": "ब्रांड अपनी बनाई चीज़ के लिए ख़रीदने लायक है, इस हफ़्ते की छूट के लिए नहीं।",
    "Why buy from a Zeroing brand": "Zeroing ब्रांड से क्यों ख़रीदें",
    "Because you can see who made it, what is in it, and why it costs what it costs. And because every button opens the brand's own shop: you buy straight from the people who made the thing, and Zeroing takes no cut.": "क्योंकि आप देख सकते हैं कि इसे किसने बनाया, इसमें क्या है, और इसकी कीमत इतनी क्यों है। और क्योंकि हर बटन ब्रांड की अपनी दुकान खोलता है: आप सीधे बनाने वालों से ख़रीदते हैं, और Zeroing कोई कमीशन नहीं लेता।",
    "Made by Zeroing brands": "Zeroing ब्रांडों का बनाया",
  };
  const KEY = "z:lang"; let lang = "en";
  try { lang = localStorage.getItem(KEY) || ((navigator.language || "").startsWith("hi") ? "hi" : "en"); } catch { /* storage off */ }
  if (/[?&]lang=hi\b/.test(location.search)) lang = "hi"; if (/[?&]lang=en\b/.test(location.search)) lang = "en";
  const tr = (s) => { const k = s.replace(/\s+/g, " ").trim(); return k && HI[k] ? s.replace(/\S[\s\S]*\S|\S/, HI[k]) : null; };
  const SKIP = "script,style,code,pre,blockquote,input,textarea,[data-noi18n]";
  function walk(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const p = n.parentElement; if (!p || p.closest(SKIP)) continue; const t = tr(n.nodeValue); if (t) n.nodeValue = t; }
    root.querySelectorAll?.("[placeholder],[aria-label]").forEach((e) => ["placeholder", "aria-label"].forEach((a) => { const v = e.getAttribute(a), t = v && tr(v); if (t) e.setAttribute(a, t); }));
  }
  const css = document.createElement("style");
  css.textContent = `@font-face{font-family:Hind;src:url(/fonts/hind-400.woff2) format("woff2");font-weight:400 500;font-display:swap;unicode-range:U+0900-097F,U+200C-200D,U+20B9,U+25CC,U+A8E0-A8FF}
@font-face{font-family:Hind;src:url(/fonts/hind-600.woff2) format("woff2");font-weight:600 900;font-display:swap;unicode-range:U+0900-097F,U+200C-200D,U+20B9,U+25CC,U+A8E0-A8FF}
html.hi body{font-family:var(--sans,system-ui),Hind,sans-serif;line-height:1.65}html.hi h1,html.hi h2,html.hi h3,html.hi .display{font-family:inherit;font-weight:700;line-height:1.3;letter-spacing:0}
html.hi body,html.hi button,html.hi input{font-family:"General Sans",system-ui,Hind,sans-serif}
.zlang{border:1px solid currentColor;background:none;color:inherit;border-radius:999px;padding:5px 12px;font:600 .85rem/1 system-ui,Hind,sans-serif;cursor:pointer;opacity:.85}`;
  document.head.appendChild(css);
  function start() {
    const menu = document.getElementById("menu-open"), host = menu ? menu.parentElement : document.querySelector("header");
    if (host && !document.getElementById("zlang")) {
      const b = document.createElement("button"); b.id = "zlang"; b.type = "button"; b.className = "zlang"; b.dataset.noi18n = "";
      b.textContent = lang === "hi" ? "English" : "हिंदी"; b.setAttribute("aria-label", lang === "hi" ? "Switch to English" : "हिंदी में देखें");
      b.addEventListener("click", () => { try { localStorage.setItem(KEY, lang === "hi" ? "en" : "hi"); } catch { /* ignore */ } location.href = location.pathname + (lang === "hi" ? "?lang=en" : "?lang=hi") + location.hash; });
      menu ? host.insertBefore(b, menu) : host.appendChild(b);
    }
    if (lang === "hi") {
      try { localStorage.setItem(KEY, "hi"); } catch { /* ignore */ }
      document.documentElement.lang = "hi"; document.documentElement.classList.add("hi"); walk(document.body);
      new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((x) => x.nodeType === 1 && walk(x)))).observe(document.body, { childList: true, subtree: true });
    } else { try { localStorage.setItem(KEY, "en"); } catch { /* ignore */ } }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
