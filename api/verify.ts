import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { supabase } from "./_shared/supabaseClient.ts";
import { corsHeaders } from "./_shared/cors.ts";
import { rateLimit } from "./_shared/rateLimit.ts";

const PRIZES = JSON.parse(Deno.env.get("PRIZE_WEIGHTS") || '{"instant":0.19,"golden":0.01,"collectible":0.80}');

serve(async (req)=>{
  const ip=req.headers.get("x-forwarded-for")||"local";
  if(!rateLimit(ip)) return new Response(JSON.stringify({ok:false,error:"rate_limited"}),{status:429,headers:corsHeaders()});
  const url=new URL(req.url);
  const code=url.searchParams.get("c")?.trim().toUpperCase();
  if(!code) return new Response(JSON.stringify({ok:false,error:"missing_code"}),{status:400,headers:corsHeaders()});

  const { data:row }=await supabase.from("codes").select("*").eq("code",code).single();
  if(!row) return new Response(JSON.stringify({ok:false,error:"code_not_found"}),{status:404,headers:corsHeaders()});
  if(row.status==="claimed") return new Response(JSON.stringify({ok:false,error:"already_claimed"}),{status:409,headers:corsHeaders()});

  const r=Math.random();
  let prize="collectible";
  if(r<PRIZES.golden) prize="golden";
  else if(r<PRIZES.golden+PRIZES.instant) prize="instant";
  const pieces=["king","queen","rook","bishop","knight","pawn"];
  const piece=row.card_type||pieces[Math.floor(Math.random()*pieces.length)];

  return new Response(JSON.stringify({ok:true,code,status:row.status,prize,piece}),{headers:{...corsHeaders(),"content-type":"application/json"}});
});
