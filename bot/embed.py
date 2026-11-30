# re-embeds bot/bot.js into the game's startBot()
p='index.html';s=open(p).read()
a="window.startBot=()=>{";b="\n};\nif(location.hash==='#dbg')window.DBG={"
i=s.find(a)+len(a);j=s.find(b,i);assert i>len(a) and j>i
bot=open('bot/bot.js').read().replace('DBG.env()','window.__ENV()')
s=s[:i]+bot+s[j:];open(p,'w').write(s);print('embedded',len(bot))
