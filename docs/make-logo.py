from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import cairosvg, io
from PIL import Image
f=TTFont('/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf')
f=instantiateVariableFont(f,{'wght':800})
gs=f.getGlyphSet();cm=f.getBestCmap();hm=f['hmtx']
size=54;s=size/f['head'].unitsPerEm;x=68;base=48;paths=[]
for ch in 'voyavist':
    g=cm[ord(ch)];p=SVGPathPen(gs,ntos=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.'))
    gs[g].draw(TransformPen(p,(s,0,0,-s,x,base)));paths.append(p.getCommands());x+=hm[g][0]*s-1.3
W=round(x+2)
# Mark: a map pin holding a V. The V is cut out (transparent) in the logo and filled on icons.
PIN='M32 2A24 24 0 0 0 8 26C8 41 22 52 32 62 42 52 56 41 56 26A24 24 0 0 0 32 2Z'
VEE='M18 18H26.5L32 31.5 37.5 18H46L36 41H28Z'
def mark(c): return f'<path fill="{c}" fill-rule="evenodd" d="{PIN}{VEE}"/>'
def logo(c): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 64" width="{W}" height="64" role="img" aria-label="Voyavist">{mark(c)}<path fill="{c}" d="{"".join(paths)}"/></svg>'
# Favicon: white V and white edge, so it also reads on dark browser tabs
FAVSQ=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="{PIN}" fill="#000" stroke="#fff" stroke-width="3" paint-order="stroke"/><path d="{VEE}" fill="#fff"/></svg>'
# App icons: white pin on a black square
TILE=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#000"/><g transform="translate(11.5 11.5) scale(.64)">{mark("#fff")}</g></svg>'
o='public/brand/'
open(o+'logo.svg','w').write(logo('#000'));open(o+'logo-white.svg','w').write(logo('#fff'));open('public/favicon.svg','w').write(FAVSQ)
cairosvg.svg2png(logo('#000').encode(),write_to=o+'logo.png',output_width=1200)
for n,sz,sq in (('apple-touch-icon',180,True),('icon-192',192,True),('icon-512',512,True)): cairosvg.svg2png(TILE.encode(),write_to=f'public/{n}.png',output_width=sz,output_height=sz)
im=Image.open(io.BytesIO(cairosvg.svg2png(FAVSQ.encode(),output_width=256,output_height=256)));im.save('public/favicon.ico',sizes=[(16,16),(32,32),(48,48)])
# social cards
import textwrap
def text(t,x,y,size,w):
    ff=instantiateVariableFont(TTFont('/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf'),{'wght':w});g=ff.getGlyphSet();c=ff.getBestCmap();k=size/ff['head'].unitsPerEm;out=''
    for ch in t:
        n=c[ord(ch)];p=SVGPathPen(g);g[n].draw(TransformPen(p,(k,0,0,-k,x,y)));out+=p.getCommands();x+=ff['hmtx'][n][0]*k-size*.025*(w>700)
    return f'<path d="{out}"/>'
for l,lines,sub in (('en',['See which insurers','will cover your trip'],'Travel insurance comparison and guides'),('fr',['Voyez quels assureurs','couvrent votre voyage'],'Comparateur et guides de l’assurance voyage')):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#fff"/><path d="M60 0V630M1140 0V630M0 150H1200M0 520H1200" stroke="#000" stroke-width="2"/><svg x="90" y="45" width="{W}" height="64" viewBox="0 0 {W} 64">{mark("#000")}<path d="{"".join(paths)}"/></svg>{text(lines[0],90,300,82,800)}{text(lines[1],90,400,82,800)}{text(sub,90,585,30,500)}</svg>'
    cairosvg.svg2png(svg.encode(),write_to=o+f'og-{l}.png',output_width=1200)
print(W)
