import re
from pathlib import Path
import fitz
from docx import Document
import spacy
from spacy.matcher import PhraseMatcher

# The prototype uses spaCy for tokenization/phrase matching and a transparent skill dictionary.
# This avoids depending on an external large language model while still implementing the NLP
# requirement documented in the project report.
COMMON_SKILLS = {
    "python", "java", "javascript", "typescript", "sql", "postgresql", "mysql", "mongodb",
    "react", "angular", "vue", "node.js", "node", "fastapi", "django", "flask", "html", "css",
    "git", "github", "docker", "kubernetes", "aws", "azure", "linux", "excel", "power bi",
    "tableau", "machine learning", "artificial intelligence", "nlp", "data analysis", "data entry",
    "communication", "leadership", "teamwork", "project management", "cybersecurity", "networking",
}
EDUCATION_TERMS = ["phd", "doctorate", "master", "msc", "mba", "bachelor", "bsc", "diploma", "high school"]

_nlp = spacy.blank("en")
_matcher = PhraseMatcher(_nlp.vocab, attr="LOWER")
_matcher.add("SKILL", [_nlp.make_doc(skill) for skill in sorted(COMMON_SKILLS)])


def extract_text(path: str, file_type: str) -> str:
    if file_type == "pdf":
        doc = fitz.open(path)
        try:
            return "\n".join(page.get_text() for page in doc)
        finally:
            doc.close()
    if file_type == "docx":
        doc = Document(path)
        # Many CVs place their education and skills in tables, not just paragraphs.
        fragments = []
        for element in doc.iter_inner_content():
            if hasattr(element, "rows"):
                for row in element.rows:
                    fragments.append(" | ".join(cell.text for cell in row.cells))
            else:
                fragments.append(element.text)
        return "\n".join(fragments)
    raise ValueError("Unsupported file type")


def normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text.lower()).strip()


def extract_skills(text: str) -> list[str]:
    doc = _nlp(text)
    found = {doc[start:end].text.lower().strip() for _, start, end in _matcher(doc)}
    return sorted(found)


def extract_education(text: str) -> str:
    low = normalize(text)
    for term in EDUCATION_TERMS:
        if re.search(r"(?<!\w)" + re.escape(term) + r"(?!\w)", low):
            return term
    return ""


def extract_experience(text: str) -> str:
    low = normalize(text)
    matches = re.findall(r"(\d{1,2})\+?\s*(?:years?|yrs?)", low)
    if not matches:
        return ""
    years = max(int(x) for x in matches)
    return f"{years} years"


def parse_resume(path: str, file_type: str) -> dict:
    text = extract_text(path, file_type)
    return {
        "extracted_text": text,
        "parsed_skills": ", ".join(extract_skills(text)),
        "parsed_education": extract_education(text),
        "parsed_experience": extract_experience(text),
    }
