import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
const hooks = registerHooks({
  load(url,context,next) {
    if(url.endsWith("/config/prisma.js")) return {shortCircuit:true,format:"module",source:"export const prisma = {}"};
    return next(url,context);
  }
});
const {prisma}=await import("../server/src/config/prisma.js");
const {adminUpdateOrderStatus,createOrder}=await import("../server/src/controllers/order.controller.js");
hooks.deregister();
function run(fn,tx) {
  prisma.$transaction=cb=>cb(tx);
  return new Promise((resolve,reject)=>fn({user:{id:1},params:{id:2},body:{status:"CANCELADO"}},{json:resolve},reject));
}
test("Una segunda cancelación no repone dos veces",async()=>{
  let stock=0, events=[];
  const order={status:"PENDIENTE",items:[{productId:5,quantity:2}]};
  const tx={order:{findUnique:()=>order,updateMany:({data})=>{order.status=data.status;return {count:1}}},
    product:{update:({data})=>stock+=data.stock.increment},inventoryMovement:{create:({data})=>events.push(data)}};
  await run(adminUpdateOrderStatus,tx);
  await run(adminUpdateOrderStatus,tx);
  assert.equal(stock,2);
  assert.deepEqual(events.map(e=>e.type),["DEVOLUCION"]);
});
for(const status of ["ENVIADO","ENTREGADO"]) test("Impide cancelar "+status,async()=>{
  await assert.rejects(run(adminUpdateOrderStatus,{order:{findUnique:()=>({status})}}),{statusCode:409});
});
test("Rechaza stock agotado entre lectura y reserva",async()=>{
  const tx={cart:{findUnique:()=>({items:[{productId:1,quantity:2,product:{stock:2,isActive:true,price:20}}]})},
    order:{create:()=>({})},product:{updateMany:({where})=>{assert.equal(where.stock.gte,2);return {count:0}}}};
  await assert.rejects(run(createOrder,tx),{statusCode:409});
});
test("No procesa carritos vacíos",async()=>{
  await assert.rejects(run(createOrder,{cart:{findUnique:()=>null}}),{statusCode:400});
});
