import urllib.request
for u in ['https://thoryxs.github.io/xljahoihoznfzr/','https://thoryxs.github.io/xljahoihoznfzr/docs/index.html','https://thoryxs.github.io/xljahoihoznfzr/index.html']:
    try:
        d=urllib.request.urlopen(u,timeout=120).read(); s=d.decode('utf-8','ignore')
        print(u,len(d),'| introvid:','introvid' in s,'| data:video:','data:video/mp4' in s)
    except Exception as e:
        print(u,'ERR',e)