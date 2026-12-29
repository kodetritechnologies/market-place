import { handleVercelRequest } from '../Backend/dist/serverless.js';

export default async function handler(req, res) {
  return handleVercelRequest(req, res);
}
