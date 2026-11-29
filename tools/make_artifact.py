"""Transforme dist-single/index.html (document complet) en fragment publiable comme Artifact claude.ai :
pas de <!doctype>/<html>/<head>/<body>, titre et styles en tête. Sortie : dist-single/artifact.html"""
import os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
html = open(os.path.join(ROOT, 'dist-single', 'index.html'), encoding='utf-8').read()
head = re.search(r'<head>(.*?)</head>', html, re.S).group(1)
body = re.search(r'<body>(.*?)</body>', html, re.S).group(1)
title = re.search(r'<title>.*?</title>', head, re.S).group(0)
links = ''.join(re.findall(r'<link[^>]+fonts\.googleapis\.com/css2[^>]*>', head))
styles = ''.join(re.findall(r'<style[^>]*>.*?</style>', head, re.S))
scripts = ''.join(re.findall(r'<script[^>]*>.*?</script>', head, re.S))
out = (title + '\n<meta name="claude:viewport-fit-sides" content="cover">\n' + links + '\n' + styles + '\n'
       + body.strip() + '\n' + scripts + '\n')
open(os.path.join(ROOT, 'dist-single', 'artifact.html'), 'w', encoding='utf-8').write(out)
print('dist/artifact.html', len(out))
