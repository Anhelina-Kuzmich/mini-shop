import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createProductSchema } from "../schemas/shopSchemas";
import type { CreateProductFormValues } from "../schemas/shopSchemas";
import { productRepository } from "../repositories/productRepository";
import "./AddProductPage.scss";

export const AddProductPage: React.FC = () => {
  const queryClient = useQueryClient();

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: ({ signal }) => productRepository.getCategories(signal),
    staleTime: 5 * 60_000,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      title: "",
      description: "",
      price: 0,
      category: "",
      brand: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: CreateProductFormValues) =>
      productRepository.create(values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      reset();
    },
  });

  const onSubmit = (values: CreateProductFormValues) => {
    createMutation.mutate(values);
  };

  return (
    <section className="add-product-page">
      <div className="add-product-page__card">
        <h2 className="add-product-page__heading">Додати новий товар</h2>

        <form onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
          <div className="add-product-page__group">
            <label className="add-product-page__label" htmlFor="prod-title">
              Назва товару *
            </label>
            <input
              id="prod-title"
              type="text"
              className="add-product-page__input"
              disabled={createMutation.isPending}
              {...register("title")}
            />
            {errors.title && (
              <span className="add-product-page__error">
                {errors.title.message}
              </span>
            )}
          </div>

          <div className="add-product-page__group">
            <label className="add-product-page__label" htmlFor="prod-desc">
              Опис *
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              className="add-product-page__textarea"
              disabled={createMutation.isPending}
              {...register("description")}
            />
            {errors.description && (
              <span className="add-product-page__error">
                {errors.description.message}
              </span>
            )}
          </div>

          <div className="add-product-page__group">
            <label className="add-product-page__label" htmlFor="prod-price">
              Ціна ($) *
            </label>
            <input
              id="prod-price"
              type="number"
              step="0.01"
              className="add-product-page__input"
              disabled={createMutation.isPending}
              {...register("price", { valueAsNumber: true })}
            />
            {errors.price && (
              <span className="add-product-page__error">
                {errors.price.message}
              </span>
            )}
          </div>

          <div className="add-product-page__group">
            <label className="add-product-page__label" htmlFor="prod-category">
              Категорія *
            </label>
            <select
              id="prod-category"
              className="add-product-page__select"
              disabled={createMutation.isPending}
              {...register("category")}
            >
              <option value="">Оберіть категорію</option>
              {categoriesQuery.data?.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <span className="add-product-page__error">
                {errors.category.message}
              </span>
            )}
          </div>

          <div className="add-product-page__group">
            <label className="add-product-page__label" htmlFor="prod-brand">
              Бренд *
            </label>
            <input
              id="prod-brand"
              type="text"
              className="add-product-page__input"
              disabled={createMutation.isPending}
              {...register("brand")}
            />
            {errors.brand && (
              <span className="add-product-page__error">
                {errors.brand.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="add-product-page__submit-btn"
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? "Збереження..." : "Створити товар"}
          </button>
        </form>

        {createMutation.isError && (
          <div
            className="add-product-page__status add-product-page__status--error"
            role="alert"
          >
            Помилка створення: {createMutation.error.message}
          </div>
        )}

        {createMutation.isSuccess && (
          <div className="add-product-page__status" role="status">
            Товар «{createMutation.data.title}» створено (ID:{" "}
            {createMutation.data.id}).
          </div>
        )}
      </div>
    </section>
  );
};
