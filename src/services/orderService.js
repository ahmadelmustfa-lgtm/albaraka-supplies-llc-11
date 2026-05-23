'use strict';

const productService = require('./productService');

const orders = [];
let nextId = 1;

async function listAll() {
  return orders;
}

async function getById(id) {
  return orders.find(o => String(o.id) === String(id)) ?? null;
}

async function create(data) {
  if (!data.productId) throw Object.assign(new Error('productId is required'), { statusCode: 400 });
  if (!data.quantity || data.quantity < 1)
    throw Object.assign(new Error('quantity must be at least 1'), { statusCode: 400 });

  const product = await productService.getById(data.productId);
  if (!product) throw Object.assign(new Error(`Product ${data.productId} not found`), { statusCode: 404 });

  const order = {
    id: nextId++,
    productId: product.id,
    productName: product.name,
    quantity: data.quantity,
    totalPrice: product.price * data.quantity,
    createdAt: new Date().toISOString(),
  };
  orders.push(order);
  return order;
}

module.exports = { listAll, getById, create };
