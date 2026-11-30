import json,sys
html=open('bot/headless.html').read().split('\n')
d=json.loads(sys.argv[1])
for k,v in sorted(d.items(),key=lambda x:-x[1]):
    try:
        ln,col=map(int,k.split(':')[-2:]);line=html[ln-1];print(f'{v:5.1f}  ...{line[max(0,col-140):col+20]}')
    except Exception as e:print(v,k)
