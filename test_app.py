import sys,unittest
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,'web')
import server
from fastapi.testclient import TestClient
class Tests(unittest.TestCase):
    def setUp(self):
        self.c=TestClient(server.app,headers={'X-LDM':'1'})
    def test_public(self):
        self.assertEqual(self.c.get('/').status_code,200)
        self.assertEqual(self.c.get('/login').status_code,404)
    def test_publication(self):
        with patch('server.infer',return_value='Here is the paper\n```json\n[{"dcterms:title":"Paper text"},{"title":"Another dataset"}]\n```\nDone') as model:
            for name in ['paper.txt','paper.pdf']:
                data=b'Paper text' if name.endswith('txt') else Path('web/static/ArchiTIBLDMAssistantWWW.pdf').read_bytes()
                r=self.c.post('/api/metadata',files={'publication':(name,data)})
                self.assertEqual(len(r.json()['records']),2)
                if name.endswith('txt'): self.assertIn('0',r.json()['matches'])
                self.assertIn('Creator means dataset creator',model.call_args.args[1][0]['content'])
                self.assertEqual(model.call_args.args[0],'metadata')
    def test_invalid(self):
        with self.assertRaises(ValueError):server.normalize('[{"title":"partial"}')
        self.assertEqual(self.c.post('/api/metadata',files={'publication':('x.pdf',b'')}).status_code,400)
    def test_chat(self):
        with patch('server.infer',return_value='answer') as model:
            r=self.c.post('/api/graph',json={'question':'next','history':[{'role':'assistant','content':'previous'}]})
            self.assertEqual(r.json()['answer'],'answer')
            agent,m=model.call_args.args
            self.assertEqual(agent,'graph')
            self.assertIn('SDM-RDFizer',m[0]['content'])
            self.assertEqual(m[1]['content'],'previous')

class ResearchTests(unittest.TestCase):
    def test_gallery_sources(self):
        with TestClient(server.app) as c:
            data=c.get('/static/research/data.json').json()
            self.assertEqual(len(data['models']),5)
            self.assertEqual(len(data['validation']),14)
            for _,n in data['validation']:
                self.assertTrue(0<=n<=data['votes'])
            for name in ['time','approval','workload','validation','agreement','kappa','interface']:
                self.assertTrue(c.get('/static/research/'+name+'.pdf').content.startswith(b'%PDF'))

    def test_suggested_relation(self):
        with TestClient(server.app) as c, patch('server.infer',return_value='[{"dcterms:title":"Tox21"}]'):
            response=c.post('/api/recommendation',json={'question':'Toxicity prediction'},headers={'X-LDM':'1'})
            self.assertIn('hasDataset',response.json()['graph'])
