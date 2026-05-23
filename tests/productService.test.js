'use strict';

const productService = require('../src/services/productService');

beforeEach(() => {
  // Reset the in-memory store between tests by re-requiring the module.
  jest.resetModules();
});

describe('productService.create', () => {
  test('throws 400 when name is missing', async () => {
    await expect(productService.create({ price: 10 })).rejects.toMatchObject({
      message: 'Product name is required',
      statusCode: 400,
    });
  });

  test('throws 400 when price is missing', async () => {
    await expect(productService.create({ name: 'Widget' })).rejects.toMatchObject({
      message: 'Product price is required',
      statusCode: 400,
    });
  });

  test('creates a product with valid data', async () => {
    const p = await productService.create({ name: 'Widget', price: 9.99 });
    expect(p).toMatchObject({ name: 'Widget', price: 9.99, stock: 0 });
    expect(typeof p.id).toBe('number');
  });
});

describe('productService.getById', () => {
  test('returns null for unknown id', async () => {
    const result = await productService.getById('9999');
    expect(result).toBeNull();
  });
});
