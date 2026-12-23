import cairosvg
def svg(pad,r):
  s=1024-2*pad;b=''
  h=48
  for j in range(12):
    for i in range(-1,12):
      x=i*100+(50 if j%2 else 0);b+=f'<rect x="{x+3}" y="{j*h+3}" width="94" height="{h-6}" fill="{"#a8322b" if (i*7+j*3)%4 else "#b63d33"}"/>'
  pts="0,592 340,592 340,300 512,160 684,300 684,592 1024,592"
  return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><defs><clipPath id="c"><rect width="1024" height="1024" rx="{r}"/></clipPath></defs><g transform="translate({pad},{pad}) scale({s/1024})"><g clip-path="url(#c)"><rect width="1024" height="1024" fill="#7f241f"/>{b}
<path d="M-40,1064 L-40,592 L{pts.replace(" "," L")} L1064,592 L1064,1064Z" fill="#14222b" stroke="#f3ead9" stroke-width="44"/>
<text x="506" y="910" font-family="DejaVu Sans" font-weight="700" font-style="oblique" font-size="350" text-anchor="middle" fill="#fff6e4">Б</text></g></g></svg>'''
for n,a in(('mac',(100,185)),('win',(0,150))):cairosvg.svg2png(svg(*a).encode(),write_to=f'/home/claude/online/desk/build/icon-{n}.png',output_width=1024,output_height=1024)
