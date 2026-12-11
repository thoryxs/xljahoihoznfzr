import io
s=io.open('build/index_backup.html',encoding='utf-8',errors='ignore').read()
print('backup has intro4 markers:','A6P2' in s, len(s))
h=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
print('live index: A6P2','A6P2' in h)
print('git branch:', end=' ')