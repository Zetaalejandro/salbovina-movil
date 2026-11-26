import {beforeAll,beforeEach,afterAll,it,expect,vi} from 'vitest'
const mocks=vi.hoisted(()=>({rpc:vi.fn(),from:vi.fn(),lookup:vi.fn(),signin:vi.fn(),eq:vi.fn(),maybe:vi.fn()}))
vi.mock('@supabase/supabase-js',()=>({createClient:()=>({rpc:mocks.rpc,from:mocks.from,auth:{admin:{getUserById:mocks.lookup},signInWithPassword:mocks.signin}})}))
let handle:(req:Request)=>Promise<Response>
beforeAll(async()=>{
 vi.stubGlobal('Deno',{env:{get:()=> 'local-test-only'},serve:(callback:typeof handle)=>{handle=callback}})
 await import('../supabase/functions/phone-password-login/index')
})
afterAll(()=>vi.unstubAllGlobals())
beforeEach(()=>{
 vi.clearAllMocks()
 mocks.rpc.mockResolvedValue({data:true,error:null})
 mocks.from.mockReturnValue({select:()=>({eq:mocks.eq})});mocks.eq.mockReturnValue({maybeSingle:mocks.maybe})
 mocks.maybe.mockResolvedValue({data:{user_id:'verified-id'},error:null})
 mocks.lookup.mockResolvedValue({data:{user:{email:'private@example.invalid'}},error:null})
 mocks.signin.mockResolvedValue({data:{user:{id:'verified-id'},session:{access_token:'fake-access',refresh_token:'fake-refresh'}},error:null})
})
const request=(body:unknown)=>handle(new Request('https://example.invalid',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://salbovina-movil-dev.netlify.app'},body:JSON.stringify(body)}))
it('resolves case-insensitive alias server-side and validates the same password',async()=>{
 for(const username of ['SALBOVINA','salbovina','SalBoViNa']){
  const r=await request({username,password:'existing-password'})
  expect(r.status).toBe(200);expect(await r.json()).toEqual({access_token:'fake-access',refresh_token:'fake-refresh'})
  expect(mocks.from).toHaveBeenLastCalledWith('username_login_aliases');expect(mocks.eq).toHaveBeenLastCalledWith('username','salbovina')
  expect(mocks.signin).toHaveBeenLastCalledWith({email:'private@example.invalid',password:'existing-password'})
 }
 const keys=mocks.rpc.mock.calls.filter(([,args])=>args.p_limit===6).map(([,args])=>args.p_key)
 expect(new Set(keys).size).toBe(1)
})
it('preserves Colombian phone login and its attempt limits',async()=>{
 expect((await request({phone:'+573001234567',password:'existing-password'})).status).toBe(200)
 expect(mocks.from).toHaveBeenCalledWith('phone_login_aliases');expect(mocks.eq).toHaveBeenCalledWith('phone_e164','+573001234567')
 expect(mocks.rpc.mock.calls.map(([,args])=>args.p_limit)).toEqual([6,40])
})
it('rejects an incorrect password without disclosing account details',async()=>{
 mocks.signin.mockResolvedValue({data:{},error:{message:'invalid credentials'}})
 const r=await request({username:'salbovina',password:'incorrect'});expect(r.status).toBe(401)
 expect(await r.text()).not.toContain('private@example.invalid')
})
it('rejects unknown aliases and mismatched returned user IDs',async()=>{
 mocks.maybe.mockResolvedValueOnce({data:null,error:null})
 expect((await request({username:'unknown',password:'incorrect'})).status).toBe(401);expect(mocks.signin).not.toHaveBeenCalled()
 mocks.signin.mockResolvedValueOnce({data:{user:{id:'other-id'},session:{access_token:'fake-access',refresh_token:'fake-refresh'}},error:null})
 expect((await request({username:'salbovina',password:'existing-password'})).status).toBe(401)
})
it('fails closed on rate limits and backend failures',async()=>{
 mocks.rpc.mockResolvedValueOnce({data:false,error:null})
 expect((await request({username:'salbovina',password:'incorrect'})).status).toBe(429);expect(mocks.lookup).not.toHaveBeenCalled()
 mocks.rpc.mockResolvedValueOnce({data:null,error:{message:'unavailable'}})
 expect((await request({username:'salbovina',password:'incorrect'})).status).toBe(503)
})
it('rejects ambiguous identifiers and untrusted origins',async()=>{
 expect((await request({username:'salbovina',phone:'+573001234567',password:'p'})).status).toBe(400)
 expect((await request({username:"admin'--",password:'p'})).status).toBe(400)
 expect((await handle(new Request('https://example.invalid',{method:'POST',headers:{Origin:'https://untrusted.invalid'}}))).status).toBe(403)
 expect(mocks.rpc).not.toHaveBeenCalled()
})
