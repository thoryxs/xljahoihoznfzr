import urllib.request
for u in ['https://api.github.com/repos/thoryxs/xljahoihoznfzr/pages','https://api.github.com/repos/thoryxs/xljahoihoznfzr/branches']:
    try:
        r=urllib.request.Request(u,headers={'Authorization':'Bearer '+open(r'C:\Users\multi\.gh\tokens\ghu_token','rb').read().decode().strip() if False else ''})
        d=urllib.request.urlopen(r,timeout=60).read()
        print(u,len(d)); print(d[:1500].decode('utf-8','ignore'))
    except Exception as e:
        print(u,'ERR',e)