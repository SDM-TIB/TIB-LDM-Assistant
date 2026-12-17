import html
import json

def graph_html(result):
    records = result.get('records', [])[:12]
    matches = result.get('matches', {})
    nodes = [{'id':'root', 'label':result.get('source_name','Scientific Research Task'), 'kind':'Source' if result.get('task')=='extraction' else 'Question', 'detail':result.get('question',''), 'x':270,'y':55}]
    edges=[]
    for i,r in enumerate(records):
        y=155+i*115
        nodes.append({'id':str(i),'label':r.get('dcterms:title','Dataset'),'kind':'Dataset candidate','detail':json.dumps(r,indent=2,ensure_ascii=False),'x':180 if i%2==0 else 365,'y':y})
        quote=matches.get(str(i))
        edges.append({'a':'root','b':str(i),'verified':bool(quote),'label':'name found in source' if quote else ('hasDataset' if result.get('task')=='recommendation' else 'model suggestion')})
        if quote:
            nodes.append({'id':'q'+str(i),'label':'Source excerpt','kind':'Exact text match','detail':quote,'x':440 if i%2==0 else 90,'y':y+45})
            edges.append({'a':str(i),'b':'q'+str(i),'verified':True,'label':'matched text'})
    data=json.dumps({'nodes':nodes,'edges':edges},ensure_ascii=False).replace('<','\\u003c')
    page = r'''<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;font:13px system-ui;color:#21324c;background:#f6f8fd}.toolbar{padding:14px;background:#fff;border:1px solid #e0e6f0;border-radius:12px}.row{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}button,input{font:inherit;border:1px solid #d4ddec;background:white;border-radius:7px;padding:7px 10px}button{cursor:pointer}button:hover{background:#edf2ff}input{flex:1;min-width:120px}#stage{width:100%;height:480px;display:block;touch-action:none;background-image:radial-gradient(#cbd6e6 1px,transparent 1px);background-size:20px 20px;cursor:grab}#stage.dragging{cursor:grabbing}.node{cursor:grab}.node text{pointer-events:none;font-size:12px;paint-order:stroke;stroke:#f6f8fd;stroke-width:4px;stroke-linejoin:round;fill:#263d60}.edge-label{font-size:10px;fill:#4c6786;paint-order:stroke;stroke:#f6f8fd;stroke-width:3px;pointer-events:none}.details{padding:14px;background:white;border:1px solid #e0e6f0;border-radius:12px;max-height:210px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere}.hint{font-size:11px;color:#64748b;margin:7px 0}.selected circle{stroke:#f5a623;stroke-width:4}.muted{opacity:.13}#count{float:right;color:#617695;font-size:11px}button:focus-visible,.node:focus-visible{outline:2px solid #345bce}
</style></head><body>
<div class="toolbar"><b>Explore dataset connections</b><span id="count"></span><div class="hint">Blue: publication · Teal: dataset · Green: source excerpt<br>Solid edges: source-name matches · Dashed edges: model suggestions</div><div class="row"><input id="search" placeholder="Find a node…" aria-label="Find a node"><button id="find">Find</button><button id="fit">Fit</button><button id="plus" aria-label="Zoom in">+</button><button id="minus" aria-label="Zoom out">−</button><button id="pause">Pause motion</button><button id="labels">Hide relations</button></div><div class="hint">Drag nodes to arrange · Drag background to pan · Scroll to zoom · Select a node to highlight neighbours</div></div>
<svg id="stage" role="img" aria-label="Interactive dataset connection graph"><g id="viewport"><g id="edges"></g><g id="nodes"></g></g></svg>
<div class="details" id="details">Select a node to inspect its metadata or exact source excerpt.</div>
<pre hidden id="payload">__GRAPH_DATA__</pre><script src="/static/connections.js"></script></body></html>
'''.replace('__GRAPH_DATA__', html.escape(data))


    if result.get('task')=='recommendation':
        page=page.replace('Blue: publication · Teal: dataset · Green: source excerpt<br>Solid edges: source-name matches · Dashed edges: model suggestions','Blue: Scientific Research Task · Teal: candidate dataset<br>Dashed hasDataset links indicate suggested datasets.',1)
    return page
