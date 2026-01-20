#!/usr/bin/env python3
"""
Step 1: Convert OpenScriptures Hebrew Strong's lexicon to JSON

Source: https://github.com/openscriptures/strongs
License: CC-BY-SA (derived from public domain 1894 Strong's)

Output: /public/data/strongs/lexicon/hebrew.json
"""

import json
import os
import re
import urllib.request

# Source URL
HEBREW_URL = "https://raw.githubusercontent.com/openscriptures/strongs/master/hebrew/strongs-hebrew-dictionary.js"

# Output path - directly to public folder
SCRIPT_DIR = os.path.dirname(__file__)
PROJECT_ROOT = os.path.dirname(SCRIPT_DIR)
OUTPUT_DIR = os.path.join(PROJECT_ROOT, "public", "data", "strongs", "lexicon")
OUTPUT_FILE = os.path.join(OUTPUT_DIR, "hebrew.json")


def download_file(url: str) -> str:
    """Download a file and return its contents as string."""
    print(f"Downloading {url}...")
    with urllib.request.urlopen(url) as response:
        return response.read().decode("utf-8")


def parse_js_object(js_content: str) -> dict:
    """
    Parse the JavaScript file which contains:
    var strongsHebrewDictionary = {"H1":{...},
    "H2":{...}, ...}

    The data is split across multiple lines (one entry per line).
    """
    # Find the start of the JSON object
    start_match = re.search(r"var\s+strongsHebrewDictionary\s*=\s*\{", js_content)
    if not start_match:
        raise ValueError("Could not find strongsHebrewDictionary in the file")

    # Find the position where the object starts (the opening brace)
    json_start = start_match.end() - 1  # -1 to include the {

    # The object ends at the last } in the file
    json_end = js_content.rfind("}") + 1

    json_str = js_content[json_start:json_end]

    print(f"Extracted JSON: {len(json_str)} characters")

    return json.loads(json_str)


def transform_entry(key: str, entry: dict) -> dict:
    """
    Transform a lexicon entry to our simplified format.
    """
    # Extract a short definition (first part before comma or semicolon)
    full_def = entry.get("strongs_def", "")
    short_def = re.split(r"[,;]", full_def)[0].strip() if full_def else ""

    # Remove curly braces that wrap some definitions
    if short_def.startswith("{") and short_def.endswith("}"):
        short_def = short_def[1:-1]

    # Clean up KJV definition
    kjv = entry.get("kjv_def", "")
    kjv = kjv.replace("[idiom]", "").replace("[phrase]", "")
    kjv = re.sub(r"\s+", " ", kjv).strip()

    return {
        "word": entry.get("lemma", ""),
        "translit": entry.get("xlit", ""),
        "pron": entry.get("pron", ""),
        "def": short_def,
        "fullDef": full_def,
        "kjv": kjv,
    }


def main():
    # Ensure output directory exists
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # Download the source file
    js_content = download_file(HEBREW_URL)

    # Parse the JavaScript object
    print("Parsing JavaScript object...")
    raw_data = parse_js_object(js_content)

    # Transform entries
    print(f"Transforming {len(raw_data)} entries...")
    transformed = {}
    for key, entry in raw_data.items():
        transformed[key] = transform_entry(key, entry)

    # Write output
    print(f"Writing to {OUTPUT_FILE}...")
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(transformed, f, ensure_ascii=False, indent=2)

    # Print sample
    print("\n--- Sample entries ---")
    for key in ["H1", "H430", "H1254"]:  # father, God, create
        if key in transformed:
            print(f"\n{key}:")
            print(json.dumps(transformed[key], ensure_ascii=False, indent=2))

    print(f"\n✓ Done! Wrote {len(transformed)} Hebrew entries to {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
