"""200 messy searches, the way people really type: typos, Hinglish, Hindi, brand names, links, nonsense. None may end in an empty screen."""
import random
from playwright.sync_api import sync_playwright
W = "saree sari kurta kurti lehnga jhumka jutti chappal bag purse wallet mug cup bowl thali diya candel incense agarbatti coffee chai chay tea masala ghee honey shahad chocolate haldi turmeric gel sunscreen shampoo oil tel soap sabun perfume attar notebook diary gift tohfa diwali rakhi wedding shaadi baby toy khilona men women mens bedsheet chadar cushion rug lamp brass copper pital tamba clay mitti block-print ajrakh khadi silk cotton cotten linen wool shawl bidri dhokra warli gond pichwai puppet walk mumbai jaipur kutch assam nagaland kerala lucknow".split()
ODD = ["हल्दी", "साड़ी", "चाय", "asdfgh", "?????", "₹500", "under 500", "best cream for oily skin", "something for mom", "gift for dad under 1000", "iphone", "nike shoes", "https://indso.in/products/x", "www.amazon.in/dp/B0", "okhai.org/products/bloom", "INDSO", "indso", "p tal", "ptal", "11 11", "<b>x</b>", "'; drop", "a", "aa", " ", "made in india", "white kurta size m", "gluten free", "vegan leather bag", "plastic free"]
random.seed(7)
def typo(w): i = random.randrange(len(w)); return random.choice([w[:i] + w[i + 1:], w[:i] + w[i] + w[i:], w])
qs = ODD + [" ".join(typo(random.choice(W)) for _ in range(random.choice([1, 1, 2, 3]))) for _ in range(170)]
with sync_playwright() as p:
    pg = p.chromium.launch().new_page(viewport={"width": 390, "height": 844}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.add_init_script("try{localStorage.setItem('z:consent','no')}catch(e){}"); pg.goto("http://localhost:8798/?nointake=1"); pg.wait_for_timeout(1200); bad = []
    for q in qs:
        pg.fill("#q", q); pg.wait_for_timeout(60)
        n = pg.evaluate("document.querySelectorAll('#picks .item, #picks .mk li, #picks [data-check]').length")
        if not n: bad.append(q)
    assert not errs, errs[:3]; assert not bad, bad
    print(f"messy searches: ok ({len(qs)}, none empty)")
