import dotenv from "dotenv";
import * as path from "node:path";
import { generateApi } from "swagger-typescript-api";

dotenv.config();

const baseURL = process.env.VITE_API_URL;
const OUTPUT_PATH = "./src/api/_ApiTypes";

const swaggerURL = new URL("/api-json", baseURL).toString();

async function main() {
  await generateApi({
    url: swaggerURL,
    output: path.resolve(process.cwd(), OUTPUT_PATH),
    fileName: "_types.ts",
    generateClient: false,
    typePrefix: "I",
    generateUnionEnums: true,
  });
}

main();
