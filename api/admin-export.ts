import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { supabase } from "./_shared/supabaseClient.ts";
import { corsHeaders } from "./_shared/cors.ts";

serve(async (req)=>{
  const auth=req.headers.get("authorization")||"";
  const token=auth.replace("Bearer ","").trim();
  if(token!==Deno.env.get("ADMIN_TOKEN")) return new Response("Unauthorized",{status:401,headers:corsHeaders()});

  const { data, error } = await supabase.rpc("export_claims");
  if(error||!data) return new Response("Server Error",{status:500,headers:corsHeaders()});

  const csv = ["user_id,contact,code,piece,prize,created_at"]
    .concat(data.map((r:any)=>`${r.user_id},${r.contact},${r.code},${r.piece},${r.prize},${r.created_at}`))
    .join("\n");
  return new Response(csv,{headers:{...corsHeaders(),"content-type":"text/csv"}});
});
