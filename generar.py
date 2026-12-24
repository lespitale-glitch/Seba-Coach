#!/usr/bin/env python3
"""
Genera la web a partir de cliente.json + las plantillas de fuente/.

  Uso (MAC o PC):  python3 generar.py

Escribe: index.html, js/data.js, llms.txt, privacidad.html y 404.html.
NO edites esos tres archivos a mano: editá cliente.json (datos) o fuente/ (diseño/textos)
y volvé a correr este script.
"""
import json, re, sys, html
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
SALIDAS = {'fuente/index.html': 'index.html', 'fuente/data.js': 'js/data.js', 'fuente/llms.txt': 'llms.txt',
           'fuente/privacidad.html': 'privacidad.html', 'fuente/404.html': '404.html'}


def precio_es(n): return '$' + f'{n:,}'.replace(',', '.')      # $50.000
def precio_en(n): return f'ARS {n:,}'                           # ARS 50,000


def armar_valores(c):
    """Aplana cliente.json en claves con puntos y agrega los precios ya formateados."""
    v = {}
    def aplanar(obj, pre=''):
        for k, x in obj.items():
            if isinstance(x, dict): aplanar(x, pre + k + '.')
            elif not isinstance(x, list): v[pre + k] = str(x)
    aplanar(c)
    for k, p in c['planes'].items():
        v[f'planes.{k}.precio'] = precio_es(p['precio'])
        v[f'planes.{k}.precio_num'] = str(p['precio'])
        v[f'planes.{k}.precio_en'] = precio_en(p['precio'])
    minimo = min(p['precio'] for p in c['planes'].values())
    v['precio_desde'], v['precio_desde_en'] = precio_es(minimo), precio_en(minimo)
    return v


def completar(texto, v, origen):
    def cambiar(m):
        clave = m.group(1)
        if clave not in v: sys.exit(f'✘ PARAR: {origen} usa {{{{{clave}}}}} pero no existe en cliente.json')
        return v[clave]
    return re.sub(r'\{\{([a-z0-9_.]+)\}\}', cambiar, texto)


def sin_etiquetas(s): return html.unescape(re.sub(r'<[^>]+>', '', s))


def bloques_faq(c, v):
    vis, sch, en = [], [], []
    for f in c['faq']:
        q, a = completar(f['pregunta'], v, 'faq'), completar(f['respuesta'], v, 'faq')
        qe, ae = completar(f['pregunta_en'], v, 'faq'), completar(f['respuesta_en'], v, 'faq')
        n = f['id']
        vis.append(f'''            <details class="faq__item"{' open' if f.get('abierta') else ''}>
              <summary class="faq__q"><span data-i18n="faq.q{n}">{q}</span><i class="bi bi-plus-lg" aria-hidden="true"></i></summary>
              <p class="faq__a" data-i18n="faq.a{n}">{a}</p>
            </details>
''')
        sch.append('''              {
                "@type": "Question",
                "name": %s,
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": %s
                }
              }''' % (json.dumps(sin_etiquetas(q), ensure_ascii=False), json.dumps(sin_etiquetas(a), ensure_ascii=False)))
        en.append(f'    "faq.q{n}": {json.dumps(qe, ensure_ascii=False)},\n    "faq.a{n}": {json.dumps(ae, ensure_ascii=False)},\n')
    return ''.join(vis), ',\n'.join(sch), ''.join(en)


def main():
    c = json.loads((RAIZ / 'cliente.json').read_text(encoding='utf-8'))
    v = armar_valores(c)
    faq_html, faq_schema, faq_en = bloques_faq(c, v)
    print(f'[generar] Cliente: {c["sitio"]["dominio"]} · {len(c["planes"])} planes · {len(c["faq"])} preguntas')

    for origen, destino in SALIDAS.items():
        t = (RAIZ / origen).read_text(encoding='utf-8')
        t = t.replace('{{FAQ_HTML}}', faq_html).replace('{{FAQ_SCHEMA}}', faq_schema).replace('{{FAQ_EN}}', faq_en)
        t = completar(t, v, origen)
        if '{{' in t: sys.exit(f'✘ PARAR: quedó un {{{{…}}}} sin completar en {destino}')
        if destino == 'index.html':
            m = re.search(r'<script type="application/ld\+json">(.*?)</script>', t, re.S)
            try: json.loads(m.group(1))
            except Exception as e: sys.exit(f'✘ PARAR: el schema quedó mal armado: {e}')
        (RAIZ / destino).write_text(t, encoding='utf-8')
        print(f'[generar] ✔ {destino}')
    print('✔ OK — revisá en local y después commit + push')


if __name__ == '__main__':
    main()
