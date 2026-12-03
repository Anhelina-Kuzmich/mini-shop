import { z } from "zod";

export const checkoutSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Введіть ім'я отримувача (мінімум 2 символи)"),
  phone: z.string().trim().min(10, "Введіть коректний номер телефону"),
  address: z.string().trim().min(5, "Вкажіть адресу доставки"),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const createProductSchema = z.object({
  title: z.string().trim().min(2, "Назва має містити щонайменше 2 символи"),
  description: z.string().trim().min(5, "Додайте короткий опис товару"),
  price: z.coerce
    .number({ invalid_type_error: "Вкажіть числову ціну" })
    .positive("Ціна має бути більшою за 0"),
  category: z.string().trim().min(1, "Оберіть категорію"),
  brand: z.string().trim().min(1, "Вкажіть бренд"),
});

export type CreateProductFormValues = z.infer<typeof createProductSchema>;
