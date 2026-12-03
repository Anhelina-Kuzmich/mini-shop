import React, { useState } from "react";
import { Link, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { productRepository } from "../repositories/productRepository";
import { useShopStore } from "../store/useShopStore";
import { StatusMessage } from "../components/StatusMessage";
import "./ProductDetailsPage.scss";

export const ProductDetailsPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const numericId = Number(productId);
  const isValidId = Number.isInteger(numericId) && numericId > 0;

  const [added, setAdded] = useState(false);

  const addToCart = useShopStore((state) => state.addToCart);
  const toggleFavorite = useShopStore((state) => state.toggleFavorite);
  const isFavorite = useShopStore((state) =>
    state.favoriteIds.includes(numericId)
  );

  const productQuery = useQuery({
    queryKey: ["product", numericId],
    queryFn: ({ signal }) => productRepository.getById(numericId, signal),
    enabled: isValidId,
  });

  if (!isValidId) {
    return (
      <section className="product-details">
        <div className="product-details__nav">
          <Link to="/products" className="product-details__back">
            ← Назад до каталогу
          </Link>
        </div>
        <StatusMessage
          variant="error"
          message="Некоректний ідентифікатор товару."
        />
      </section>
    );
  }

  return (
    <section className="product-details">
      <div className="product-details__nav">
        <Link to="/products" className="product-details__back">
          ← Назад до каталогу
        </Link>
      </div>

      {productQuery.isLoading && (
        <StatusMessage variant="loading" message="Завантаження товару..." />
      )}

      {productQuery.isError && (
        <StatusMessage
          variant="error"
          message={`Помилка: ${productQuery.error.message}`}
          onRetry={() => void productQuery.refetch()}
        />
      )}

      {productQuery.data && (
        <article className="product-details__card">
          <div className="product-details__header">
            <h2 className="product-details__title">
              {productQuery.data.title}
            </h2>
            <span className="product-details__price">
              ${productQuery.data.price}
            </span>
          </div>

          <div className="product-details__grid">
            <div className="product-details__row">
              <span className="product-details__label">Категорія:</span>
              <span>{productQuery.data.category}</span>
            </div>

            <div className="product-details__row">
              <span className="product-details__label">Бренд:</span>
              <span>{productQuery.data.brand}</span>
            </div>

            <div className="product-details__row">
              <span className="product-details__label">Рейтинг:</span>
              <span>★ {productQuery.data.rating}</span>
            </div>

            <div className="product-details__row">
              <span className="product-details__label">Наявність:</span>
              <span>{productQuery.data.stock} шт.</span>
            </div>

            <div className="product-details__row">
              <span className="product-details__label">Опис:</span>
              <span>{productQuery.data.description}</span>
            </div>
          </div>

          <div className="product-details__actions">
            <button
              type="button"
              className="product-details__btn product-details__btn--primary"
              onClick={() => {
                addToCart(productQuery.data);
                setAdded(true);
              }}
            >
              Додати в кошик
            </button>

            <button
              type="button"
              className="product-details__btn"
              onClick={() => toggleFavorite(productQuery.data.id)}
            >
              {isFavorite ? "★ В обраному" : "☆ В обране"}
            </button>
          </div>

          {added && (
            <p className="product-details__notice" role="status">
              Товар додано до кошика.
            </p>
          )}
        </article>
      )}
    </section>
  );
};
