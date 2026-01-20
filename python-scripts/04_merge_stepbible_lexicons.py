#!/usr/bin/env python3
"""
Merge STEPBible lexicon data with existing OpenScriptures lexicons.

STEPBible provides:
- Extended definitions with HTML formatting
- Morphology codes
- Glosses (brief translations)
- Cross-references to Hebrew roots for Greek words

This script enhances the existing lexicons with STEPBible data.

Source: https://github.com/STEPBible/STEPBible-Data
License: CC BY 4.0 - Attribution to "STEP Bible" linked to www.STEPBible.org
"""

import html
import json
import re
from pathlib import Path


def clean_html(text: str) -> str:
    """Clean HTML tags and convert to readable text."""
    if not text:
        return ""

    # Convert <BR /> and <br> to newlines
    text = re.sub(r"<[Bb][Rr]\s*/?\s*>", "\n", text)

    # Convert <b>text</b> to *text* (markdown bold)
    text = re.sub(r"<b>(.*?)</b>", r"**\1**", text, flags=re.IGNORECASE)

    # Convert <i>text</i> to _text_ (markdown italic)
    text = re.sub(r"<i>(.*?)</i>", r"_\1_", text, flags=re.IGNORECASE)

    # Extract text from ref tags: <ref='Gen.1.1'>Gen.1:1</ref> -> Gen.1:1
    text = re.sub(r"<ref=['\"].*?['\"]>(.*?)</ref>", r"\1", text)

    # Remove remaining HTML tags
    text = re.sub(r"<[^>]+>", "", text)

    # Fix double underscores used for indentation
    text = text.replace("__", "  ")

    # Unescape HTML entities
    text = html.unescape(text)

    # Clean up extra whitespace
    text = re.sub(r"\n\s*\n", "\n\n", text)
    text = text.strip()

    return text


def parse_stepbible_hebrew(filepath: str) -> dict:
    """Parse STEPBible Hebrew lexicon TSV file."""
    entries = {}

    with open(filepath, "r", encoding="utf-8") as f:
        lines = f.readlines()

    # Find the header line
    header_idx = None
    for i, line in enumerate(lines):
        if line.startswith("eStrong#\t"):
            header_idx = i
            break

    if header_idx is None:
        print("Could not find header line in Hebrew file")
        return entries

    # Parse data lines (after header)
    for line in lines[header_idx + 1 :]:
        line = line.strip()
        if not line or line.startswith("#") or line.startswith("="):
            continue

        parts = line.split("\t")
        if len(parts) < 8:
            continue

        estrong = parts[0].strip()
        # Skip non-standard Strong's numbers (extended ones with letters for disambiguation)
        if not re.match(r"^H\d{4}$", estrong):
            # But still capture if it's a main entry (ends in G or base number)
            dstrong = parts[1].strip()
            if "=" in dstrong:
                # Extract the base Strong's if this is a variant
                base_match = re.search(r"H(\d{4})", estrong)
                if base_match:
                    estrong = f"H{base_match.group(1)}"
                else:
                    continue
            else:
                continue

        hebrew = parts[3].strip() if len(parts) > 3 else ""
        translit = parts[4].strip() if len(parts) > 4 else ""
        morph = parts[5].strip() if len(parts) > 5 else ""
        gloss = parts[6].strip() if len(parts) > 6 else ""
        meaning = parts[7].strip() if len(parts) > 7 else ""

        # Clean the meaning field
        meaning_clean = clean_html(meaning)

        # Only add if we have meaningful data and haven't seen this entry
        if estrong not in entries and (meaning_clean or gloss):
            entries[estrong] = {
                "word": hebrew,
                "translit": translit,
                "morph": morph,
                "gloss": gloss,
                "stepDef": meaning_clean,
            }

    return entries


def parse_stepbible_greek(filepath: str) -> dict:
    """Parse STEPBible Greek lexicon TSV file."""
    entries = {}

    with open(filepath, "r", encoding="utf-8") as f:
        lines = f.readlines()

    # Find data lines - Greek file format is different
    for line in lines:
        line = line.strip()
        if not line:
            continue

        # Look for lines starting with G followed by 4 digits
        if not re.match(r"^G\d{4}\t", line):
            continue

        parts = line.split("\t")
        if len(parts) < 8:
            continue

        estrong = parts[0].strip()
        # Only take base Strong's numbers (G0001, not G0001G)
        if not re.match(r"^G\d{4}$", estrong):
            continue

        # Skip if we already have this entry (first occurrence is usually the main one)
        if estrong in entries:
            continue

        greek = parts[3].strip() if len(parts) > 3 else ""
        translit = parts[4].strip() if len(parts) > 4 else ""
        morph = parts[5].strip() if len(parts) > 5 else ""
        gloss = parts[6].strip() if len(parts) > 6 else ""
        meaning = parts[7].strip() if len(parts) > 7 else ""

        # Clean the meaning field
        meaning_clean = clean_html(meaning)

        if meaning_clean or gloss:
            entries[estrong] = {
                "word": greek,
                "translit": translit,
                "morph": morph,
                "gloss": gloss,
                "stepDef": meaning_clean,
            }

    return entries


def merge_lexicons(original: dict, stepbible: dict) -> dict:
    """Merge STEPBible data into original lexicon."""
    merged = {}

    for key, entry in original.items():
        merged_entry = entry.copy()

        if key in stepbible:
            step_entry = stepbible[key]

            # Add STEPBible-specific fields
            if step_entry.get("gloss"):
                merged_entry["gloss"] = step_entry["gloss"]

            if step_entry.get("morph"):
                merged_entry["morph"] = step_entry["morph"]

            if step_entry.get("stepDef"):
                merged_entry["stepDef"] = step_entry["stepDef"]

            # Use STEPBible transliteration if original is empty
            if not merged_entry.get("translit") and step_entry.get("translit"):
                merged_entry["translit"] = step_entry["translit"]

        merged[key] = merged_entry

    # Add entries that are only in STEPBible
    for key, entry in stepbible.items():
        if key not in merged:
            # Convert STEPBible entry to our format
            merged[key] = {
                "word": entry.get("word", ""),
                "translit": entry.get("translit", ""),
                "pron": "",  # STEPBible doesn't have pronunciation
                "def": entry.get("gloss", ""),
                "fullDef": entry.get("stepDef", ""),
                "kjv": "",
                "gloss": entry.get("gloss", ""),
                "morph": entry.get("morph", ""),
                "stepDef": entry.get("stepDef", ""),
            }

    return merged


def main():
    script_dir = Path(__file__).parent
    public_dir = script_dir.parent / "public" / "data" / "strongs" / "lexicon"

    # Load existing lexicons
    print("Loading existing Hebrew lexicon...")
    with open(public_dir / "hebrew.json", "r", encoding="utf-8") as f:
        hebrew_original = json.load(f)
    print(f"  Loaded {len(hebrew_original)} entries")

    print("Loading existing Greek lexicon...")
    with open(public_dir / "greek.json", "r", encoding="utf-8") as f:
        greek_original = json.load(f)
    print(f"  Loaded {len(greek_original)} entries")

    # Parse STEPBible data
    print("\nParsing STEPBible Hebrew lexicon...")
    stepbible_hebrew = parse_stepbible_hebrew(script_dir / "stepbible_hebrew.txt")
    print(f"  Parsed {len(stepbible_hebrew)} entries")

    print("Parsing STEPBible Greek lexicon...")
    stepbible_greek = parse_stepbible_greek(script_dir / "stepbible_greek.txt")
    print(f"  Parsed {len(stepbible_greek)} entries")

    # Merge lexicons
    print("\nMerging Hebrew lexicons...")
    hebrew_merged = merge_lexicons(hebrew_original, stepbible_hebrew)
    print(f"  Result: {len(hebrew_merged)} entries")

    print("Merging Greek lexicons...")
    greek_merged = merge_lexicons(greek_original, stepbible_greek)
    print(f"  Result: {len(greek_merged)} entries")

    # Count enhancements
    hebrew_enhanced = sum(1 for k in hebrew_original if k in stepbible_hebrew)
    greek_enhanced = sum(1 for k in greek_original if k in stepbible_greek)
    hebrew_new = len(hebrew_merged) - len(hebrew_original)
    greek_new = len(greek_merged) - len(greek_original)

    print(
        f"\nHebrew: {hebrew_enhanced} entries enhanced, {hebrew_new} new entries added"
    )
    print(f"Greek: {greek_enhanced} entries enhanced, {greek_new} new entries added")

    # Save merged lexicons
    print("\nSaving merged Hebrew lexicon...")
    with open(public_dir / "hebrew.json", "w", encoding="utf-8") as f:
        json.dump(hebrew_merged, f, ensure_ascii=False, indent=2)

    print("Saving merged Greek lexicon...")
    with open(public_dir / "greek.json", "w", encoding="utf-8") as f:
        json.dump(greek_merged, f, ensure_ascii=False, indent=2)

    # Show sample entry
    print("\n--- Sample Enhanced Hebrew Entry (H0430 - Elohim) ---")
    if "H0430" in hebrew_merged:
        entry = hebrew_merged["H0430"]
        print(f"Word: {entry.get('word', 'N/A')}")
        print(f"Gloss: {entry.get('gloss', 'N/A')}")
        print(f"Morph: {entry.get('morph', 'N/A')}")
        if entry.get("stepDef"):
            print(f"STEPBible Definition: {entry['stepDef'][:200]}...")

    print("\n--- Sample Enhanced Greek Entry (G0026 - Agape) ---")
    if "G0026" in greek_merged:
        entry = greek_merged["G0026"]
        print(f"Word: {entry.get('word', 'N/A')}")
        print(f"Gloss: {entry.get('gloss', 'N/A')}")
        print(f"Morph: {entry.get('morph', 'N/A')}")
        if entry.get("stepDef"):
            print(f"STEPBible Definition: {entry['stepDef'][:200]}...")

    print("\nDone! Lexicons have been enhanced with STEPBible data.")
    print("Attribution: STEP Bible (www.STEPBible.org) CC BY 4.0")


if __name__ == "__main__":
    main()
