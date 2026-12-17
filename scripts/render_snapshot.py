# Rough visual check of a jsdom snapshot with WeasyPrint (no JS; layout and type only).
import sys, re, weasyprint
html = open(sys.argv[1]).read()
root = '/tmp/zk2/app/public'
html = html.replace('href="/style.css"', f'href="file://{root}/style.css"')
css = open(f'{root}/style.css').read().replace("url('/fonts/", f"url('file://{root}/fonts/")
html = re.sub(r'<link rel="stylesheet"[^>]*>', f'<style>{css}\n@page {{ size: {sys.argv[3]}px 2000px; margin: 0 }}</style>', html)
weasyprint.HTML(string=html, base_url=root).write_pdf(sys.argv[2])
