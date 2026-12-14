import serverless from "serverless-http";
import { createServer } from "../api/index.js";
export const handler = serverless(createServer());
