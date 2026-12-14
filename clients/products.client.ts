import type { APIRequestContext } from '@playwright/test';
type ProductInput = { title: string; price: number; category: string };
export class ProductsClient {
  constructor(private readonly request: APIRequestContext) {}
  list(limit = 10, skip = 1) { return this.request.get('/products', { params: { limit, skip } }); }
  search(q: string) { return this.request.get('/products/search', { params: { q, limit: 5 } }); }
  get(id: number) { return this.request.get(`/products/${id}`); }
  add(data: ProductInput) { return this.request.post('/products/add', { data }); }
  replace(id: number, data: ProductInput) { return this.request.put(`/products/${id}`, { data }); }
  patch(id: number, data: Partial<ProductInput>) { return this.request.patch(`/products/${id}`, { data }); }
  remove(id: number) { return this.request.delete(`/products/${id}`); }
}
