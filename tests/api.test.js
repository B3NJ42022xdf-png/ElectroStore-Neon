import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { IncomingMessage, ServerResponse } from "node:http";
import { Duplex } from "node:stream";

// Ejecuta Express sin puertos ni conexiones externas.
function dispatch(url,{method,headers,body}){
 return new Promise((resolve,reject)=>{
  const socket=new Duplex({read(){},write(chunk,encoding,cb){cb()}});
  const req=new IncomingMessage(socket);
  req.method=method;
  const u=new URL(url);
  req.url=u.pathname+u.search;
  req.headers=Object.fromEntries(Object.entries(headers).map(([k,v])=>[k.toLowerCase(),v]));
  if(body)req.headers["content-length"]=String(Buffer.byteLength(body));
  const res=new ServerResponse(req);
  res.end=function(data){
   resolve({status:this.statusCode,json:()=>JSON.parse(String(data))});
   return this;
  };
  req.on("error",reject);
  if(body)req.push(Buffer.from(body));
  req.push(null);
  app(req,res);
 });
}
import { hashPassword } from "../server/src/utils/password.js";

const hooks = registerHooks({
  load(url,context,next) {
    if(url.endsWith("/config/prisma.js")) return {shortCircuit:true,format:"module",source:"export const prisma = {}"};
    return next(url,context);
  }
});
const {prisma}=await import("../server/src/config/prisma.js");
const {app}=await import("../server/src/app.js");
const {swaggerSpec}=await import("../server/src/config/swagger.js");
hooks.deregister();
const read=f=>readFileSync(f,"utf8");
test("Swagger cubre las operaciones registradas en Express",()=>{
 const source=read("server/src/app.js");
 const missing=[];
 for(const file of readdirSync("server/src/routes").filter(x=>x.endsWith(".routes.js"))){
  const variable=source.split(' from "./routes/'+file+'"')[0].split("import ").at(-1);
  const prefix=source.split('", '+variable+');')[0].split('app.use("').at(-1);
  for(const [,method,suffix] of read("server/src/routes/"+file).matchAll(/router\.(get|put|post|patch|delete)\("([^"]+)"/g)){
    const path=(prefix+suffix).replace(/\/$/,"").replace(/:(\w+)/g,"{$1}");
    if(!swaggerSpec.paths[path]?.[method]) missing.push(method+" "+path);
  }
 }
 assert.deepEqual(missing,[]);
 assert.ok(swaggerSpec.paths["/api/health"].get);
});
test("Flujo HTTP del proyecto con Prisma simulado",async t=>{
 const pass=randomUUID(),passwordHash=await hashPassword(pass);
 const users=["CUSTOMER","ADMIN"].map((name,i)=>({id:i+1,email:name.toLowerCase()+"@example.com",role:{name},passwordHash,isActive:true}));
 const product={id:12,name:"Audio",slug:"audio"};
 let row;
 const matches=where=>row && (!where.productId||where.productId===row.productId)&&(!where.comment||row.comment.includes(where.comment.contains));
 Object.assign(prisma,{
  user:{findUnique:({where})=>users.find(u=>u.id===where.id||u.email===where.email),update:()=>({})},
  product:{findMany:()=>[product],count:()=>1,findUnique:({where})=>where.id===product.id?product:null},
  review:{
   create:({data})=>row={...data,id:42},
   findUnique:({where,include})=>row?.id===where.id?{...row,product:include?.product?product:null}:null,
   update:({data})=>Object.assign(row,data),
   delete:()=>{row=null},
   findMany:({where,skip,take,include})=>matches(where)?[{...row,product:include.product?product:null}].slice(skip,skip+take):[],
   count:({where})=>matches(where)?1:0,
  },
  $transaction:queries=>Promise.all(queries),
 });
 const vars={baseUrl:"http://localhost",customerEmail:users[0].email,adminEmail:users[1].email,customerPassword:pass,adminPassword:pass};
 const expand=s=>s.replace(/{{([^}]+)}}/g,(_,k)=>vars[k]??randomUUID());
 const collection=JSON.parse(read("postman/Proyecto-Final.postman_collection.json"));
 for(const {name,request:r} of collection.item.flatMap(f=>f.item)){
  await t.test(name,async()=>{
   const headers={"Content-Type":"application/json"};
   if(r.auth.bearer)headers.Authorization="Bearer "+expand(r.auth.bearer[0].value);
   const url=expand(r.url);
   assert.equal(new URL(url).origin,vars.baseUrl);
   const res=await dispatch(url,{method:r.method,headers,body:r.body?expand(r.body.raw):undefined,redirect:"error"});
   assert.equal(res.status,Number(name.split(" · ").at(-1)));
   if(res.status===204)return;
   const body=await res.json();
   if(body.token)vars[body.user.role==="ADMIN"?"tokenAdmin":"tokenUsuario"]=body.token;
   if(url.includes("/products?"))vars.runProductId=body.data[0].id;
   if(res.status===201)vars.runReviewId=body.review.id;
   if(url.includes("q=Prueba")){assert.equal(body.data[0].product.id,12);assert.equal(body.meta.limit,5)}
   if(url.includes("999999"))assert.deepEqual(body.data,[]);
   if(res.status===200&&r.method==="PATCH")assert.equal(body.review.comment,"Actualizada");
  });
 }
});
