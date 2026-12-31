// Deploy to Pages (_worker.js, NAS binding) and to its private Worker (GAME binding).
const site = "https://aoao-nas.pages.dev";
const files = /^\/(?:index\.html|style\.css|src\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.js|assets\/audio\/(?:manifest\.json|[a-z0-9_-]+\.mp3))$/;
const methods = new Map([
  ["/api/session", ["GET"]], ["/api/login", ["POST"]], ["/api/logout", ["POST"]],
  ["/api/save", ["GET","PUT"]], ["/api/revision", ["GET"]], ["/api/friends", ["POST"]]
]);
const stop = status => new Response(null,{status,headers:{"Cache-Control":"no-store"}});
export default {
  async fetch(request,env) {
    const url=new URL(request.url), path=url.pathname, method=request.method;
    if(url.origin!==site) return stop(404);
    const api=methods.get(path);
    if(!api && path!=="/" && !files.test(path)) return stop(404);
    if(!(api || ["GET","HEAD"]).includes(method)) return stop(405);
    const write=method==="POST" || method==="PUT";
    const headers=new Headers();
    const front=!!env.NAS;
    if(api) {
      if(request.headers.has("Origin") && request.headers.get("Origin")!==site) return stop(403);
      if(write) {
        if(request.headers.get("Origin")!==site || request.headers.get("X-Aoao-Request")!=="game" ||
            !/^application\/json(?:;|$)/i.test(request.headers.get("Content-Type")||"")) return stop(403);
        if(Number(request.headers.get("Content-Length"))>(method==="PUT"?20971520:path==="/api/friends"?8192:4096)) return stop(413);
        headers.set("Content-Type","application/json");
        headers.set("Origin",site);
        headers.set("X-Aoao-Request","game");
      }
      const cookie=(request.headers.get("Cookie")||"").split(";").map(c=>c.trim()).find(c=>/^__Host-aoao=[\w-]{43}$/.test(c));
      if(cookie) headers.set("Cookie",cookie);
      const client=request.headers.get(front?"CF-Connecting-IP":"X-Aoao-Client");
      if(client && /^[0-9a-f:.]{1,45}$/i.test(client)) headers.set("X-Aoao-Client",client);
      headers.set("X-Aoao-Edge","1");
    } else if(path.endsWith(".mp3") && request.headers.has("Range")) {
      headers.set("Range",request.headers.get("Range"));
    } else if(!path.endsWith(".mp3")) {
      const tag=request.headers.get("If-None-Match");
      if(/^W\/"[a-f0-9]{32}"$/.test(tag||"")) headers.set("If-None-Match",tag);
    }
    const target=front?env.NAS:env.GAME;
    if(!target) return stop(503);
    try {
      const origin=await target.fetch((front?site:"http://aoao-game.internal")+path,{
        method,headers,redirect:"manual",...(write?{body:request.body}:{})
      });
      if(front) return origin;
      if(!(api?[200,400,401,403,404,409,413,429,500]:[200,206,304,404,416]).includes(origin.status)) return stop(502);
      const out=new Headers({
        "X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer","X-Game-Origin":"nas",
        "X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY",
        "Cache-Control":api?"private, no-store":!origin.ok&&origin.status!==304?"no-store":path.endsWith(".mp3")?"public, max-age=86400":
          /^\/src\/packs\/[a-f0-9]{16}\/[a-z0-9_-]+\.js$/.test(path)?"public, max-age=31536000, immutable":"no-cache"
      });
      for(const name of ["content-type","content-encoding","content-range","accept-ranges","content-security-policy"]) {
        if(origin.headers.has(name)) out.set(name,origin.headers.get(name));
      }
      if(path==="/api/login"||path==="/api/logout") {
        const value=origin.headers.get("Set-Cookie");
        if(value && /^__Host-aoao=[\w-]*; Path=\/; HttpOnly; SameSite=Strict; Max-Age=\d+; Secure$/i.test(value)) out.set("Set-Cookie",value);
      }
      if(!api&&origin.headers.has("ETag"))out.set("ETag",origin.headers.get("ETag"));
      return new Response(method==="HEAD"||origin.status===304?null:origin.body,{status:origin.status,headers:out});
    } catch {
      return stop(502);
    }
  }
};
