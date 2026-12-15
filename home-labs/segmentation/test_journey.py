"""End-to-end check of this package, scoped to a disposable named Compose project."""
import os,pathlib,socket,subprocess,time
from verify import verify
ROOT=pathlib.Path(__file__).resolve().parent
project='cyberspace-segmentation-check-'+str(os.getpid())
with socket.socket() as sock:sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
env={**os.environ,'GATEWAY_PORT':str(port)}
base=['docker','compose','-p',project,'-f',str(ROOT/'compose.yml')]
fixed=base+['-f',str(ROOT/'compose.fixed.yml')]
def run(command):subprocess.run(command,cwd=ROOT,env=env,check=True,stdout=subprocess.DEVNULL)
def observe(expected):
 for i in range(12):
  try:
   data=verify(port)
   if data['serviceReached'] is expected:return data
  except OSError:pass
  time.sleep(.5)
 raise AssertionError('The expected service reachability was not observed.')
try:
 run(base+['up','--build','-d']);before=observe(False)
 run(fixed+['up','-d']);after=observe(True)
 assert before['stage']=='fault-observed' and after['stage']=='corrected'
 print('PASS: isolated initial fault, narrow correction and local verification receipt.')
finally:run(fixed+['down','--remove-orphans'])
