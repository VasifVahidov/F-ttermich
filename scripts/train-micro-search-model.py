#!/usr/bin/env python3
"""Train the tiny hashed linear search model committed in the smart-search pack.

This is an offline maintainer tool, not an app runtime dependency. It uses a
fixed feature hashing algorithm that is mirrored in src/search/MicroModelRuntime.ts.
The generated model is intentionally tiny and quantized to int8 so it can run in
Expo Go and production builds without a native ML runtime.
"""
from __future__ import annotations

import json
import math
import re
import unicodedata
from pathlib import Path

import numpy as np
from sklearn.linear_model import LogisticRegression

ROOT = Path(__file__).resolve().parents[1]
CONTENTS_PATH = ROOT / "src/content/packs/development/smart-search-starter/contents.json"
FEATURE_BUCKETS = 256
MODEL_ID = "model.smart-search-micro-v1"
UNKNOWN_LABEL = "__unknown__"

UNKNOWN_PHRASES = [
    "usb kabel und monitor", "laptop reparieren", "wie wird das wetter", "auto kaufen",
    "rechnung bezahlen", "termin morgen", "mein handy ist kaputt", "drucker funktioniert nicht",
    "internet ist langsam", "software installieren", "write an email", "book a hotel",
    "train ticket", "computer mouse", "keyboard and screen", "battery charger", "garden chair",
    "clean the bathroom", "washing machine", "vacuum cleaner", "what time is it",
    "stock market news", "football result", "play a game", "music playlist", "phone case",
    "bluetooth headphones", "cable adapter", "window curtain", "paint the wall",
    "programming code", "python error", "javascript function", "meeting notes",
    "university exam", "job application", "rent apartment", "car insurance",
    "bank account", "flight booking",
]


def normalize(text: str) -> str:
    value = unicodedata.normalize("NFKD", text.lower())
    value = "".join(char for char in value if not unicodedata.combining(char))
    return re.sub(r"[^a-z0-9]+", " ", value).strip()


def fnv1a(text: str) -> int:
    value = 2166136261
    for byte in text.encode("utf-8"):
        value ^= byte
        value = (value * 16777619) & 0xFFFFFFFF
    return value


def vectorize(text: str) -> np.ndarray:
    tokens = normalize(text).split()
    features: list[str] = []
    for token in tokens:
        features.append(f"w:{token}")
        if len(token) >= 4:
            features.append(f"p:{token[:4]}")
        padded = f"^{token}$"
        for index in range(max(0, len(padded) - 2)):
            features.append(f"c:{padded[index:index + 3]}")
    for left, right in zip(tokens, tokens[1:]):
        features.append(f"b:{left}_{right}")

    result = np.zeros(FEATURE_BUCKETS, dtype=np.float32)
    for feature in features:
        result[fnv1a(feature) % FEATURE_BUCKETS] += 1.0
    length = float(np.linalg.norm(result))
    return result / length if length else result


def training_rows(concepts: list[dict]) -> tuple[np.ndarray, np.ndarray]:
    vectors: list[np.ndarray] = []
    labels: list[str] = []
    for concept in concepts:
        phrases = concept["phrases"]["de"] + concept["phrases"]["en"]
        for phrase in phrases:
            variants = [
                phrase,
                f"ich habe {phrase}",
                f"{phrase} rezept",
                f"etwas mit {phrase}",
                f"what can i make with {phrase}",
            ]
            for variant in variants:
                vectors.append(vectorize(variant))
                labels.append(concept["id"])

    for phrase in UNKNOWN_PHRASES:
        for variant in [phrase, f"ich brauche {phrase}", f"please help with {phrase}"]:
            vectors.append(vectorize(variant))
            labels.append(UNKNOWN_LABEL)

    return np.stack(vectors), np.asarray(labels)


def main() -> None:
    payload = json.loads(CONTENTS_PATH.read_text(encoding="utf-8"))
    concepts = payload["searchConcepts"]
    features, labels = training_rows(concepts)

    classifier = LogisticRegression(
        max_iter=2500,
        C=5.0,
        class_weight="balanced",
        solver="lbfgs",
    )
    classifier.fit(features, labels)

    coefficients = classifier.coef_.astype(np.float32)
    max_weight = float(np.max(np.abs(coefficients)))
    scale = max_weight / 127.0 if max_weight else 1.0
    quantized = np.clip(np.rint(coefficients / scale), -127, 127).astype(np.int8)

    model = {
        "id": MODEL_ID,
        "kind": "hashed-linear-v1",
        "languages": ["de", "en"],
        "featureVersion": 1,
        "featureBuckets": FEATURE_BUCKETS,
        "labels": classifier.classes_.tolist(),
        "weights": quantized.reshape(-1).astype(int).tolist(),
        "weightScale": scale,
        "bias": classifier.intercept_.astype(float).tolist(),
        "confidenceThreshold": 0.45,
        "unknownLabel": UNKNOWN_LABEL,
        "trainingExamples": int(features.shape[0]),
        "packId": payload["packId"],
        "version": 1,
    }

    payload["searchModels"] = [model]
    CONTENTS_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {MODEL_ID}: {len(model['labels'])} labels, {len(model['weights'])} int8 weights")
    print(f"Training accuracy: {classifier.score(features, labels):.4f}")


if __name__ == "__main__":
    main()
