import { test as base, expect, type APIResponse } from '@playwright/test';
import Ajv from 'ajv';
import { ProductsClient } from '../clients/products.client';
import schema from '../mock/product-schema.json';
const ajv = new Ajv();
const validate = ajv.compile(schema);
const test = base.extend<{ products: ProductsClient; created: number }>({
  products: async ({ request }, use) => { await use(new ProductsClient(request)); },
  created: async ({ products }, use) => {
    const r = await products.add({ title: 'QA Demo Product', price: 19.99, category: 'accessories' });
    expect(r.status()).toBe(201);
    const created = await r.json();
    expect(created).toMatchObject({ title: 'QA Demo Product', price: 19.99 });
    expect(Number.isInteger(created.id)).toBe(true);
    expect(created.id).toBeGreaterThan(0);
    try { await use(created.id); } finally {
      const cleanup = await products.remove(created.id);
      expect([200, 404]).toContain(cleanup.status());
    }
  },
});
async function body(r: APIResponse, status: number) {
  expect(r.status()).toBe(status);
  return r.json();
}
test('List honors pagination', async ({ products }) => {
  const list = await body(await products.list(), 200);
  expect(list).toMatchObject({ skip: 1, limit: 10 });
  expect(list.products).toHaveLength(10);
  expect(list.products[0].id).toBe(2);
});
test('Product matches the JSON schema', async ({ products }) => {
  const r = await products.get(1);
  const product = await body(r, 200);
  expect(r.headers()['content-type']).toContain('application/json');
  expect(product.id).toBe(1);
  expect(validate(product), ajv.errorsText(validate.errors)).toBe(true);
});
test('Search returns matching titles', async ({ products }) => {
  const result = await body(await products.search('phone'), 200);
  expect(result.products.length).toBeGreaterThan(0);
  expect(result.products.length).toBeLessThanOrEqual(5);
  for (const p of result.products) expect(p.title).toMatch(/phone/i);
});
test('POST persists a product', async ({ products, created }) => {
  expect(await body(await products.get(created), 200)).toMatchObject({ id: created, title: 'QA Demo Product', price: 19.99 });
});
test('PUT and PATCH persist while PATCH keeps untouched fields', async ({ products, created }) => {
  await body(await products.replace(created, { title: 'Updated demo', price: 29.99, category: 'desk' }), 200);
  await body(await products.patch(created, { price: 49.99 }), 200);
  expect(await body(await products.get(created), 200)).toMatchObject({ id: created, title: 'Updated demo', price: 49.99, category: 'desk' });
});
test('DELETE removes the product', async ({ products, created }) => {
  expect(await body(await products.remove(created), 200)).toMatchObject({ isDeleted: true, id: created });
  expect(await body(await products.get(created), 404)).toEqual({ message: 'Product not found' });
});
test('Unknown product returns the 404 contract', async ({ products }) => {
  expect(await body(await products.get(999999), 404)).toEqual({ message: 'Product not found' });
});
test('Negative price returns the 400 contract', async ({ products }) => {
  const r = await products.add({ title: 'Invalid demo', price: -1, category: 'desk' });
  expect(await body(r, 400)).toEqual({ message: 'Invalid product fields' });
});
