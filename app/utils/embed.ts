'use server'
import { pipeline } from '@xenova/transformers';

type Pooling = 'mean' | 'max';
interface FeatureExtractionResult {
  data: Float32Array;  
  dims: number[];       
}
type FeatureExtraction = (
  text: string,
  options?: { pooling?: Pooling; normalize?: boolean }
) => Promise<FeatureExtractionResult>;

let embedder: FeatureExtraction | null = null;

export async function embedText(text: string): Promise<number[]> {
  if (!embedder) {
    const fe = (await pipeline(
      'feature-extraction',
      'Xenova/all-MiniLM-L6-v2'
    )) as unknown as FeatureExtraction;
    embedder = fe;
  }

  const { data } = await embedder(text, { pooling: 'mean', normalize: true });
  return Array.from(data);
}