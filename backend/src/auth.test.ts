import { describe, test, expect } from "vitest";
import request from "supertest";
import app from "./app";

const customer = {
  fullName: "Test Customer",
  email: "customer@example.com",
  password: "Password123",
  phone: "08012345678",
};

describe("Authentication API", () => {
  // CUSTOMER REGISTRATION

  describe("POST /api/auth/register", () => {
    test("should register a customer successfully", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send(customer);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.token).toBeDefined();
      expect(response.body.user.role).toBe("customer");
    });

    test("should reject registration with missing fields", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          fullName: "Test Customer",
          email: "customer@example.com",
        });

      expect(response.status).toBe(400);
    });

    test("should reject an invalid email address", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          ...customer,
          email: "invalid-email",
        });

      expect(response.status).toBe(400);
    });

    test("should reject passwords shorter than 8 characters", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          ...customer,
          password: "12345",
        });

      expect(response.status).toBe(400);
    });

    test("should reject an already registered email", async () => {
      await request(app)
        .post("/api/auth/register")
        .send(customer);

      const response = await request(app)
        .post("/api/auth/register")
        .send(customer);

      expect(response.status).toBe(409);
    });

    test("should always register public users as customers", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          ...customer,
          role: "admin",
        });

      expect(response.status).toBe(201);
      expect(response.body.user.role).toBe("customer");
    });
  });

  // USER LOGIN

  describe("POST /api/auth/login", () => {
    test("should login with valid credentials", async () => {
      await request(app)
        .post("/api/auth/register")
        .send(customer);

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: customer.email,
          password: customer.password,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.token).toBeDefined();
    });

    test("should reject an incorrect password", async () => {
      await request(app)
        .post("/api/auth/register")
        .send(customer);

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: customer.email,
          password: "WrongPassword123",
        });

      expect(response.status).toBe(401);
    });

    test("should reject an unregistered email", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "unknown@example.com",
          password: "Password123",
        });

      expect(response.status).toBe(401);
    });

    test("should reject login with missing credentials", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: customer.email,
        });

      expect(response.status).toBe(400);
    });
  });
});