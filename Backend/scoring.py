import re

CLICKBAIT_WORDS = {
    "shocking", "unbelievable", "insane", "crazy", "secret", "exposed",
    "destroyed", "guaranteed", "viral", "warning", "danger", "dangerous",
    "must", "watch", "omg", "wtf", "ultimate", "best", "worst", "never",
    "ever", "nobody", "everyone", "million", "billion", "instant",
    "instantly", "proof", "hack", "lifehack", "revealed", "exposing",
    "hidden", "illegal"
}

CLICKBAIT_PHRASES = [
    "you wont believe",
    "you won't believe",
    "what happens next",
    "this will shock you",
    "must watch",
    "watch till end",
    "gone wrong",
    "secret revealed",
]

STOPWORDS = {
    "the", "a", "an", "is", "am", "are", "was", "were", "be", "been",
    "to", "of", "and", "or", "in", "on", "at", "for", "from", "with",
    "this", "that", "these", "those", "it", "its", "as", "by", "about",
    "into", "your", "my", "our", "their", "his", "her", "you", "me",
    "i", "we", "they", "he", "she", "do", "does", "did", "have", "has",
    "had", "will", "would", "can", "could", "should", "many", "more",
    "like", "than", "then", "them", "there", "here", "also", "our",
    "video", "see", "such", "talk", "about", "culture", "mindset"
}

ALLOWED_SHORT_WORDS = {"5", "am", "up", "no"}


def clean_text(text: str) -> str:
    text = text.lower().strip()
    text = text.replace("\n", " ")
    text = text.replace("|", " ")
    text = text.replace("\\", " ")
    text = text.replace("_", " ")
    text = text.replace("-", " ")
    text = re.sub(r"[^a-z0-9/%? ]+", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text


def collapse_text(text: str) -> str:
    return re.sub(r"[^a-z0-9]", "", text.lower())


def tokenize(text: str) -> list[str]:
    text = clean_text(text)
    raw_words = re.findall(r"[a-z0-9/%?]+", text)

    filtered = []

    for word in raw_words:

        if word in ALLOWED_SHORT_WORDS:
            filtered.append(word)
            continue

        if word in STOPWORDS:
            continue

        if word.isdigit():
            continue

        if len(word) <= 2:
            continue

        if len(word) > 25:
            continue

        if len(set(word)) == 1 and len(word) >= 3:
            continue

        filtered.append(word)

    return filtered


def build_collapsed_phrases(words, max_len=4):

    phrases = set()
    n = len(words)

    for size in range(1, max_len + 1):
        for i in range(n - size + 1):

            phrase = "".join(words[i:i + size])

            if len(phrase) >= 4:
                phrases.add(phrase)

    return phrases


def detect_clickbait_phrases(text: str):

    cleaned = clean_text(text)
    found = []

    for phrase in CLICKBAIT_PHRASES:

        if clean_text(phrase) in cleaned:
            found.append(phrase)

    return found


def generate_truth_score(
        extracted_text: str,
        title: str,
        description: str,
        ocr_confidence: float = 0.0,
):

    extracted_words = tokenize(extracted_text)
    title_words = tokenize(title)
    description_words = tokenize(description)

    extracted_set = set(extracted_words)
    metadata_set = set(title_words + description_words)

    extracted_collapsed = collapse_text(extracted_text)
    metadata_collapsed = collapse_text(title + " " + description)

    extracted_phrase_set = build_collapsed_phrases(extracted_words)
    metadata_phrase_set = build_collapsed_phrases(title_words + description_words)

    if not extracted_words:
        return {
            "truth_score": 55,
            "category": "Slightly Misleading",
            "reason": "OCR could not extract enough reliable thumbnail text.",
            "matched_words": [],
            "mismatch_words": [],
            "exaggerated_words": [],
            "clickbait_phrases": [],
        }

    matched_words = sorted(list(extracted_set & metadata_set))
    mismatch_words = sorted(list(extracted_set - metadata_set))

    phrase_overlap = extracted_phrase_set & metadata_phrase_set

    exact_collapsed_match = False

    if extracted_collapsed and metadata_collapsed:

        if extracted_collapsed in metadata_collapsed or metadata_collapsed in extracted_collapsed:
            exact_collapsed_match = True

    exaggerated_words = sorted(
        [word for word in extracted_set if word in CLICKBAIT_WORDS]
    )

    phrase_hits = detect_clickbait_phrases(extracted_text)

    matched_count = len(matched_words)
    mismatch_count = len(mismatch_words)

    coverage_ratio = matched_count / len(extracted_set) if extracted_set else 0

    low_ocr_mode = ocr_confidence < 0.45 or len(extracted_set) <= 2

    score = 50

    score += matched_count * 12
    score -= mismatch_count * (2 if low_ocr_mode else 5)

    score += len(phrase_overlap) * 6

    if exact_collapsed_match:
        score += 28

    if coverage_ratio >= 0.90 and matched_count >= 3:
        score += 20
    elif coverage_ratio >= 0.75 and matched_count >= 3:
        score += 12
    elif coverage_ratio >= 0.60 and matched_count >= 2:
        score += 8

    score -= len(exaggerated_words) * 5
    score -= len(phrase_hits) * 8

    if matched_count == 0 and mismatch_count >= 3 and not exact_collapsed_match:
        score -= 20

    if low_ocr_mode:
        score = min(score, 82)
        score = max(score, 45)

    score = max(0, min(100, score))

    # NEW CATEGORY RANGES
    if score <= 34:
        category = "Highly Clickbait"
    elif score <= 69:
        category = "Slightly Misleading"
    else:
        category = "Honest"

    reason_parts = []

    if exact_collapsed_match:
        reason_parts.append("Thumbnail text strongly matches the title/description.")

    elif matched_words:
        reason_parts.append("Matched thumbnail words: " + ", ".join(matched_words[:5]))

    if phrase_overlap:
        reason_parts.append("Phrase overlap detected.")

    if mismatch_words and not low_ocr_mode and not exact_collapsed_match:
        reason_parts.append("Unmatched words: " + ", ".join(mismatch_words[:5]))

    if exaggerated_words:
        reason_parts.append("Sensational wording detected.")

    if phrase_hits:
        reason_parts.append("Clickbait phrase detected.")

    if not reason_parts:
        reason_parts.append("Thumbnail text mostly aligns with the title and description.")

    return {
        "truth_score": score,
        "category": category,
        "reason": " | ".join(reason_parts),
        "matched_words": matched_words,
        "mismatch_words": mismatch_words,
        "exaggerated_words": exaggerated_words,
        "clickbait_phrases": phrase_hits,
    }