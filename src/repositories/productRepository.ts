import { httpClient } from "../api/httpClient";
import type {
  ApiProduct,
  PaginatedProducts,
  Product,
  ProductCategory,
  ProductDraft,
  ProductsApiResponse,
  SortField,
  SortOrder,
} from "../types/product";

function toProduct(dto: ApiProduct): Product {
  return {
    id: dto.id,
    title: dto.title,
    description: dto.description ?? "Опис відсутній",
    price: dto.price,
    rating: dto.rating ?? 4.5,
    stock: dto.stock ?? 10,
    brand: dto.brand ?? "Generic",
    category: dto.category,
    thumbnail: dto.thumbnail ?? "",
  };
}

export interface GetProductsParams {
  limit: number;
  skip: number;
  search?: string;
  category?: string;
  sortBy?: SortField;
  order?: SortOrder;
  signal?: AbortSignal;
}

export const productRepository = {
  async getAll({
    limit,
    skip,
    search,
    category,
    sortBy,
    order,
    signal,
  }: GetProductsParams): Promise<PaginatedProducts> {
    const query = new URLSearchParams({
      limit: String(limit),
      skip: String(skip),
    });

    if (sortBy && sortBy !== "none") {
      query.set("sortBy", sortBy);
      query.set("order", order ?? "asc");
    }

    let path = "/products";
    if (search && search.trim()) {
      path = "/products/search";
      query.set("q", search.trim());
    } else if (category && category !== "all") {
      path = `/products/category/${encodeURIComponent(category)}`;
    }

    const response = await httpClient.get<ProductsApiResponse>(
      `${path}?${query.toString()}`,
      signal
    );

    return {
      items: response.products.map(toProduct),
      total: response.total,
      skip: response.skip,
      limit: response.limit,
    };
  },

  async getById(id: number, signal?: AbortSignal): Promise<Product> {
    const dto = await httpClient.get<ApiProduct>(`/products/${id}`, signal);
    return toProduct(dto);
  },

  async getCategories(signal?: AbortSignal): Promise<ProductCategory[]> {
    return httpClient.get<ProductCategory[]>("/products/categories", signal);
  },

  async create(draft: ProductDraft, signal?: AbortSignal): Promise<Product> {
    const dto = await httpClient.post<ApiProduct>(
      "/products/add",
      draft,
      signal
    );
    return toProduct({
      ...dto,
      id: Date.now(),
    });
  },
};
