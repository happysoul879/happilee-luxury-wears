import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL as string;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
if (!url || !anon) console.warn('Supabase environment variables are missing.');
export const supabase = createClient(url || 'https://example.supabase.co', anon || 'missing-key');
function camel(value: any): any {
 if (Array.isArray(value)) return value.map(camel);
 if (!value || typeof value !== 'object') return value;
 const out: Record<string, any> = {};
 for (const [key,item] of Object.entries(value)) out[key.replace(/_([a-z])/g,(_,c)=>c.toUpperCase())]=camel(item);
 if ('imageUrl' in out && !('image' in out)) out.image=out.imageUrl;
 if ('logoPath' in out && !out.logoUrl) out.logoUrl=out.logoPath ? `${url}/storage/v1/object/public/happilee-store/${out.logoPath}` : '';
 return out;
}
function normalize(data:any){
 if(!data || typeof data!=='object') return data;
 const out=camel(data);
 if(out.posts) out.posts=out.posts.map((p:any)=>({...p,image:p.image||p.imageUrl||''}));
 if(out.post) out.post={...out.post,image:out.post.image||out.post.imageUrl||''};
 if(out.settings) out.settings={...out.settings,logoUrl:out.settings.logoUrl||''};
 return out;
}
async function request(method:string,path:string,body?:any){
 const session=(await supabase.auth.getSession()).data.session;
 const token=session?.access_token;
 let endpoint=path.replace(/^\/api/,'');
 let payload=body;
 if(endpoint==='/admin/logo'){endpoint='/admin/upload';payload={...body,kind:'logo'};}
 if(endpoint==='/admin/post-image'){endpoint='/admin/upload';payload={...body,kind:'product'};}
 const response=await fetch(`${url}/functions/v1/happilee-api${endpoint}`,{method,headers:{'Content-Type':'application/json',apikey:anon,...(token?{Authorization:`Bearer ${token}`}:{})},...(body===undefined?{}:{body:JSON.stringify(payload)})});
 const data=await response.json().catch(()=>({}));
 if(!response.ok) throw new Error(data.error||`Request failed (${response.status})`);
 return {data:normalize(data)};
}
export const api={get:(path:string)=>request('GET',path),post:(path:string,body:any)=>request('POST',path,body),put:(path:string,body:any)=>request('PUT',path,body),delete:(path:string)=>request('DELETE',path)};
export const auth={
 isSignedIn:()=>Boolean((supabase.auth as any)._currentSession),
 getUser:async()=>{const {data}=await supabase.auth.getUser();return data.user;},
 signIn:async(email:string,password:string)=>{const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;},
 signOut:async()=>{await supabase.auth.signOut();},
 sendPasswordReset:async(email:string)=>{const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:'https://happilee-luxury-wears.vercel.app/?admin-recovery=1'});if(error)throw error;},
 updatePassword:async(password:string)=>{const {error}=await supabase.auth.updateUser({password});if(error)throw error;},
 onAuthStateChange:(callback:(event:string,session:any)=>void)=>supabase.auth.onAuthStateChange(callback)
};
