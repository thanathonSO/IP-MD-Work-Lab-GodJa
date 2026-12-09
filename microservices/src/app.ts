import { Elysia, t } from "elysia";
import { getCatalogProducts } from "./catalog";
import { db } from "./db/client";
import { authDemoRoutes } from "./auth"
import {
  CodeAlreadyExistsError,
  createResource,
  deleteResource,
  getResourceById,
  listResources,
  updateResource,
} from "./resources";


const CatalogProductSchema = t.Object({
  id: t.String(),
  name: t.String(),
  priceSatang: t.Number({ minimum: 0 }),
  available: t.Boolean(),
});

const CatalogListSchema = t.Object({
  data: t.Array(CatalogProductSchema),
});

const CatalogValidationErrorSchema = t.Object({
  error: t.Object({
    code: t.Literal("VALIDATION_ERROR"),
    message: t.Literal("available must be true or false"),
    details: t.Array(t.Object({
      field: t.Literal("available"),
      reason: t.Literal("invalid_value"),
    })),
  }),
});

const ProductSchema = t.Object({
  id: t.String(),
  code: t.String(),
  name: t.String(),
  isAvailable: t.Boolean(),
  createdAt: t.String({ format: "date-time" }),
});

const ProductResponseSchema = t.Object({ data: ProductSchema });
const ProductErrorSchema = t.Object({
  error: t.Object({
    code: t.Union([
      t.Literal("NOT_FOUND"),
      t.Literal("CODE_ALREADY_EXISTS"),
      t.Literal("VALIDATION_ERROR"),
    ]),
    message: t.String(),
  }),
});

const productInputFields = {
  code: t.String({ pattern: "\\S" }),
  name: t.String({ pattern: "\\S" }),
};

const productNotFound = {
  error: { code: "NOT_FOUND", message: "Product not found" },
} as const;

export function createApp(database = db) {
  return new Elysia()
    .use(authDemoRoutes)
    .get(
      "/health",
      () => ({ status: "ok" as const }),
      { response: t.Object({ status: t.Literal("ok") }) },
    )
    .get(
      "/api/v1/catalog/products",
      ({ query, set }) => {
        const value = query.available;
        if (value !== undefined && value !== "true" && value !== "false") {
          set.status = 422;
          return {
            error: {
              code: "VALIDATION_ERROR",
              message: "available must be true or false",
              details: [{ field: "available", reason: "invalid_value" }],
            },
          };
        }

        const available = value === undefined ? undefined : value === "true";
        return { data: getCatalogProducts(available) };
      },
      {
        query: t.Object({ available: t.Optional(t.String()) }),
        response: {
          200: CatalogListSchema,
          422: CatalogValidationErrorSchema,
        },
      },
    )
    .group("/api/v1/products", (products) => products
      .onError(({ code, error, status }) => {
        if (error instanceof CodeAlreadyExistsError) {
          return status(409, {
            error: { code: "CODE_ALREADY_EXISTS", message: error.message },
          });
        }
        if (code === "VALIDATION" && error.type === "body") {
          return status(422, {
            error: {
              code: "VALIDATION_ERROR",
              message: "Send a non-blank code and name, and a boolean isAvailable when updating",
            },
          });
        }
      })
      .get(
        "",
        () => ({ data: listResources(database) }),
        { response: t.Object({ data: t.Array(ProductSchema) }) },
      )
      .get(
        "/:id",
        ({ params, status }) => {
          const product = getResourceById(database, params.id);
          return product ? { data: product } : status(404, productNotFound);
        },
        { response: { 200: ProductResponseSchema, 404: ProductErrorSchema } },
      )
      .post(
        "",
        ({ body, status }) => status(201, { data: createResource(database, body) }),
        {
          body: t.Object(productInputFields),
          response: {
            201: ProductResponseSchema,
            409: ProductErrorSchema,
            422: ProductErrorSchema,
          },
        },
      )
      .put(
        "/:id",
        ({ params, body, status }) => {
          const product = updateResource(database, params.id, body);
          return product ? { data: product } : status(404, productNotFound);
        },
        {
          body: t.Object({ ...productInputFields, isAvailable: t.Boolean() }),
          response: {
            200: ProductResponseSchema,
            404: ProductErrorSchema,
            409: ProductErrorSchema,
            422: ProductErrorSchema,
          },
        },
      )
      .delete(
        "/:id",
        ({ params, status }) => {
          const deleted = deleteResource(database, params.id);
          return deleted
            ? { data: { id: deleted.id, deleted: true as const } }
            : status(404, productNotFound);
        },
        {
          response: {
            200: t.Object({ data: t.Object({ id: t.String(), deleted: t.Literal(true) }) }),
            404: ProductErrorSchema,
          },
        },
      ),
    );
}

export const app = createApp();
