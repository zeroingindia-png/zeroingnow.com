import geopandas as gpd,json,warnings,subprocess;warnings.filterwarnings('ignore')
l=gpd.read_parquet('LGD.parquet').to_crs(7755); l['geometry']=l.make_valid()
P={'Anoopgarh':'Ganganagar','Dudu':'Jaipur','Jaipur Gramin':'Jaipur','Jodhpur Gramin':'Jodhpur','Kekri':'Ajmer','Neem Ka Thana':'Sikar','Gangapurcity':'Sawai Madhopur','Shahpura':'Bhilwara','Sanchor':'Jalore'}
m=l.stname=='RAJASTHAN'; l.loc[m,'dtname']=[P.get(x,x) for x in l[m].dtname]
d=l[['stname','dtname','geometry']].dissolve(['stname','dtname']).reset_index(); print(len(d))
d.to_file('d.geojson',driver='GeoJSON')
