import dotenv from "dotenv";
import * as path from "node:path";
import { generateApi } from "swagger-typescript-api";

dotenv.config();

const baseURL = process.env.VITE_API_URL;
const OUTPUT_PATH = "./src/api/_ApiTypes";

async function main() {
  await generateApi({
    url: `${baseURL}/api-json`,
    output: path.resolve(process.cwd(), OUTPUT_PATH),
    fileName: "_types.ts",
    generateClient: false,
    typePrefix: "I",
    generateUnionEnums: true,
  });
}

main();
