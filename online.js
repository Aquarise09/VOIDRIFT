const key='vr-online-session';
export let session=JSON.parse(sessionStorage.getItem(key)||'null');
export function save(s){session=s;if(s)sessionStorage.setItem(key,JSON.stringify(s));else sessionStorage.removeItem(key)}
export async function request(action,extra={}){
 const response=await fetch('/api/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,token:session.token,code:session.code,...extra})});
 const data=await response.json();if(!response.ok)throw Error(data.error||'Connection failed.');return data;
}
