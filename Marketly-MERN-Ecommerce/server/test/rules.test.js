import test from 'node:test';
import assert from 'node:assert/strict';
import { validateCheckout, calculateTotals, assertTransition } from '../lib/orderRules.js';
import { productFields, productQuery } from '../lib/productRules.js';
const id = 'a'.repeat(24);
const checkout = () => ({items:[{product:id,qty:2}],shippingAddress:{fullName:' Demo ',address:'10 Demo Street',city:'Demo City',postalCode:'00000',country:'Demo'},paymentMethod:'COD'});
const product = () => ({name:'Keyboard',description:'Demo',category:'Electronics',price:19.99,countInStock:4});
const bad = {status:400};
test('valid checkout strips injected fields and trims address', () => {
 const payload = checkout(); payload.items[0].price=0; payload.shippingAddress.extra='x';
 assert.deepEqual(validateCheckout(payload), {...checkout(),shippingAddress:{...checkout().shippingAddress,fullName:'Demo'}});
});
test('invalid quantities are rejected', () => {
 for (const qty of [-1,0,1.5,'2',101,null]) { const p=checkout(); p.items[0].qty=qty; assert.throws(()=>validateCheckout(p),bad); }
});
test('duplicate products are rejected regardless of hex casing', () => {
 const p=checkout(); p.items.push({product:id.toUpperCase(),qty:1}); assert.throws(()=>validateCheckout(p),bad);
});
test('bad product IDs and empty carts are rejected', () => {
 for (const items of [[],[{product:'bad',qty:1}],null]) assert.throws(()=>validateCheckout({...checkout(),items}),bad);
});
test('invalid payment and shipping fields are rejected', () => {
 assert.throws(()=>validateCheckout({...checkout(),paymentMethod:'free'}),bad);
 assert.throws(()=>validateCheckout({...checkout(),shippingAddress:{}}),bad);
});
test('totals use server prices and integer cents', () => {
 assert.deepEqual(calculateTotals([{price:19.99,qty:2}]),{itemsPrice:39.98,shippingPrice:9.99,taxPrice:3.2,totalPrice:53.17});
});
test('shipping is free only above $100', () => {
 assert.equal(calculateTotals([{price:100,qty:1}]).shippingPrice,9.99);
 assert.equal(calculateTotals([{price:100.01,qty:1}]).shippingPrice,0);
});
test('valid status transitions include idempotent cancellation', () => {
 for (const [from,to] of [['Processing','Shipped'],['Shipped','Delivered'],['Processing','Cancelled'],['Cancelled','Cancelled']]) assert.doesNotThrow(()=>assertTransition(from,to));
});
test('terminal orders cannot reopen or skip transitions', () => {
 for (const [from,to] of [['Cancelled','Processing'],['Delivered','Cancelled'],['Processing','Delivered'],['Shipped','Processing']]) assert.throws(()=>assertTransition(from,to),{status:409});
});
test('product writes allow only editable fields', () => {
 assert.deepEqual(productFields({...product(),rating:5,reviews:[{}],$inc:{countInStock:100}}),product());
 assert.deepEqual(productFields({price:5,rating:5},true),{price:5});
});
test('invalid stock, prices and image protocols are rejected', () => {
 for (const patch of [{countInStock:1.5},{price:-1},{price:'5'},{image:'javascript:alert(1)'},{name:''}]) assert.throws(()=>productFields({...product(),...patch}),bad);
});
test('product query parses pagination and zero price', () => {
 assert.deepEqual(productQuery({page:'2',limit:'5',minPrice:'0',maxPrice:'100',sort:'price-asc'}),{page:2,limit:5,filter:{price:{$gte:0,$lte:100}},sort:{price:1,_id:1}});
});
test('invalid and object-valued filters are rejected', () => {
 for (const q of [{limit:'0'},{page:'-1'},{limit:'51'},{category:{$ne:''}},{minPrice:'100',maxPrice:'10'},{sort:'constructor'},{keyword:['a','b']}]) assert.throws(()=>productQuery(q),bad);
});
