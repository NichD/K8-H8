import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { supabase } from "./_shared/supabaseClient.ts";
import { corsHeaders } from "./_shared/cors.ts";
import { verifyCaptcha } from "./_shared/captcha.ts";

serve(async (req)=>{
  if(req.method==="OPTIONS") return new Response("ok",{headers:corsHeaders()});
  try{
    const { code,contact,consent,piece,prize,captchaToken } = await req.json();
    if(!code||!contact||!piece||!prize) return new Response(JSON.stringify({ok:false,error:"bad_request"}),{status:400,headers:corsHeaders()});
    if(!(await verifyCaptcha(captchaToken||""))) return new Response(JSON.stringify({ok:false,error:"captcha_failed"}),{status:403,headers:corsHeaders()});

    const { data:user } = await supabase.from("users").insert({contact,consent:!!consent}).select().single();
    const { data:updated,error:upErr } = await supabase.from("codes").update({status:"claimed",claimed_by:user.id,claimed_at:new Date().toISOString()}).eq("code",code).eq("status","new").select().single();
    if(upErr||!updated) return new Response(JSON.stringify({ok:false,error:"code_already_claimed"}),{status:409,headers:corsHeaders()});

    await supabase.from("claims").insert({user_id:user.id,code,piece,prize});
    return new Response(JSON.stringify({ok:true}),{headers:corsHeaders()});
  }catch(e){
    return new Response(JSON.stringify({ok:false,error:"server_error",detail:String(e)}),{status:500,headers:corsHeaders()});
  }
});
