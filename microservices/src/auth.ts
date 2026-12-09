import { Elysia } from "elysia"

type DemoUser = {
    id: string;
    role: "buyer" | "admin"
}

const demoSessions = new Map<string, DemoUser>([
  ["week7-test-buyer", { id: "buyer-01", role: "buyer" }],
  ["week7-test-admin", { id: "admin-01", role: "admin" }],
])

export const authDemoRoutes = new Elysia({ name: "week7-auth-demo" })
  .derive(({ cookie }) => {
    const sessionId = cookie.demo_session?.value

    if (typeof sessionId !== "string") {
      return { currentUser: null }
    }

    const currentUser = demoSessions.get(sessionId) ?? null
    return { currentUser }
  })

  .get("/api/v1/week7/demo/products", ({ currentUser, status }) => {
    if (!currentUser) {
      return status(401, { error: { code: "UNAUTHENTICATED" } })
    }

    return {
      data: [
        { id: "p-01", code: "PENCIL", name: "ดินสอ" },
        { id: "p-02", code: "ERASER", name: "ยางลบ" },
      ],
    }
  })

  .get("/api/v1/week7/demo/admin/audit", ({ currentUser, status }) => {
    if (!currentUser) {
      return status(401, { error: { code: "UNAUTHENTICATED" } })
    }

    if (currentUser.role !== "admin") {
      return status(403, { error: { code: "FORBIDDEN" } })
    }

    return { data: { allowed: true } }
  })