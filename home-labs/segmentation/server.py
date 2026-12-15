"""Harmless localhost-only training service. No shell, scanner, credentials or uploads."""
import http.server,json,os,urllib.request,urllib.error
ROLE=os.environ.get('LAB_ROLE','gateway')
class Handler(http.server.BaseHTTPRequestHandler):
 def do_GET(self):
  if self.path not in ['/', '/status']:
   self.send_error(404);return
  if ROLE=='service':body={'service':'training-api','message':'Fictional training response','healthy':True}
  else:
   try:
    with urllib.request.build_opener(urllib.request.ProxyHandler({})).open('http://training-api:8080/status',timeout=2) as response:data=json.load(response)
    body={'project':'cyberspace-segmentation','serviceReached':data.get('healthy') is True,'diagnosis':'The authorised gateway can reach the isolated service.'}
   except (OSError,ValueError,urllib.error.URLError):body={'project':'cyberspace-segmentation','serviceReached':False,'diagnosis':'The gateway cannot resolve or reach the service network. Inspect its Docker network membership.'}
  encoded=json.dumps(body).encode();self.send_response(200);self.send_header('Content-Type','application/json');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(encoded)));self.end_headers();self.wfile.write(encoded)
 def log_message(self,*args):pass
if __name__=='__main__':http.server.ThreadingHTTPServer(('0.0.0.0',8080),Handler).serve_forever()
