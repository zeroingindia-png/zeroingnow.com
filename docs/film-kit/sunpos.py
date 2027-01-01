import math
def sun(h,day=141,lat=28.61,lon=77.21,tz=82.5):
    B=2*math.pi*(day-81)/364; e=9.87*math.sin(2*B)-7.53*math.cos(B)-1.5*math.sin(B); dec=math.radians(23.45*math.sin(2*math.pi*(284+day)/365)); st=h+(4*(lon-tz)+e)/60; H=math.radians(15*(st-12)); L=math.radians(lat)
    el=math.asin(math.sin(L)*math.sin(dec)+math.cos(L)*math.cos(dec)*math.cos(H)); az=math.atan2(-math.sin(H)*math.cos(dec),math.cos(L)*math.sin(dec)-math.sin(L)*math.cos(dec)*math.cos(H))%(2*math.pi); return math.degrees(az),math.degrees(el)
if __name__=='__main__':
    for h in (12,13,14,15,16,17,18): a,e=sun(h); print(h,round(a,1),round(e,1),'2.5 m edge moves',round(2.5/math.tan(math.radians(e)),2))
