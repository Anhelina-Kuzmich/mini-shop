import React from "react";
import { Link } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { Product } from "../types/product";
import { productRepository } from "../repositories/productRepository";
import { useShopStore } from "../store/useShopStore";
import "./ProductCard.scss";

interface ProductCardProps {
  product: Product;
  onAdded?: (title: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAdded,
}) => {
  const queryClient = useQueryClient();
  const addToCart = useShopStore((state) => state.addToCart);
  const toggleFavorite = useShopStore((state) => state.toggleFavorite);
  const isFavorite = useShopStore((state) =>
    state.favoriteIds.includes(product.id)
  );

  const handlePrefetch = () => {
    void queryClient.prefetchQuery({
      queryKey: ["product", product.id],
      queryFn: ({ signal }) => productRepository.getById(product.id, signal),
      staleTime: 60_000,
    });
  };

  const handleAdd = () => {
    addToCart(product);
    onAdded?.(product.title);
  };

  return (
    <article className="product-card" onMouseEnter={handlePrefetch}>
      <div>
        <div className="product-card__header">
          <Link to={`/products/${product.id}`} className="product-card__title">
            {product.title}
          </Link>

          <button
            type="button"
            className={`product-card__fav-btn ${
              isFavorite ? "product-card__fav-btn--active" : ""
            }`}
            onClick={() => toggleFavorite(product.id)}
            aria-label="Додати в обране"
          >
            {isFavorite ? "★" : "☆"}
          </button>
        </div>

        <div className="product-card__meta">
          <span className="product-card__tag">{product.category}</span>
          <span className="product-card__tag">★ {product.rating}</span>
        </div>
      </div>

      <div className="product-card__footer">
        <span className="product-card__price">${product.price}</span>

        <div className="product-card__actions">
          <Link to={`/products/${product.id}`} className="product-card__btn">
            Деталі
          </Link>
          <button
            type="button"
            className="product-card__btn product-card__btn--primary"
            onClick={handleAdd}
          >
            В кошик
          </button>
        </div>
      </div>
    </article>
  );
};
