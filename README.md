# PlagiScan: Plagiarism Detector Using String Matching Algorithms

[![Tech Stack](https://img.shields.io/badge/Tech%20Stack-Python%20%7C%20HTML5%20%7C%20CSS3%20%7C%20JavaScript-blue)](https://github.com/)
[![DSA Algorithms](https://img.shields.io/badge/DSA-KMP%20%7C%20Rabin--Karp%20%7C%20Rolling%20Hash%20%7C%20LPS-purple)](https://github.com/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)
[![Build Status](https://img.shields.io/badge/Tests-Passed%20(7%2F7)-emerald)](https://github.com/)

An industry-oriented, high-performance academic integrity engine and algorithm visualizer. This project showcases the practical application of core Data Structures and Algorithms (DSA) including **Knuth-Morris-Pratt (KMP)** prefix matching, **Rabin-Karp rolling hashes**, and **sliding-window text tokenization** to detect textual plagiarism.

Featuring both a high-performance **Python CLI Engine** for automated file batch scans and a **Premium Glassmorphic Web Dashboard** with real-time text-highlight overlays, interactive metrics gauges, and a step-by-step visual trace playground.

---

## 📌 Table of Contents
1. [Project Explanation](#1-project-explanation)
2. [Tech Stack](#2-tech-stack-options)
3. [Project Architecture](#3-project-architecture)
4. [Implementation Plan](#4-implementation-plan)
5. [Folder Structure](#5-folder-structure)
6. [Installation Guide](#6-installation-guide)
7. [How to Run the Project](#7-how-to-run-the-project)
8. [License](#14-license)

---

## 1. Project Explanation

### What is a Plagiarism Detector?
A plagiarism detector is an academic integrity tool that scans a submitted document against a reference database to identify matching text passages, indicating unauthorized copying or lack of citation.

### Problems Solved
- **Verbatim Copying**: Catching copy-paste plagiarism instantly.
- **Patched Copying**: Catching instances where copied text is spliced together with minor wording modifications (paraphrasing/patchwork plagiarism).
- **Manual Grading Fatigue**: Automating the process of scanning essays, research papers, and assignments.

### Educational & Corporate Relevance
- **Colleges & Universities**: Verify student assignment originality.
- **EdTech Platforms**: Automatically scan code submissions and essays.
- **Content Publishers / SEO Platforms**: Ensure online content is unique to avoid search engine index duplication penalties.

### DSA Concepts Demonstrated
- **String Tokenization**: Dividing continuous strings into discrete searchable patterns.
- **Pattern Matching (LPS Tables & Rolling Hashes)**: Implementing state machines and hash functions to search text in linear time $O(N+M)$ instead of brute-force quadratic time $O(N \cdot M)$.
- **Sliding Window Optimization**: Re-evaluating substrings efficiently by caching prior comparative states.

> [!NOTE]
> **Simple Explanation**  
> Think of the detector as a digital highlighter. It breaks a student's homework into sentences, then slides each sentence over an original textbook to see if they line up exactly. Instead of checking every letter one by one (Naive Search), it uses clever shortcuts like mathematical fingerprints (Rabin-Karp) or pattern jumping tables (KMP) to finish the search in milliseconds.

> [!TIP]
> **Technical Explanation**  
> The engine cleans inputs into lowercase normalized tokens and splits them by sentence terminators into a pattern list. For each pattern, the system runs a pattern matching algorithm. The KMP algorithm constructs a Longest Prefix Suffix (LPS) array of the pattern to shift the search pointer in O(1) upon mismatch. The Rabin-Karp algorithm maps characters to integer hashes, updating a sliding window hash using a rolling multiplier. Similarity is computed as: Jaccard-like ratio of matching sentences to total sentences.

### Core Workflow
$$\text{Input Documents} \longrightarrow \text{Text Preprocessing} \longrightarrow \text{String Matching} \longrightarrow \text{Similarity Calculation} \longrightarrow \text{Visual Highlights} \longrightarrow \text{Final Report}$$

---

## 2. Tech Stack 

 Advanced (Python CLI Engine + Premium Web Visualizer) ➔ 
- **Core Logic**: Pure modular Python (`detector.py`) for file reading and CLI runs.
- **Visual Dashboard**: Browser-based HTML5/CSS3/JavaScript single-page app (`src/visualizer/`).
- **Interactive UI**: Glassmorphic dark theme, custom inline textarea overlays highlighting matches, SVG gauges, and animated tape-shifting algorithm simulator.
- **Reason for Selection**: Provides the absolute best student showcase. Reviewers/interviewers can run it locally with zero dependency issues, host it instantly on GitHub Pages, and interactively step through KMP and Rabin-Karp mechanics in real-time.

---

## 3. Project Architecture

### Data Flow Diagram

```
           [Submitted Document]             [Original Source Document]
                    │                                    │
                    ▼                                    ▼
          [Regex Preprocessing]                [Regex Preprocessing]
             - Lowercasing                        - Lowercasing
             - Strip Whitespace                   - Strip Whitespace
             - Clean Punctuation                  - Clean Punctuation
                    │                                    │
                    ▼                                    │
          [Sentence Tokenizer]                           │
             - Split (. ! ?)                             │
             - Ignore short sentences                    ▼
                    │                               [Cleaned Source]
                    ├───────────────────────────────┤ (Continuous String)
                    ▼                               ▼
         ┌─────────────────────────────────────────────────────┐
         │              String Matching Algorithms             │
         ├──────────────────┬──────────────────┬───────────────┤
         │      Naive       │       KMP        │  Rabin-Karp   │
         │     O(N * M)     │     O(N + M)     │   O(N + M)    │
         │ (Brute Sliding)  │   (LPS Table)    │ (Rolling Hash)│
         └──────────────────┴────────┬─────────┴───────────────┘
                                     │
                                     ▼
                      [Compute Plagiarism Percentage]
                          Matched / Total * 100
                                     │
                    ┌────────────────┴────────────────┐
                    ▼                                 ▼
         [Console / JSON Report]            [HTML Highlight Overlay]
            - Match lists                      - Synced scroll areas
            - Performance times                - Animated SVG circular gauge
            - Time complexity matrices         - Step-by-step trace playground
```

### Data Structures & Algorithms Utilized
1. **Arrays/Lists**: Stores sentences, characters, and KMP LPS tables.
2. **Hash Tables (Rolling Hash)**: Rabin-Karp's base-256 rolling hash function computes a numerical signature for strings.
3. **Sliding Window**: Scans text in chunks of pattern length $M$.
4. **Knuth-Morris-Pratt State Machine**: Tracks suffix-to-prefix pointers to skip matching indices.

---

## 4. Implementation Plan

### Phase 1: Setup & Environment
- **What to do**: Establish directory structure, configure `.gitignore` and `requirements.txt`.
- **Why**: Keeps repository clean and organized.
- **Beginner Mistake**: Uploading IDE-specific files (`.vscode/` or `__pycache__/`) to GitHub.

### Phase 2: Document Input Creation
- **What to do**: Create sample source, patched, exact, and original text files under `documents/`.
- **Why**: Provides consistent testing inputs.
- **Beginner Mistake**: Testing with very short inputs (< 10 chars) which leads to trivial matches.

### Phase 3: Text Preprocessing
- **What to do**: Code regex cleanups to lowercase and normalize spaces.
- **Why**: Normalizes text formatting so structural copying is detected even if spaces or punctuation vary.
- **Beginner Mistake**: Over-cleaning, which removes sentence end marks, breaking tokenization.

### Phase 4: Sentence Tokenization
- **What to do**: Split submissions into individual sentences, filtering out trivial phrases (e.g., "in this paper").
- **Why**: Matching raw sentences is standard for text plagiarism; word-level checking produces false positives on standard grammatical phrases.
- **Beginner Mistake**: Splitting sentences naively on spaces instead of punctuation marks.

### Phase 5: Naive String Matching
- **What to do**: Code the brute-force nested-loop character search.
- **Why**: Establishes a baseline algorithm for accuracy and speed testing.
- **Beginner Mistake**: Resetting pointers incorrectly, leading to infinite loops or index errors.

### Phase 6: KMP Algorithm Implementation
- **What to do**: Implement KMP precomputation (`compute_lps`) and KMP search logic.
- **Why**: Optimizes search to linear worst-case time $O(N + M)$.
- **Beginner Mistake**: Writing LPS array index comparisons off-by-one, causing index out of bounds.

### Phase 7: Rabin-Karp Implementation
- **What to do**: Implement modulo hash rolling functions for base-256 digits.
- **Why**: Introduces hashing logic and showcases probabilistic string searches.
- **Beginner Mistake**: Ignoring negative modulos, which leads to index misses, and forgetting character verification upon hash collisions.

### Phase 8: Similarity Score Calculation
- **What to do**: Calculate percentages based on matches and total tokens.
- **Why**: Gives the user a quantitative score of plagiarized text.
- **Beginner Mistake**: Integer division truncation (e.g., `5/8 = 0` in Python 2 or C++ if not cast to float).

### Phase 9: Visual Dashboard and Step-by-Step Simulator
- **What to do**: Develop the HTML/CSS/JS frontend dashboard with a visual sliding window tape animation, KMP LPS highlighter, and Rabin-Karp hash boxes.
- **Why**: Provides a high-fidelity visual interface and algorithm walkthrough.
- **Beginner Mistake**: Using heavy npm dependencies, making local setups complicated for examiners.

### Phase 10: GitHub Upload & Documentation
- **What to do**: Commit structured phases, write the final README, upload verification screenshots, and add repository tags.
- **Why**: Completes proof of work to act as an impressive portfolio piece.

---

## 5. Folder Structure

```
Plagiarism-Detector-String-Matching/
│
├── documents/                  # Sample text files simulating plagiarism
│   ├── source_doc.txt          # Original source content (Reference)
│   ├── plagiarized_exact.txt   # 100% exact copy of source text
│   ├── plagiarized_patched.txt # Copied parts mixed with paraphrasing
│   └── original_doc.txt        # Completely unrelated document (0% match)
│
├── src/                        # Core Application Source Code
│   ├── detector.py             # Python Class implementing Naive, KMP, Rabin-Karp & preprocessing
│   ├── test_detector.py        # Automated PyTest / Unittest suite
│   └── visualizer/             # Web Simulation Dashboard (Pure local frontend)
│       ├── index.html          # Dashboard HTML page
│       ├── style.css           # Modern glassmorphic dark theme style rules
│       └── app.js              # Local JS matching algorithms, synced overlays & simulation animations
│
├── outputs/                    # Auto-generated JSON plagiarism reports
│
├── docs/                       # Theoretical reference documentation
│   └── algorithms.md           # Extensive mathematical analysis of KMP and Rabin-Karp
│
├── README.md                   # Repository details, guide, and portfolio overview
├── requirements.txt            # Python development packages
└── main.py                     # Python CLI runner menu
```

---

## 6. Installation Guide

### Prerequisites
- Python 3.8 or higher installed on your system.
- A modern web browser (Chrome, Firefox, Edge, Safari).

### Quick Setup

1. **Clone the Repository**
   ```bash
   git clone https://github.com/yourusername/Plagiarism-Detector-String-Matching.git
   cd Plagiarism-Detector-String-Matching
   ```

2. **Verify Python Setup**
   Ensure Python is available on your PATH:
   - **Windows**: `python --version`
   - **macOS/Linux**: `python3 --version`

3. **Install Dependencies (Optional, for running automated tests)**
   ```bash
   pip install -r requirements.txt
   ```

---

## 7. How to Run the Project

### Running the Python CLI Engine
Execute the main file to open the interactive command-line interface:
- **Windows**:
  ```powershell
  python main.py
  ```
- **macOS/Linux**:
  ```bash
  python3 main.py
  ```

### Running the Web Visual Dashboard
The web interface runs purely client-side without any backend database or server dependencies.
1. Navigate to the `src/visualizer/` folder.
2. Double-click [index.html](file:///c:/Users/PC/OneDrive/Desktop/DSA-%20Plagiarism%20Detector%20Using%20String%20Matching%20Algorithms/src/visualizer/index.html) to open it in your browser.
3. *Alternative*: Run a local server from the project directory:
   ```bash
   python -m http.server 8000
   ```
   Open `http://localhost:8000/src/visualizer/` in your browser.

## License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Author 👩‍💻

**Shrestha Mukherjee**
