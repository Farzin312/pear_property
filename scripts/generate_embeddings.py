import os
import json
from sentence_transformers import SentenceTransformer

os.makedirs('public', exist_ok=True)

docs = [
    {"id": "about1", "text": "You are a real estate customer support for Pear Property."}
]

# compute embeddings
model = SentenceTransformer('all-MiniLM-L6-v2')
texts = [d['text'] for d in docs]
embs = model.encode(texts, show_progress_bar=True)

# serialize
output = []
for d, e in zip(docs, embs):
    output.append({
        "id": d['id'],
        "text": d['text'],
        "embedding": e.tolist()
    })

# write into public/embeddings.json
with open('public/embeddings.json', 'w') as f:
    json.dump(output, f, indent=2)

print(f"Wrote {len(output)} embeddings to public/embeddings.json")