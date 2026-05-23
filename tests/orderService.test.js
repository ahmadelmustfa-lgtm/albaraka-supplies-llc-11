'use strict';

jest.mock('../src/services/productService');

const productService = require('../src/services/productService');
const orderService = require('../src/services/orderService');

describe('orderService.create', () => {
  test('throws 400 when productId is missing', async () => {
    await expect(orderService.create({ quantity: 2 })).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  test('throws 400 when quantity is less than 1', async () => {
    await expect(orderService.create({ productId: '1', quantity: 0 })).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  test('throws 404 when product does not exist', async () => {
    productService.getById.mockResolvedValueOnce(null);
    await expect(orderService.create({ productId: '99', quantity: 1 })).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  test('creates an order for a valid product', async () => {
    productService.getById.mockResolvedValueOnce({ id: 1, name: 'Widget', price: 10 });
    const order = await orderService.create({ productId: '1', quantity: 3 });
    expect(order).toMatchObject({ productId: 1, quantity: 3, totalPrice: 30 });
  });
});
