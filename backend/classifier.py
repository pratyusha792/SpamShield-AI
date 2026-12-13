
"""SpamShield AI - ML spam classifier with explainable predictions."""

import re
import unicodedata
from pathlib import Path
from urllib.parse import urlparse

import joblib


# --------------------------------------------------
# LOAD TRAINED MACHINE LEARNING MODEL
# --------------------------------------------------

MODEL_PATH = (
    Path(__file__).resolve().parent
    / "models"
    / "spam_model.pkl"
)

model = joblib.load(MODEL_PATH) if MODEL_PATH.exists() else None


# --------------------------------------------------
# URL SECURITY SETTINGS
# --------------------------------------------------

SHORTENERS = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly",
    "is.gd", "buff.ly", "cutt.ly", "rb.gy", "shorturl.at"
}

RISKY_TLDS = {
    "xyz", "top", "click", "loan", "work", "gq", "tk",
    "ml", "cf", "ga", "zip", "country", "support"
}

URL_RE = re.compile(
    r"(?:https?://|www\.)[^\s<>\"')\]]+", re.I
)


# --------------------------------------------------
# CLASSIFICATION THRESHOLDS
# --------------------------------------------------

SPAM_THRESHOLD = 70.0
NOT_SPAM_THRESHOLD = 30.0


# --------------------------------------------------
# TEXT NORMALIZATION
# --------------------------------------------------

def normalize(text: str) -> str:

    text = unicodedata.normalize("NFKC", text or "")

    text = re.sub(
        r"[\u200b-\u200f\u2060\ufeff]",
        "",
        text
    )

    return re.sub(
        r"\s+",
        " ",
        text.lower()
    ).strip()


# --------------------------------------------------
# EXTRACT URLS
# --------------------------------------------------

def extract_urls(text: str) -> list:

    seen = set()
    out = []

    for match in URL_RE.findall(text or ""):

        url = match.rstrip(".,;:!?")

        if url not in seen:
            seen.add(url)
            out.append(url)

    return out


# --------------------------------------------------
# ANALYZE SUSPICIOUS URLS
# --------------------------------------------------

def analyze_url(url: str) -> list:

    reasons = []

    parsed = urlparse(
        url if "://" in url else "http://" + url
    )

    host = (parsed.hostname or "").lower()

    if host in SHORTENERS:
        reasons.append(
            "shortened link hides the real destination"
        )

    if re.fullmatch(r"\d{1,3}(\.\d{1,3}){3}", host):
        reasons.append(
            "uses a raw IP address instead of a domain"
        )

    tld = host.rsplit(".", 1)[-1]

    if tld in RISKY_TLDS:
        reasons.append(
            f"uses the high-abuse '.{tld}' domain ending"
        )

    if host.count(".") >= 4:
        reasons.append(
            "has an unusually long chain of subdomains"
        )

    if "@" in parsed.netloc:
        reasons.append(
            "contains '@' to disguise the real host"
        )

    if "xn--" in host:
        reasons.append(
            "uses punycode (possible look-alike domain)"
        )

    if parsed.scheme == "http":
        reasons.append(
            "is not encrypted (http)"
        )

    if re.search(
        r"(paypal|amazon|apple|google|microsoft|bank|netflix)",
        host
    ) and host.count("-") >= 1:

        reasons.append(
            "imitates a well-known brand name"
        )

    return reasons


# --------------------------------------------------
# EXPLAINABLE AI: EXTRACT MODEL FEATURE CONTRIBUTIONS
# --------------------------------------------------

def explain_prediction(text: str) -> tuple[list, list]:

    """
    Extract TF-IDF feature contributions from the trained
    Logistic Regression model.

    Positive contributions support the SPAM prediction.
    Negative contributions support the NOT SPAM prediction.

    These are model signals, not guaranteed proof of spam.
    """

    if model is None:
        return [], []

    try:

        # Find the TF-IDF vectorizer and classifier
        vectorizer = None
        classifier = None

        if hasattr(model, "named_steps"):

            for step in model.named_steps.values():

                if hasattr(step, "get_feature_names_out"):
                    vectorizer = step

                if hasattr(step, "coef_"):
                    classifier = step

        if vectorizer is None or classifier is None:
            return [], []

        # Convert message text into TF-IDF features
        feature_vector = vectorizer.transform([text])

        feature_names = vectorizer.get_feature_names_out()

        coefficients = classifier.coef_

        classes = list(classifier.classes_)

        if 1 not in classes:
            return [], []

        spam_index = classes.index(1)

        # Binary Logistic Regression has one coefficient row.
        # Its direction represents classes_[1].
        if coefficients.shape[0] == 1:

            spam_coefficients = coefficients[0]

            if spam_index == 0:
                spam_coefficients = -spam_coefficients

        else:

            spam_coefficients = coefficients[spam_index]

        # Calculate each feature's contribution
        contributions = feature_vector.multiply(
            spam_coefficients
        ).toarray()[0]

        spam_signals = []
        not_spam_signals = []

        for index, contribution in enumerate(contributions):

            if contribution > 0:
                spam_signals.append(
                    (feature_names[index], float(contribution))
                )

            elif contribution < 0:
                not_spam_signals.append(
                    (feature_names[index], float(contribution))
                )

        # Sort by strongest contribution
        spam_signals.sort(
            key=lambda item: item[1],
            reverse=True
        )

        not_spam_signals.sort(
            key=lambda item: item[1]
        )

        # Return the five strongest signals
        spam_phrases = [
            phrase
            for phrase, score in spam_signals[:5]
        ]

        legitimate_phrases = [
            phrase
            for phrase, score in not_spam_signals[:5]
        ]

        return spam_phrases, legitimate_phrases

    except Exception:
        # Do not break classification if explanation
        # extraction is unavailable.
        return [], []


# --------------------------------------------------
# SMART RISK LEVEL
# --------------------------------------------------

def get_risk_level(spam_probability: float) -> str:

    if spam_probability >= SPAM_THRESHOLD:
        return "High"

    elif spam_probability <= NOT_SPAM_THRESHOLD:
        return "Low"

    return "Medium"


# --------------------------------------------------
# MAIN EMAIL AND SMS CLASSIFICATION
# --------------------------------------------------

def classify(
    subject: str,
    body: str,
    message_type: str = "EMAIL"
) -> dict:

    # Determine the message type for explanations
    message_label = (
        "SMS" if str(message_type).upper() == "SMS"
        else "email"
    )

    raw = f"{subject or ''}\n{body or ''}"

    # ----------------------------------------------
    # STEP 1: URL ANALYSIS
    # ----------------------------------------------

    urls = extract_urls(raw)

    reasons = []
    suspicious_urls = []

    for url in urls:

        warnings = analyze_url(url)

        serious = [
            warning
            for warning in warnings
            if "not encrypted" not in warning
        ]

        if serious:

            suspicious_urls.append(url)

            reasons.append(
                f"Suspicious URL {url}: "
                f"{'; '.join(serious)}."
            )

        elif warnings:

            reasons.append(
                f"URL warning {url}: "
                f"{'; '.join(warnings)}."
            )

    if len(urls) >= 4:

        reasons.append(
            f"Contains many links ({len(urls)})."
        )

    # ----------------------------------------------
    # STEP 2: CHECK TRAINED MODEL
    # ----------------------------------------------

    if model is None:

        raise RuntimeError(
            "Trained model not found. "
            "Run python train_model.py first."
        )

    # ----------------------------------------------
    # STEP 3: MACHINE LEARNING PREDICTION
    # ----------------------------------------------

    prediction_text = normalize(raw)

    probabilities = model.predict_proba(
        [prediction_text]
    )[0]

    classes = list(model.classes_)

    if 1 not in classes:

        raise RuntimeError(
            "The trained model does not contain "
            "the expected spam label 1."
        )

    spam_index = classes.index(1)

    spam_probability = round(
        float(probabilities[spam_index]) * 100,
        1
    )

    # ----------------------------------------------
    # STEP 4: EXPLAINABLE AI
    # ----------------------------------------------

    spam_phrases, legitimate_phrases = (
        explain_prediction(prediction_text)
    )

    if spam_phrases:

        reasons.append(
            "Text signals supporting spam prediction: "
            + ", ".join(spam_phrases) + "."
        )

    if legitimate_phrases:

        reasons.append(
            "Text signals supporting legitimate prediction: "
            + ", ".join(legitimate_phrases) + "."
        )

    # ----------------------------------------------
    # STEP 5: THREE-WAY CLASSIFICATION
    # ----------------------------------------------

    if spam_probability >= SPAM_THRESHOLD:

        classification = "SPAM"

        reasons.insert(
            0,
            "The trained ML model detected strong "
            "spam indicators."
        )

        explanation = (
            f"This {message_label} is classified as SPAM with "
            f"{spam_probability}% spam probability. "
            "The model found strong similarities with "
            "spam emails in its training data."
        )

    elif spam_probability <= NOT_SPAM_THRESHOLD:

        classification = "NOT SPAM"

        reasons.insert(
            0,
            "The trained ML model found a low likelihood "
            "of spam."
        )

        explanation = (
            f"This {message_label} is classified as NOT SPAM with "
            f"{spam_probability}% spam probability. "
            "The model found a low likelihood of spam "
            "based on its learned patterns."
        )

    else:

        classification = "NEEDS REVIEW"

        reasons.insert(
            0,
            f"The model is uncertain about this {message_label}. "
            "Manual verification is recommended."
        )

        explanation = (
            f"The {message_label} has a spam probability of "
            f"{spam_probability}%. This falls within "
            "the uncertain range. Please verify the sender "
            "and message contents before taking action."
        )

    # ----------------------------------------------
    # STEP 6: SMART RISK SCORING
    # ----------------------------------------------

    risk_level = get_risk_level(spam_probability)

    if suspicious_urls:

        explanation += (
            f" Additionally, {len(suspicious_urls)} "
            "suspicious URL(s) were detected. "
            "Avoid opening these links."
        )

    elif urls:

        explanation += (
            f" The {message_label} contains {len(urls)} URL(s). "
            "Check their destinations before opening."
        )

    # ----------------------------------------------
    # STEP 7: PROFESSIONAL RESULT
    # ----------------------------------------------

    return {

        "classification": classification,

        "spam_probability": spam_probability,

        "risk_level": risk_level,

        "suspicious_phrases": spam_phrases,

        "urls": urls,

        "suspicious_urls": suspicious_urls,

        "reasons": reasons,

        "explanation": explanation,

        "engine": "TF-IDF + Logistic Regression "
                  "(explainable ML with uncertain detection)"
    }
