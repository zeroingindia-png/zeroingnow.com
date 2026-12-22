"""100 simulated users for Boot: shoppers across India, overseas buyers and suppliers, and brand founders.
Each persona states a need in app terms (for, category, values, budget) plus needs the app may not cover yet."""
import random, json
random.seed(16122026)
REGIONS = ["Srinagar, J&K","Leh, Ladakh","Amritsar, Punjab","Shimla, Himachal","Dehradun, Uttarakhand","New Delhi","Gurugram, Haryana","Jaipur, Rajasthan","Jodhpur, Rajasthan",
 "Lucknow, UP","Varanasi, UP","Patna, Bihar","Ranchi, Jharkhand","Kolkata, West Bengal","Siliguri, West Bengal","Guwahati, Assam","Shillong, Meghalaya","Imphal, Manipur","Aizawl, Mizoram",
 "Gangtok, Sikkim","Bhubaneswar, Odisha","Raipur, Chhattisgarh","Bhopal, MP","Indore, MP","Ahmedabad, Gujarat","Surat, Gujarat","Kutch, Gujarat","Mumbai, Maharashtra","Pune, Maharashtra",
 "Nagpur, Maharashtra","Panaji, Goa","Bengaluru, Karnataka","Mysuru, Karnataka","Hyderabad, Telangana","Vijayawada, AP","Chennai, Tamil Nadu","Madurai, Tamil Nadu","Coimbatore, Tamil Nadu",
 "Kochi, Kerala","Thiruvananthapuram, Kerala","Puducherry","Port Blair, Andaman"]
ABROAD = ["Dubai, UAE (retail buyer)","London, UK (diaspora gift)","New Jersey, USA (wholesale buyer)","Singapore (concept store)","Berlin, Germany (sustainable store)","Toronto, Canada (diaspora)",
 "Sydney, Australia (boutique)","Tokyo, Japan (craft importer)","Nairobi, Kenya (distributor)","Kathmandu, Nepal (stockist)","Dhaka, Bangladesh (supplier of jute)","Colombo, Sri Lanka (spa chain)",
 "Paris, France (designer sourcing handloom)","Riyadh, Saudi Arabia (gifting company)","Los Angeles, USA (influencer)"]
CATS=["","Skincare","Hair and body","Clothing","Accessories","Food","Home","Stationery"]
TAGS=["made-in-india","handloom","ingredients-listed","indian-weather","unisex","upcycled"]
FOR=["","for-me","gift"]
BUD=["","600","2000","4000"]
EXTRA_SHOP=["pay cash on delivery","ships to my pincode","under ₹300","Hindi interface","Tamil interface","Bengali interface","men's grooming","kids","festival gifting (Diwali, Eid, Christmas, Onam)",
 "wedding return gifts in bulk","vegan only","fragrance-free for sensitive skin","plus sizes","reviews from real buyers","compare two products","save a wishlist","see it in a store near me"]
EXTRA_ABROAD=["ships internationally","wholesale price and minimum order","product certificates for import","pricing in USD/AED/GBP","sample order","private label","catalogue PDF","GST invoice and export papers","lead time and capacity"]
EXTRA_FOUNDER=["Hindi/regional language","WhatsApp-only, no website","Amazon/Flipkart listing instead of own site","Instagram shop only","help with packaging design","find suppliers and manufacturers",
 "funding and schemes","GST and compliance","pricing my product","find creators to gift","export to the Gulf/UK","list my brand on Boot"]
out=[]
for i in range(55):
    out.append({"id":i+1,"type":"shopper","from":REGIONS[i%len(REGIONS)],"for":random.choice(FOR),"cat":random.choice(CATS),
      "tags":random.sample(TAGS,k=random.choice([0,0,1,1,2])),"budget":random.choice(BUD),"wants":random.sample(EXTRA_SHOP,k=2)})
for j,a in enumerate(ABROAD):
    out.append({"id":56+j,"type":"overseas","from":a,"for":"","cat":random.choice(CATS),"tags":random.sample(TAGS,k=random.choice([0,1])),"budget":"","wants":random.sample(EXTRA_ABROAD,k=3)})
FCATS=["Skincare and personal care","Clothing and textiles","Food and drinks","Home and decor","Jewellery and accessories","Eyewear","Wellness","Kids","Crafts and art","Other"]
for k in range(30):
    out.append({"id":71+k,"type":"founder","from":REGIONS[(k*7)%len(REGIONS)],"category":random.choice(FCATS),"tier":random.choice(["Metro","Tier 2","Tier 3 and smaller","All over India","Outside India"]),
      "goal":random.choice(["First 100 customers","More repeat orders","A launch","Press and credibility","Get on a marketplace","Lower ad costs"]),"has_site":random.random()>0.3,"wants":random.sample(EXTRA_FOUNDER,k=2)})
import os
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'personas.json'),'w') as fh:
    json.dump(out,fh,indent=1,ensure_ascii=False)
print(len(out), sum(p['type']=='shopper' for p in out), sum(p['type']=='overseas' for p in out), sum(p['type']=='founder' for p in out))
