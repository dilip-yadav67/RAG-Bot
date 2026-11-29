// Text -> vector, bilkul local (koi API key nahi chahiye)
import { pipeline } from "@huggingface/transformers";
import { config } from "../config.js";

let extractorPromise; // model ek hi baar load hota hai (pehli baar download hota hai)

function getExtractor() {
  extractorPromise ??= pipeline("feature-extraction", config.embedModel);
  return extractorPromise;
}

export async function embed(texts) {
  const extractor = await getExtractor();
  const vectors = [];
  for (let i = 0; i < texts.length; i += 16) {
    const batch = texts.slice(i, i + 16);
    const output = await extractor(batch, { pooling: "mean", normalize: true });
    vectors.push(...output.tolist());
  }
  return vectors;
}
