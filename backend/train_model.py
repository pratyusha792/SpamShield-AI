
from pathlib import Path

import joblib
import pandas as pd

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline


# File locations
BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "data" / "enron_spam_data.csv"
MODEL_DIR = BASE_DIR / "models"
MODEL_FILE = MODEL_DIR / "spam_model.pkl"


def main():
    print("\n========== SPAMSHIELD AI MODEL TRAINING ==========")

    # 1. Load dataset
    print("\nLoading email dataset...")

    if not DATA_FILE.exists():
        raise FileNotFoundError(
            f"Dataset not found: {DATA_FILE}"
        )

    df = pd.read_csv(DATA_FILE)

    print("Original dataset rows:", len(df))
    print("Dataset columns:", list(df.columns))

    # 2. Validate columns
    text_column = "Message"
    label_column = "Spam/Ham"

    if text_column not in df.columns or label_column not in df.columns:
        raise ValueError(
            "Expected columns 'Message' and 'Spam/Ham'. "
            f"Found: {list(df.columns)}"
        )

    # 3. Keep required columns and remove missing values
    df = df[[text_column, label_column]].dropna().copy()
    df.columns = ["text", "label"]

    # 4. Clean messages and labels
    df["text"] = df["text"].astype(str).str.strip()
    df["label"] = (
        df["label"].astype(str).str.strip().str.lower()
    )

    df = df[df["text"] != ""]

    # 5. Convert labels: spam = 1, ham = 0
    label_map = {
        "spam": 1,
        "ham": 0,
    }

    df["label"] = df["label"].map(label_map)
    df = df.dropna(subset=["label"]).copy()
    df["label"] = df["label"].astype(int)

    # 6. Remove exact duplicate messages
    before_duplicates = len(df)

    df = df.drop_duplicates(
        subset=["text"],
        keep="first"
    ).copy()

    duplicates_removed = before_duplicates - len(df)

    # 7. Dataset statistics
    print("\n========== DATASET SUMMARY ==========")
    print("Clean dataset size:", len(df))
    print("Duplicate messages removed:", duplicates_removed)

    print("\nLabel counts:")
    print(
        df["label"]
        .value_counts()
        .rename(index={0: "Not Spam", 1: "Spam"})
    )

    print("\nLabel percentages:")
    print(
        (
            df["label"]
            .value_counts(normalize=True) * 100
        ).round(2)
    )

    if df["label"].nunique() != 2:
        raise ValueError(
            "Dataset must contain both spam and ham emails."
        )

    # 8. Split dataset into training and testing
    X_train, X_test, y_train, y_test = train_test_split(
        df["text"],
        df["label"],
        test_size=0.20,
        random_state=42,
        stratify=df["label"],
    )

    print("\nTraining samples:", len(X_train))
    print("Testing samples:", len(X_test))

    # 9. Build ML pipeline
    print("\nTraining TF-IDF + Logistic Regression...")

    model = Pipeline([
        (
            "tfidf",
            TfidfVectorizer(
                stop_words="english",
                ngram_range=(1, 2),
                max_features=50000,
                sublinear_tf=True,
            ),
        ),
        (
            "classifier",
            LogisticRegression(
                max_iter=1000,
                class_weight="balanced",
                random_state=42,
            ),
        ),
    ])

    # 10. Train model
    model.fit(X_train, y_train)

    # 11. Evaluate model
    predictions = model.predict(X_test)

    accuracy = accuracy_score(y_test, predictions)

    print("\n========== MODEL EVALUATION ==========")

    print(
        f"\nAccuracy: {accuracy * 100:.2f}%"
    )

    print("\nClassification Report:")

    print(
        classification_report(
            y_test,
            predictions,
            labels=[0, 1],
            target_names=["Not Spam", "Spam"],
            zero_division=0,
        )
    )

    print("Confusion Matrix:")
    print(
        confusion_matrix(
            y_test,
            predictions,
            labels=[0, 1],
        )
    )

    # 12. Save trained model
    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    joblib.dump(model, MODEL_FILE)

    print("\n========== TRAINING COMPLETE ==========")
    print("Model saved successfully!")
    print("Saved at:", MODEL_FILE)


if __name__ == "__main__":
    main()
