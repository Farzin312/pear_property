import os
import json
from sentence_transformers import SentenceTransformer

os.makedirs('public', exist_ok=True)

docs = [
    {
        "id": "brand_mission",
        "text": (
            "Property Pear (also referenced as Property Pair/Pear Property) is a real estate platform that "
            "connects buyers and sellers directly—no realtor necessary. We match any property, any condition, "
            "and focus on accurate matches, broad network reach, expert guidance, and secure & private handling "
            "of user information."
        ),
    },
    {
        "id": "taglines",
        "text": (
            "Find Your Perfect Match: Buyers and Sellers Meet Here. "
            "Any Property. Any Condition. Get the Right Buyer for Your Home. "
            "Get Connected to Buyers in Your Area."
        ),
    },
    {
        "id": "value_props",
        "text": (
            "Accurate Matches: streamline connecting sellers with buyers and vice versa. "
            "Broad Network: expand reach for more potential matches. "
            "Expert Guidance: professionals provide guidance and support at every stage. "
            "Secure & Private: advanced encryption and secure protocols protect information."
        ),
    },
    {
        "id": "process_buyer",
        "text": (
            "Buyer flow: share target areas, budget, property type and timeline; get matched with relevant sellers; "
            "schedule viewings; negotiate with appropriate professionals as desired."
        ),
    },
    {
        "id": "process_seller",
        "text": (
            "Seller flow: share property basics (location, price target, beds/baths, condition) and timeline; "
            "get matched with qualified buyers; coordinate viewings; proceed to negotiation and closing with "
            "appropriate professionals as desired."
        ),
    },
    {
        "id": "no_realtor",
        "text": (
            "No Realtor necessary: Property Pear enables direct connections between buyers and sellers. "
            "Users may still involve agents or attorneys if they prefer."
        ),
    },
    {
        "id": "contact_info",
        "text": (
            "Contact Property Pear: Phone (631) 532 8245. Email Info@propertypear.com. "
            "Address: 105 Maxess Road Suite 124, Melville, NY 11747. "
            "Website sections include: Built on, Get Started, Home, Buyers/Sellers, About Us, Contact."
        ),
    },
    {
        "id": "testimonials_summary",
        "text": (
            "Testimonials mention attentive service, effective marketing for sellers, smooth experience, "
            "and strong support for first-time sellers and investors in Suffolk and Nassau, NY."
        ),
    },
    {
        "id": "trust_transparency",
        "text": (
            "Transparency & Trust: detailed property info, high-quality images, and clear communication channels. "
            "Innovative Technology: algorithms match buyers and sellers based on preferences; intuitive platform "
            "for listing, browsing, scheduling and negotiating; continuous optimization using data."
        ),
    },
    {
        "id": "compliance_tone",
        "text": (
            "Compliance: do not engage in discriminatory criteria; follow fair housing principles. "
            "No legal/financial advice; suggest consulting licensed professionals for contracts, taxes, and mortgages. "
            "Privacy-first: never ask for SSN or bank details; acceptable to request email/phone to coordinate."
        ),
    },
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