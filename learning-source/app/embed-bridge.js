import {mountInterfaceLanguage} from '../interface-i18n.mjs';
const setInterfaceLanguage=mountInterfaceLanguage('en');
if(window.parent!==window&&new URLSearchParams(location.search).get('embedded')==='1'){
 document.documentElement.dataset.embedded='true';
 addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='cyberspace-preferences')return;document.documentElement.dataset.theme=e.data.theme==='light'?'light':'dark';setInterfaceLanguage(e.data.language);document.documentElement.lang=['en','de','yo','pcm'].includes(e.data.language)?e.data.language:'en';});
 for(const a of document.querySelectorAll('a[href^="https://hephzibahbehulah.com"]'))a.target='_blank';
}
