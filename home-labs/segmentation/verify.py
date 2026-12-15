"""Read only the training gateway on IPv4 loopback; export a portable local receipt."""
import argparse,json,datetime,urllib.request

def verify(port=8787):
 if not 1024<=port<=65535:raise ValueError('Use a port from 1024 to 65535.')
 with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(f'http://127.0.0.1:{port}/status',timeout=5) as response:data=json.load(response)
 if data.get('project')!='cyberspace-segmentation':raise ValueError('This is not the expected training gateway.')
 return {'schemaVersion':1,'lab':'network-segmentation','stage':'corrected' if data.get('serviceReached') is True else 'fault-observed','serviceReached':data.get('serviceReached') is True,'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'target':f'http://127.0.0.1:{port}/status','notice':'Local observation, not a signed remote attestation.'}
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--port',type=int,default=8787);args=p.parse_args();print(json.dumps(verify(args.port),indent=2))
