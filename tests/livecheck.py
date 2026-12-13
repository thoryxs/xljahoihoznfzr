import urllib.request
req=urllib.request.Request('https://thoryxs.github.io/xljahoihoznfzr/docs/',headers={'Cache-Control':'no-cache','Pragma':'no-cache'})
d=urllib.request.urlopen(req,timeout=90).read()
s=d.decode('utf-8','ignore')
print('len',len(d))
print('A6SCREEN' in s, 'data:video/mp4' in s)