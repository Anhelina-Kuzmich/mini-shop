export type SortField = "none" | "price" | "rating" | "title";
export type SortOrder = "asc" | "desc";

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
}

export interface ProductCategory {
  slug: string;
  name: string;
}

export interface ProductDraft {
  title: string;
  description: string;
  price: number;
  category: string;
  brand: string;
}

export interface ApiProduct {
  id: number;
  title: string;
  description?: string;
  price: number;
  rating?: number;
  stock?: number;
  brand?: string;
  category: string;
  thumbnail?: string;
}

export interface ProductsApiResponse {
  products: ApiProduct[];
  total: number;
  skip: number;
  limit: number;
}

export interface PaginatedProducts {
  items: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
