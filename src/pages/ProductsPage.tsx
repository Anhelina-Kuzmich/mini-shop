import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { productRepository } from "../repositories/productRepository";
import type { SortField, SortOrder } from "../types/product";
import { useDebounce } from "../hooks/useDebounce";
import { ProductCard } from "../components/ProductCard";
import { StatusMessage } from "../components/StatusMessage";
import { Pagination } from "../components/Pagination";
import "./ProductsPage.scss";

const ITEMS_PER_PAGE = 9;

export const ProductsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  const qParam = searchParams.get("q") ?? "";
  const categoryParam = searchParams.get("category") ?? "all";
  const sortParam = searchParams.get("sort") ?? "none";
  const pageParam = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  const debouncedSearch = useDebounce(qParam, 350);

  const [sortBy, order] = (
    sortParam === "none" ? ["none", "asc"] : sortParam.split("-")
  ) as [SortField, SortOrder];

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "all" || value === "none" || value === "1") {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    if (!addedNotice) return;
    const timer = window.setTimeout(() => setAddedNotice(null), 2500);
    return () => window.clearTimeout(timer);
  }, [addedNotice]);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: ({ signal }) => productRepository.getCategories(signal),
    staleTime: 5 * 60_000,
  });

  const skip = (pageParam - 1) * ITEMS_PER_PAGE;

  const productsQuery = useQuery({
    queryKey: [
      "products",
      {
        page: pageParam,
        search: debouncedSearch,
        category: categoryParam,
        sortBy,
        order,
      },
    ],
    queryFn: ({ signal }) =>
      productRepository.getAll({
        limit: ITEMS_PER_PAGE,
        skip,
        search: debouncedSearch,
        category: categoryParam,
        sortBy,
        order,
        signal,
      }),
    placeholderData: keepPreviousData,
  });

  const totalItems = productsQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const items = productsQuery.data?.items ?? [];

  return (
    <section className="products-page">
      <div className="products-page__header">
        <h2 className="products-page__heading">Каталог товарів</h2>
        {addedNotice && (
          <p className="products-page__notice" role="status">
            Додано в кошик: {addedNotice}
          </p>
        )}
      </div>

      <div className="products-page__controls">
        <input
          type="text"
          className="products-page__input"
          placeholder="Пошук товарів..."
          value={qParam}
          onChange={(e) =>
            updateParams({ q: e.target.value, category: null, page: null })
          }
          aria-label="Пошук товарів"
        />

        <select
          className="products-page__select"
          value={categoryParam}
          onChange={(e) =>
            updateParams({ category: e.target.value, q: null, page: null })
          }
          aria-label="Категорія"
        >
          <option value="all">Усі категорії</option>
          {categoriesQuery.data?.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          className="products-page__select"
          value={sortParam}
          onChange={(e) => updateParams({ sort: e.target.value, page: null })}
          aria-label="Сортування"
        >
          <option value="none">Без сортування</option>
          <option value="price-asc">Ціна: за зростанням</option>
          <option value="price-desc">Ціна: за спаданням</option>
          <option value="rating-desc">Рейтинг: спочатку високий</option>
          <option value="title-asc">Назва: А–Я</option>
        </select>
      </div>

      {productsQuery.isLoading && (
        <StatusMessage variant="loading" message="Завантаження товарів..." />
      )}

      {productsQuery.isError && (
        <StatusMessage
          variant="error"
          message={`Помилка: ${productsQuery.error.message}`}
          onRetry={() => void productsQuery.refetch()}
        />
      )}

      {!productsQuery.isLoading &&
        !productsQuery.isError &&
        items.length === 0 && (
          <StatusMessage variant="empty" message="Товарів не знайдено." />
        )}

      {!productsQuery.isLoading &&
        !productsQuery.isError &&
        items.length > 0 && (
          <>
            <div className="products-page__grid">
              {items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAdded={(title) => setAddedNotice(title)}
                />
              ))}
            </div>

            <Pagination
              page={pageParam}
              totalPages={totalPages}
              totalItems={totalItems}
              isLoading={productsQuery.isFetching}
              onPageChange={(nextPage) =>
                updateParams({ page: String(nextPage) })
              }
            />
          </>
        )}
    </section>
  );
};
