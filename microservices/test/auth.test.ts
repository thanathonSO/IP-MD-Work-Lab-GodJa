import { expect, test } from "bun:test"
import { authDemoRoutes } from "../src/auth"

test("GET /products without a cookie returns 401", async () => {
  const request = new Request(
    "http://localhost/api/v1/week7/demo/products",
  )

  const response = await authDemoRoutes.handle(request)

  expect(response.status).toBe(401)
  expect(await response.json()).toEqual({
    error: { code: "UNAUTHENTICATED" },
  })
})

test("GET /products with an unknown session returns 401", async () => {
  const request = new Request(
    "http://localhost/api/v1/week7/demo/products",
    {
      headers: { Cookie: "demo_session=unknown" },
    },
  )

  const response = await authDemoRoutes.handle(request)

  expect(response.status).toBe(401)
  expect(await response.json()).toEqual({
    error: { code: "UNAUTHENTICATED" },
  })
})

test("buyer can view products but is forbidden from admin audit", async () => {
  const headers = { Cookie: "demo_session=week7-test-buyer" }

  const productsResponse = await authDemoRoutes.handle(
    new Request("http://localhost/api/v1/week7/demo/products", { headers }),
  )

  expect(productsResponse.status).toBe(200)
  expect(await productsResponse.json()).toEqual({
    data: [
      { id: "p-01", code: "PENCIL", name: "ดินสอ" },
      { id: "p-02", code: "ERASER", name: "ยางลบ" },
    ],
  })

  const auditResponse = await authDemoRoutes.handle(
    new Request("http://localhost/api/v1/week7/demo/admin/audit", { headers }),
  )

  expect(auditResponse.status).toBe(403)
  expect(await auditResponse.json()).toEqual({
    error: { code: "FORBIDDEN" },
  })
})

test("admin can access admin audit", async () => {
  const request = new Request(
    "http://localhost/api/v1/week7/demo/admin/audit",
    {
      headers: { Cookie: "demo_session=week7-test-admin" },
    },
  )

  const response = await authDemoRoutes.handle(request)

  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({
    data: { allowed: true },
  })
})