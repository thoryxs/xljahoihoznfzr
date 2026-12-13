import urllib.request, io
for url in ['https://thoryxs.github.io/xljahoihoznfzr/','https://thoryxs.github.io/xljahoihoznfzr/docs/index.html','https://thoryxs.github.io/xljahoihoznfzr/docs/']:
    try:
        d=urllib.request.urlopen(url,timeout=60).read(); s=d.decode('utf-8','ignore')
        print(url,len(d),'A6SCREEN' in s,'data:video/mp4' in s)
    except Exception as e:
        print(url,'ERR',e)
s=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
print('local docs/index.html',len(s),'A6SCREEN' in s, s.count('data:video/mp4'))