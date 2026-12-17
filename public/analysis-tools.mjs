import{SYSTEM_HELPERS}from'./system-helpers.mjs';
// Real local transformations and explicit mathematical models. No network scans, shell or uploads.
const fail=message=>{throw Error(message)};
function numeric(text){const n=Number(text);return String(text).trim()!==''&&Number.isFinite(n)?n:fail('Enter a finite number.');}
function ipv4(text){if(!/^\d{1,3}(\.\d{1,3}){3}$/.test(text))fail('Enter an IPv4 address.');const o=text.split('.').map(Number);if(o.some(x=>x>255))fail('IPv4 octets must be 0–255.');return o.reduce((v,n)=>(v*256+n)>>>0,0)}
const ipString=n=>[24,16,8,0].map(s=>(n>>>s)&255).join('.');
export function subnetDetails(text){
 const [address,prefix,...rest]=text.trim().split('/');
 if(rest.length||!/^\d{1,2}$/.test(prefix||''))fail('Use IPv4/prefix, /0–32.');
 const ip=ipv4(address),p=Number(prefix);
 if(p>32)fail('Prefix must be /0–32.');
 const mask=p===0?0:(0xffffffff<<(32-p))>>>0;
 const network=(ip&mask)>>>0,last=(network|~mask)>>>0;
 return {
  network:ipString(network),prefix:p,hostBits:32-p,
  mask:ipString(mask),wildcard:ipString((~mask)>>>0),last:ipString(last),
  addresses:2**(32-p),usable:p>=31?2**(32-p):2**(32-p)-2,
  firstUsable:ipString(p>=31?network:network+1),
  lastUsable:ipString(p>=31?last:last-1),
  semantics:p===31?'RFC 3021 point-to-point; both addresses usable':p===32?'Single host route':'Conventional broadcast subnet',
  rangeScope:'CIDR arithmetic only. Prefix is the network-prefix bit count, not bits borrowed from a parent. Usable excludes only network/broadcast where applicable; special-purpose reservations and actual routing are not checked.',
 };
}
export function permissionDetails(text){if(!/^[0-7]{3}$/.test(text.trim()))fail('Use three octal digits, such as 640.');return text.trim().split('').map(x=>{const n=Number(x);return ((n&4)?'r':'-')+((n&2)?'w':'-')+((n&1)?'x':'-')}).join('');}
export function umaskDetails(text){const p=text.trim().split(/[ ,]+/);if(p.length!==2||p.some(x=>!/^0?[0-7]{3}$/.test(x)))fail('Use requested mode and mask: 666 027.');const requested=parseInt(p[0],8),mask=parseInt(p[1],8),mode=requested&~mask&0o777;return {requested:requested.toString(8).padStart(3,'0'),mask:mask.toString(8).padStart(3,'0'),result:mode.toString(8).padStart(3,'0'),symbolic:permissionDetails(mode.toString(8).padStart(3,'0')),scope:'Permission-bit model; default ACLs and application chmod can change actual results.'};}
export function passwordSpace(text){const p=text.trim().split(/[ ,]+/).map(numeric);if(p.length!==2||!Number.isInteger(p[0])||!Number.isInteger(p[1])||p[0]<1||p[0]>1000000||p[1]<1||p[1]>10000)fail('Use alphabet size 1–1000000 and length 1–10000.');return {bits:p[1]*Math.log2(p[0]),log10Combinations:p[1]*Math.log10(p[0]),assumption:'Independent uniformly random characters. This is not a strength estimate for a human-chosen password.'};}
export function transferSeconds(text){const p=text.trim().split(/[ ,]+/).map(numeric);if(p.length!==3||p[0]<0||p[1]<=0||p[2]<=0||p[2]>100)fail('Use bytes >= 0, bit/s > 0, efficiency 0–100%.');const n=p[0]*8/(p[1]*p[2]/100);if(!Number.isFinite(n))fail('Result outside numeric range.');return {seconds:n,assumption:'Constant effective throughput; overhead is represented only by the efficiency input.'};}
export function privateAddress(text){const ip=ipv4(text.trim());const first=ip>>>24,second=(ip>>>16)&255;return {address:ipString(ip),rfc1918:first===10||first===172&&second>=16&&second<=31||first===192&&second===168,note:'Non-RFC1918 does not mean publicly routable: loopback, documentation, multicast and other special ranges exist.'};}
export function hexDecode(text){const h=text.replace(/\s/g,'');if(h.length>200000||! /^(?:[\da-fA-F]{2})*$/.test(h))fail('Use complete hexadecimal byte pairs (maximum 100 KB).');return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(h.match(/../g)||[],x=>parseInt(x,16)));}
export function textHex(text){return Array.from(new TextEncoder().encode(text),x=>x.toString(16).padStart(2,'0')).join(' ');}
export function base64Encode(text){const bytes=new TextEncoder().encode(text);let s='';for(const b of bytes)s+=String.fromCharCode(b);return btoa(s);}
export function base64Decode(text){if(text.length>200000||! /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(text))fail('Use standard padded Base64 (maximum 200 KB).');return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(text),x=>x.charCodeAt(0)));}
export function jwtInspect(text){if(text.length>65536)fail('Token is larger than 64 KB.');const parts=text.split('.');if(parts.length!==3||parts.some(x=>!/^[A-Za-z0-9_-]+$/.test(x)))fail('Use a three-part compact JWT.');const decode=s=>{let b=s.replaceAll('-','+').replaceAll('_','/');b+='='.repeat((4-b.length%4)%4);return JSON.parse(base64Decode(b))};return {header:decode(parts[0]),payload:decode(parts[1]),verified:false,warning:'Decoded only. Signature, issuer, audience, expiry and trust have NOT been verified. Do not paste a live credential.'};}
export function measuredRate(text){const p=text.trim().split(/[ ,]+/).map(numeric);if(p.length!==2||p[0]<0||p[1]<=0)fail('Use transferred bytes >= 0 and seconds > 0.');const bytesPerSecond=p[0]/p[1],bitsPerSecond=8*bytesPerSecond;if(!Number.isFinite(bitsPerSecond))fail('Result outside numeric range.');return {bytesPerSecond,bitsPerSecond,scope:'Average over the supplied observation interval; not a live network measurement.'};}
export function bandwidthDelay(text){const p=text.trim().split(/[ ,]+/).map(numeric);if(p.length!==2||p[0]<0||p[1]<0)fail('Use capacity in bit/s and round-trip time in milliseconds, both nonnegative.');const bits=p[0]*p[1]/1000;if(!Number.isFinite(bits))fail('Result outside numeric range.');return {bits,bytes:bits/8,scope:'Ideal bandwidth-delay product. This is not a measured TCP window, throughput guarantee or automatic host configuration.'};}
export function resourceUsage(text){const p=text.trim().split(/[ ,]+/).map(numeric);if(p.length!==2||p[0]<0||p[1]<=0||p[0]>p[1])fail('Use used >= 0 and total > 0, with used <= total; both in the same unit.');return {used:p[0],total:p[1],remaining:p[1]-p[0],usedPercent:p[0]/p[1]*100,scope:'Supplied measurements only, in a consistent unit. Disk, memory, swap, inode or descriptor counts; not live host monitoring. CPU busy/total intervals use the same ratio.'};}
export function loadPerCore(text){const p=text.trim().split(/[ ,]+/).map(numeric);if(p.length!==2||p[0]<0||!Number.isSafeInteger(p[1])||p[1]<1)fail('Use a nonnegative load average and a positive integer CPU-core count.');const ratio=p[0]/p[1];return {loadAverage:p[0],cores:p[1],loadPerCore:ratio,scope:'Supplied load average divided by logical CPU count. Load includes runnable/uninterruptible tasks; this is not CPU utilisation percentage or live host monitoring.'};}
export function portRange(text){if(!/^\d{1,5}$/.test(text.trim()))fail('Use one integer TCP/UDP port, 0–65535.');const port=Number(text);if(port>65535)fail('Port must be 0–65535.');return {port,range:port<1024?'System: 0–1023':port<49152?'User: 1024–49151':'Dynamic/private: 49152–65535',reserved:port===0,scope:'IANA port ranges; port 0 is reserved. A range does not identify an actual running service. No network connection was made.'};}
export const ANALYSIS_TOOLS=[
...SYSTEM_HELPERS,
{id:'resource-usage',title:'Resource usage from measurements|Ressourcennutzung aus Messwerten|Ìlò ohun èlò láti ìwọ̀n|Resource usage from measurements',example:'25 100',hint:'Used, total · same unit · supplied values, not live monitoring',run:resourceUsage},
{id:'load-per-core',title:'Load average per CPU|Lastmittel je CPU|Load àárín fún CPU|Load average per CPU',example:'2.5 4',hint:'Load average, logical CPU count · not CPU %',run:loadPerCore},
{id:'port-range',title:'TCP/UDP port range|TCP/UDP-Portbereich|Ìwọ̀n ibùdó TCP/UDP|TCP/UDP port range',example:'443',hint:'Integer port 0–65535 · classification only',run:portRange},
{id:'rate',title:'Measured average transfer rate|Gemessene mittlere Übertragungsrate|Ìwọ̀n ìṣàn dátà àárín|Measured average transfer rate',example:'1000000 2',hint:'Transferred bytes, duration seconds',run:measuredRate},
{id:'bdp',title:'Bandwidth-delay product|Bandbreiten-Verzögerungsprodukt|Ìsọdipúpọ̀ bandwidth àti ìdádúró|Bandwidth-delay product',example:'100000000 20',hint:'Capacity bit/s, RTT milliseconds',run:bandwidthDelay},
{id:'subnet',title:'IPv4 subnet|IPv4-Subnetz|Subnet IPv4|IPv4 subnet',example:'192.0.2.44/24',hint:'IPv4 range and network range: IPv4/CIDR /0–32; subnet host count, host bits and subnet bits (CIDR network-prefix length). This is arithmetic, not a public-routability test.',hints:{
 en:'IPv4 range and network range: IPv4/CIDR /0–32; subnet host count, host bits and subnet bits (CIDR network-prefix length). This is arithmetic, not a public-routability test.',
 de:'IPv4-Adressbereich: IPv4/CIDR /0–32; Hostanzahl, Hostbits und Netzpräfixbits. Die berechneten Hostgrenzen prüfen keine reservierten Bereiche oder tatsächliche Erreichbarkeit.',
 yo:'Ààlà àdírẹ́sì IPv4: IPv4/CIDR /0–32; iye host, bit host àti bit prefix nẹ́tíwọ́ọ̀kì. Èyí jẹ́ ìṣírò; kò ṣàyẹ̀wò àdírẹ́sì àkànṣe tàbí bí a ṣe lè dé wọn.',
 pcm:'IPv4 address and network range: enter IPv4/CIDR /0–32. See host count, host bits and network-prefix bits. Na calculation; e no check reserved address or whether network fit reach am.',
 },run:subnetDetails},
{id:'permissions',title:'POSIX permissions|POSIX-Rechte|Àṣẹ POSIX|POSIX permissions',example:'640',hint:'Octal mode',run:permissionDetails},
{id:'umask',title:'POSIX umask|POSIX-Umask|Umask POSIX|POSIX umask',example:'666 027',hint:'Requested mode, mask',run:umaskDetails},
{id:'space',title:'Random password space|Zufälliger Passwortraum|Ààyè ọ̀rọ̀ aṣínà àrìnàkò|Random password space',example:'62 16',hint:'Alphabet size, length',run:passwordSpace},
{id:'transfer',title:'Transfer duration|Übertragungsdauer|Àkókò gbigbe dátà|Transfer duration',example:'1000000 10000000 80',hint:'Bytes, bit/s, efficiency %',run:transferSeconds},
{id:'private-ip',title:'RFC 1918 address check|RFC-1918-Adressprüfung|Ìṣàyẹ̀wò àdírẹ́sì RFC 1918|RFC 1918 address check',example:'192.168.10.3',hint:'IPv4',run:privateAddress},
{id:'hex-decode',title:'Hex to UTF-8|Hex zu UTF-8|Hex sí UTF-8|Hex to UTF-8',example:'48 42',hint:'Hexadecimal bytes',run:hexDecode},
{id:'text-hex',title:'UTF-8 to hex|UTF-8 zu Hex|UTF-8 sí hex|UTF-8 to hex',example:'HB',hint:'UTF-8 text',run:textHex},
{id:'b64-encode',title:'UTF-8 to Base64|UTF-8 zu Base64|UTF-8 sí Base64|UTF-8 to Base64',example:'HB',hint:'UTF-8 text',run:base64Encode},
{id:'b64-decode',title:'Base64 to UTF-8|Base64 zu UTF-8|Base64 sí UTF-8|Base64 to UTF-8',example:'SEI=',hint:'Base64',run:base64Decode},
{id:'jwt',title:'JWT structure inspector|JWT-Strukturinspektor|Ìṣàyẹ̀wò ìṣètò JWT|JWT structure inspector',example:'eyJhbGciOiJub25lIn0.eyJzdWIiOiJ0cmFpbmluZyJ9.dHJhaW5pbmc',hint:'Training JWT only · decoded, NOT verified',run:jwtInspect},
{id:'sha256',title:'SHA-256 fingerprint|SHA-256-Prüfsumme|Ìka SHA-256|SHA-256 fingerprint',example:'HB',hint:'Text · local cryptography',run:async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),n=>n.toString(16).padStart(2,'0')).join('')}
];
