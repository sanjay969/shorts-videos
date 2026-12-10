from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
src = Image.open('review/th/t44.00.jpg').convert('RGB')
src = ImageEnhance.Brightness(ImageEnhance.Color(ImageEnhance.Contrast(src).enhance(1.15)).enhance(1.15)).enhance(1.18)
W, H = 1280, 720
big = src.resize((1536, 864), Image.LANCZOS)
im = Image.new('RGB', (W, H), (4, 40, 36)); im.paste(big, (190, -138))
# rust-red tint on the wreck area so it pops
g = Image.new('L', (W, H), 0); d = ImageDraw.Draw(g)
for x in range(W): d.line([(x, 0), (x, H)], fill=int(255 * max(0, min(1, (760 - x) / 480))))
im = Image.composite(Image.new('RGB', (W, H), (3, 24, 20)), im, g)
d = ImageDraw.Draw(im)
f = lambda s: ImageFont.truetype('fonts/Inter-Black.otf', s)
def t(xy, s, size, fill): d.text(xy, s, font=f(size), fill=fill, stroke_width=8, stroke_fill=(2, 10, 8))
t((52, 80), '67', 300, (246, 240, 224)); t((60, 390), 'YEARS', 150, (246, 240, 224))
d.rectangle([52, 562, 600, 668], fill=(200, 40, 58)); d.text((72, 571), 'UNDER', font=f(76), fill=(255, 255, 255)); w = d.textlength('UNDER ', font=f(76)); d.text((72 + w, 571), 'WATER', font=f(76), fill=(255, 200, 87)) if False else None
d.rectangle([52, 562, 600, 668], fill=(200, 40, 58)); d.text((72, 576), 'UNDERWATER', font=f(72), fill=(255, 255, 255))
im.save('renders/thumbnail.jpg', quality=92); im.resize((320, 180)).save('review/th_small.jpg')
