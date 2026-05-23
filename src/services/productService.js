'use strict';

// In-memory store — replace with a real DB layer.
const products = [];
let nextId = 1;

async function listAll() {
  return products;
}

async function getById(id) {
  return products.find(p => String(p.id) === String(id)) ?? null;
}

async function create(data) {
  if (!data.name) throw Object.assign(new Error('Product name is required'), { statusCode: 400 });
  if (data.price == null) throw Object.assign(new Error('Product price is required'), { statusCode: 400 });

  const product = { id: nextId++, name: data.name, price: data.price, stock: data.stock ?? 0 };
  products.push(product);
  return product;
}

module.exports = { listAll, getById, create };
