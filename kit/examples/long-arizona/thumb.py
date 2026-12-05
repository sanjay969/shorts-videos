import base64, pathlib
from playwright.sync_api import sync_playwright
b=lambda f:'data:image/jpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode()
font='data:font/otf;base64,'+base64.b64encode(open('fonts/Inter-Black.otf','rb').read()).decode()
html=f'''<style>@font-face{{font-family:I;src:url({font})}}body{{margin:0;width:1280px;height:720px;overflow:hidden;font-family:I;position:relative;background:#0c1834}}
.a{{position:absolute}}</style>
<div class=a style="left:0;top:0;width:1280px;height:720px;background:url({b('review/th/t9.20.jpg')}) 8% 85%/135% no-repeat;filter:saturate(1.25) brightness(1.05)"></div>
<div class=a style="left:0;top:0;width:1280px;height:300px;background:linear-gradient(rgba(8,16,40,.92),rgba(8,16,40,0))"></div>
<div class=a style="left:34px;top:26px;font-size:112px;color:#fff;white-space:nowrap;-webkit-text-stroke:14px #08122a;paint-order:stroke fill;letter-spacing:-2px">NAMES <span style="color:#FFC74A">AT LAST?</span></div>
<div class=a style="right:34px;bottom:30px;width:640px;height:380px;border:9px solid #fff;border-radius:18px;transform:rotate(-3deg);box-shadow:0 24px 50px rgba(0,0,0,.7);background:url({b('review/th2/t186.40.jpg')}) 46% 52%/175% no-repeat"></div>'''
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':1280,'height':720}); pg.set_content(html); pg.wait_for_timeout(800); pg.screenshot(path='thumbnail.jpg',type='jpeg',quality=92); br.close()
