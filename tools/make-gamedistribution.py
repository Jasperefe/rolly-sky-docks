"""Makes gamedistribution/index.html from index.html: real ads on, three.js and fonts from the folder, test tools out.
Then zip what is INSIDE the gamedistribution folder and upload that zip."""
import os,re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
s=open('index.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
rep("<script>window.ADS='demo'</script>","""<script>
window.ADS='gd';window.gdLog=[];
window["GD_OPTIONS"]={"gameId":"51ea4e1e9b954a6dabebb899376de4c4","onEvent":function(event){window.gdEvent?window.gdEvent(event.name):window.gdLog.push(event.name);}};
(function(d,s,id){var js,fjs=d.getElementsByTagName(s)[0];if(d.getElementById(id))return;js=d.createElement(s);js.id=id;js.src='https://html5.api.gamedistribution.com/main.min.js';js.onerror=function(){window.GD_FAIL=1;};fjs.parentNode.insertBefore(js,fjs);}(document,'script','gamedistribution-jssdk'));
</script>""")
s=re.sub(r'<meta name="claude:search"[^>]*>\n','<meta name="description" content="Roll, jump and glide through 100 levels as a little mouse postman.">\n',s)
s=re.sub(r'<link rel="preconnect"[^>]*>\n','',s)
R='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';X='U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';C='U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'
f=lambda n,w,file,r:"@font-face{font-family:'%s';font-weight:%d;font-display:swap;src:url(fonts/%s) format('woff2');unicode-range:%s}"%(n,w,file,r)
css=''.join(f('Fredoka',w,'fredoka-latin-%d-normal.woff2'%w,R)+f('Fredoka',w,'fredoka-latin-ext-%d-normal.woff2'%w,X) for w in(500,600,700))+f('M PLUS Rounded 1c',700,'m-plus-rounded-1c-cyrillic-700-normal.woff2',C)+f('M PLUS Rounded 1c',700,'m-plus-rounded-1c-latin-700-normal.woff2',R)
s,n=re.subn(r'<link href="https://fonts.googleapis[^>]*>','<style>'+css+'</style>',s);assert n==1
rep('https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js','lib/three.min.js')
s=re.sub(r'<div id="demo".*?</div>\n','<div id="demo" class="hide"><b id="demoT"></b><span id="demoN"></span></div>\n',s)
s=re.sub(r'let taps=0;function secretTap\(\)\{.*?\n','function secretTap(){}\n',s)
s=re.sub(r"window\.claude\?\.hot\?\.snapshot.*?\n",'',s);s=re.sub(r"window\.claude\?\.hot\?\.ready\?.*?\n",'start(null);\n',s)
open('gamedistribution/index.html','w').write(s)
print('outside addresses:',sorted(set(re.findall(r'https?://[^\s"\'\)<]+',s))),'claude mentions:',len(re.findall('claude',s,re.I)))
