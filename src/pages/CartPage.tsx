import React, { useState } from "react";
import { Link } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkoutSchema } from "../schemas/shopSchemas";
import type { CheckoutFormValues } from "../schemas/shopSchemas";
import { useShopStore } from "../store/useShopStore";
import { StatusMessage } from "../components/StatusMessage";
import "./CartPage.scss";

export const CartPage: React.FC = () => {
  const cart = useShopStore((state) => state.cart);
  const updateQuantity = useShopStore((state) => state.updateQuantity);
  const removeFromCart = useShopStore((state) => state.removeFromCart);
  const clearCart = useShopStore((state) => state.clearCart);
  const favoriteIds = useShopStore((state) => state.favoriteIds);

  const [orderCompleted, setOrderCompleted] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      phone: "",
      address: "",
    },
  });

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const onSubmit = (values: CheckoutFormValues) => {
    clearCart();
    reset();
    setOrderCompleted(
      `Замовлення для ${values.customerName} успішно оформлено.`
    );
  };

  return (
    <section className="cart-page">
      <h2 className="cart-page__heading">
        Кошик (в обраному товарів: {favoriteIds.length})
      </h2>

      {orderCompleted && (
        <p className="cart-page__success" role="status">
          {orderCompleted}
        </p>
      )}

      {cart.length === 0 ? (
        <StatusMessage
          variant="empty"
          message="Ваш кошик порожній. Додайте товари з каталогу."
        />
      ) : (
        <>
          <ul className="cart-page__list">
            {cart.map(({ product, quantity }) => (
              <li key={product.id} className="cart-page__item">
                <div>
                  <Link
                    to={`/products/${product.id}`}
                    className="cart-page__item-title"
                  >
                    {product.title}
                  </Link>
                  <div className="cart-page__item-sub">
                    ${product.price} × {quantity} = $
                    {(product.price * quantity).toFixed(2)}
                  </div>
                </div>

                <div className="cart-page__controls">
                  <button
                    type="button"
                    className="cart-page__qty-btn"
                    onClick={() => updateQuantity(product.id, quantity - 1)}
                  >
                    −
                  </button>
                  <span className="cart-page__qty">{quantity}</span>
                  <button
                    type="button"
                    className="cart-page__qty-btn"
                    onClick={() => updateQuantity(product.id, quantity + 1)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="cart-page__remove-btn"
                    onClick={() => removeFromCart(product.id)}
                  >
                    Видалити
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="cart-page__total">
            Разом до сплати: ${totalAmount.toFixed(2)}
          </div>

          <form
            className="cart-page__form"
            onSubmit={(e) => void handleSubmit(onSubmit)(e)}
          >
            <h3 className="cart-page__form-title">Оформлення замовлення</h3>

            <div className="cart-page__group">
              <label className="cart-page__label" htmlFor="checkout-name">
                Ім'я отримувача *
              </label>
              <input
                id="checkout-name"
                type="text"
                className="cart-page__input"
                placeholder="Ангеліна Кузьміч"
                {...register("customerName")}
              />
              {errors.customerName && (
                <span className="cart-page__error">
                  {errors.customerName.message}
                </span>
              )}
            </div>

            <div className="cart-page__group">
              <label className="cart-page__label" htmlFor="checkout-phone">
                Телефон *
              </label>
              <input
                id="checkout-phone"
                type="text"
                className="cart-page__input"
                placeholder="+380991234567"
                {...register("phone")}
              />
              {errors.phone && (
                <span className="cart-page__error">{errors.phone.message}</span>
              )}
            </div>

            <div className="cart-page__group">
              <label className="cart-page__label" htmlFor="checkout-address">
                Адреса доставки *
              </label>
              <input
                id="checkout-address"
                type="text"
                className="cart-page__input"
                placeholder="м. Чернівці, відділення №1"
                {...register("address")}
              />
              {errors.address && (
                <span className="cart-page__error">
                  {errors.address.message}
                </span>
              )}
            </div>

            <button type="submit" className="cart-page__submit-btn">
              Підтвердити замовлення
            </button>
          </form>
        </>
      )}
    </section>
  );
};
