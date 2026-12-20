import { describe, test, expect } from "vitest";
import request from "supertest";
import app from "./app";

describe("ParcelTrack API", () => {
  test("GET / should return a welcome message", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      success: true,
      message: "Welcome to ParcelTrack API",
    });
  });

  test("Unknown routes should return 404", async () => {
    const response = await request(app).get("/api/unknown");

    expect(response.status).toBe(404);
  });
});