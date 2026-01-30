// backend/api/config/swagger.js
const swaggerJsdoc = require("swagger-jsdoc");
const path = require("path");

const API_ROOT_DIR = path.join(__dirname, "..");

// Helper: make paths POSIX (forward slashes) so glob matching is consistent
const toPosix = p => p.split(path.sep).join("/");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "My API",          // <-- thay bằng tên project của bạn
      version: "1.0.0",
      description: "API docs",
    },
    servers: [
      { url: "http://localhost:3000", description: "Local server" }
    ],
  },
  apis: [
    toPosix(path.join(API_ROOT_DIR, "routes", "authRoutes.js")),
    toPosix(path.join(API_ROOT_DIR, "routes", "*.js")),
    // swagger-jsdoc supports glob patterns; ensure pattern is posix-style
    toPosix(path.join(API_ROOT_DIR, "controllers", "**", "*.js")),
  ],
};

try {
  // quick sanity check when the app starts
  console.log("Swagger options.definition:", Object.keys(options.definition));
  console.log("Swagger apis:", options.apis);
  const swaggerSpec = swaggerJsdoc(options);
  module.exports = swaggerSpec;
} catch (err) {
  console.error("Failed to build swagger spec:", err);
  // rethrow so process exits (like your original behavior), or export empty obj if you prefer:
  throw err;
}
