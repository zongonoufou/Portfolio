"""Regénérer le CV factuel : python -m pip install reportlab ; python scripts/generate_cv.py."""
from pathlib import Path
import json
from xml.sax.saxutils import escape
import reportlab
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle

ROOT = Path(__file__).resolve().parent.parent
config = json.loads((ROOT / 'src/data/site.json').read_text())
font_dir = Path('/usr/share/fonts/truetype/dejavu')
normal_font, bold_font = font_dir / 'DejaVuSans.ttf', font_dir / 'DejaVuSans-Bold.ttf'
if not normal_font.exists():
    font_dir = Path(reportlab.__file__).parent / 'fonts'
    normal_font, bold_font = font_dir / 'Vera.ttf', font_dir / 'VeraBd.ttf'
pdfmetrics.registerFont(TTFont('CV', str(normal_font)))
pdfmetrics.registerFont(TTFont('CVBold', str(bold_font)))
pdfmetrics.registerFontFamily('CV', normal='CV', bold='CVBold', italic='CV', boldItalic='CVBold')
DEST = ROOT / 'public/cv/CV_Noufou_Zongo.pdf'
DEST.parent.mkdir(parents=True, exist_ok=True)
c = canvas.Canvas(str(DEST), pagesize=(595.276, 841.89))
c.setTitle('ZONGO Noufou — Software Engineer & Backend Developer')
c.setAuthor('ZONGO Noufou')
navy = HexColor('#14283b')
blue = HexColor('#3979a5')
muted = HexColor('#536679')
style = ParagraphStyle('Body', fontName='CV', fontSize=8.1, leading=13, textColor=muted)

def para(text, x, top, width, bold=False, size=None):
    s = ParagraphStyle('P', parent=style, fontName='CVBold' if bold else 'CV', fontSize=size or style.fontSize, textColor=navy if bold else muted)
    p = Paragraph(text, s)
    _, h = p.wrap(width, 800)
    p.drawOn(c, x, top-h)
    return top-h

def section(title, x, top, width):
    c.setStrokeColor(HexColor('#d4e0e9')); c.setLineWidth(.6)
    c.line(x, top-10, x+width, top-10)
    c.setFillColor(blue); c.setFont('CVBold', 8.3)
    c.drawString(x, top-1, title.upper())
    return top-29

c.setFillColor(HexColor('#edf4f9')); c.rect(0, 665, 596, 177, fill=1, stroke=0)
c.setFillColor(blue); c.rect(43, 788, 25, 3, fill=1, stroke=0)
c.setFillColor(navy); c.setFont('CVBold', 27); c.drawString(43, 746, config['name'])
c.setFont('CV', 10); c.drawString(44, 721, 'Software Engineer  |  Backend Developer')
c.setFillColor(muted); c.setFont('CV', 8.6)
c.drawString(44, 700, 'Network & Cybersecurity Enthusiast')
c.drawString(44, 679, config['location'])
contacts=[config.get('email'), config.get('github'), config.get('linkedin')]
contacts=[escape(x.removeprefix('https://').removeprefix('http://')) for x in contacts if x]
if contacts:
    c.setFillColor(blue); c.setFont('CVBold', 7); c.drawString(350, 774, 'CONTACT')
    contact_y=756
    for contact in contacts:
        contact_y=para(contact,350,contact_y,202,size=7.0)-9
y=640
y=para('Ingénieur logiciel orienté Backend, API et infrastructures informatiques. Je construis progressivement mes compétences en cybersécurité défensive, avec pour objectif de devenir ingénieur cybersécurité tout en conservant un solide socle de développement.',44,y,506)-26
left, right, lw, rw = 44, 288, 210, 263
ly=section('Compétences techniques',left,y,lw)
for title, text in [
 ('Backend', 'Python · FastAPI · Django · Django REST Framework · Java / Spring Boot · API REST'),
 ('Données', 'PostgreSQL · MySQL · Redis · Supabase Vector'),
 ('Frontend', 'React · TypeScript · JavaScript · Tailwind CSS'),
 ('Systèmes & réseaux', 'Windows Server 2022 · Administration Windows · Utilisateurs & GPO · VLAN · DHCP · DNS · Routage et commutation'),
 ('Cybersécurité — en progression', 'Kali Linux · Burp Suite · Wazuh / SIEM · Wireshark · Nmap · Analyse de journaux · OWASP Top 10 · Audit réseau · Scripts Python'),
 ('DevOps & outils', 'Git / GitHub · Linux · Docker · Docker Compose · CI/CD en approfondissement')
]:
    ly=para(title,left,ly,lw,True)-4
    ly=para(escape(text),left,ly,lw)-13
ly=section('Formation',left,ly-5,lw)
ly=para('Licence en Génie Informatique',left,ly,lw,True)-5
ly=para('Université Aube Nouvelle de Ouagadougou (UAUBEN)',left,ly,lw)
if config['experienceDates']['education']:
    ly=para(escape(config['experienceDates']['education']),left,ly-5,lw)
ry=section('Projets sélectionnés',right,y,rw)
for title, subtitle, text in [
 ('FATCON / FATO Emploi','Recrutement · Backend & recherche sémantique','Conception d’API, traitement des CV PDF et matching candidats / offres. FastAPI, React, Tailwind CSS, PostgreSQL et Supabase Vector.'),
 ('SafeMama.AI','Santé maternelle & vaccination · Conception','Analyse des besoins, conception logicielle, maquettage UI/UX et architecture applicative. Le périmètre présenté est celui de la conception.'),
 ('REPROTECT','Cybersécurité · Projet enregistré','Projet enregistré dans le cadre d’un challenge Hack2skill. Périmètre technique et état de développement à documenter ; aucune fonctionnalité livrée revendiquée.'),
 ('Laboratoire cybersécurité','Apprentissage pratique · Environnement isolé','Kali Linux, Ubuntu Server et VirtualBox. Exploration de l’analyse réseau avec Wireshark et Nmap, et de la supervision avec Wazuh.')
]:
    ry=para(title,right,ry,rw,True,size=9)-4
    ry=para(escape(subtitle),right,ry,rw,size=7.3)-5
    ry=para(escape(text),right,ry,rw)-15
ry=section('Expériences',right,ry-4,rw)
ry=para('Universal Metal',right,ry,rw,True)-4
ry=para('Expérience en informatique et réseaux en entreprise. Période et missions détaillées non communiquées.',right,ry,rw)-12
ry=para('Développement Web',right,ry,rw,True)-4
ry=para('Pratique du développement Web et projets logiciels présentés dans le portfolio.',right,ry,rw)
c.setStrokeColor(HexColor('#d4e0e9')); c.line(44,38,551,38)
c.setFillColor(muted); c.setFont('CV',6)
c.drawString(44,25,'Profil établi à partir des informations communiquées. Aucune date, certification ou mesure de performance inventée.')
c.save()
print(f'CV généré : {DEST.relative_to(ROOT)}')
