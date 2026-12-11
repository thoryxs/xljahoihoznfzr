import io
# De intro-schermen zijn onderdeel-modellen die uit blokjes komen; de GIF-textuur moet daarop.
# parts2.js screen() heeft nu een video-mesh toegevoegd; check of die meedoet met de cube-animatie (userData.cubes / partify).
s=io.open('build/parts2.js',encoding='utf-8').read()
i=s.find('window.__A6SCR')
print('hook op',i)
j=s.find('function screen(w,h,r,front)')
print('screen op',j)
k=s.find('partify',j)
print('partify na screen:',k)
# toon de screen-functie volledige block
end=s.find('\n  function ',j+10)
print(s[j:end][:2000])