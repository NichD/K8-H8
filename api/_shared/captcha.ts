export async function verifyCaptcha(token:string){
  const enabled = Deno.env.get("ENABLE_CAPTCHA")==="true";
  if(!enabled) return true;
  const secret = Deno.env.get("CAPTCHA_SECRET");
  const provider = Deno.env.get("CAPTCHA_PROVIDER") || "hcaptcha";
  const endpoint = provider==="recaptcha"
    ? "https://www.google.com/recaptcha/api/siteverify"
    : "https://hcaptcha.com/siteverify";
  const res = await fetch(endpoint,{
    method:"POST",
    headers:{"content-type":"application/x-www-form-urlencoded"},
    body:`secret=${secret}&response=${token}`
  });
  const data = await res.json();
  return data.success===true;
}
