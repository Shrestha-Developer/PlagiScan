# Core String Matching Algorithms Reference Guide

This document covers the theoretical details, mathematical formulas, time/space complexity analysis, and pointer trace mechanics of the three string matching algorithms implemented in the Plagiarism Detector: **Naive Brute-Force**, **Knuth-Morris-Pratt (KMP)**, and **Rabin-Karp (Rolling Hash)**.

---

## 1. Naive (Brute-Force) String Matching

### Theoretical Overview
The Naive algorithm is the simplest approach to string matching. It operates by aligning the pattern at the first character of the text and comparing characters from left to right. If a mismatch occurs, the pattern is shifted by exactly one position to the right, and character comparisons start over from the beginning of the pattern.

### Pointer Mechanics (The Backtracking Problem)
If text is $T$ of length $N$ and pattern is $P$ of length $M$, the algorithm scans indices $i$ in $T$ and $j$ in $P$. When $T[i + j] \neq P[j]$, the search index $i$ is incremented to $i+1$, and $j$ is reset to $0$.

```
Text:    A A B A C A A D A
Pattern: A A D
Step 1:  A A B  (Mismatch at index j=2: 'B' != 'D')
Step 2:    A B A (Mismatch at index j=1: 'B' != 'A')
Step 3:      B A C (Mismatch at index j=0: 'B' != 'A')
```
This frequent backtracking of the text pointer results in repetitive, redundant operations.

### Complexity Analysis
- **Time Complexity**:
  - **Best Case**: $\Omega(N)$ when the first character of the pattern is not present in the text at all, leading to simple single character checks.
  - **Worst Case**: $O(N \cdot M)$ occurs when the text and pattern contain identical repeating characters (e.g., $T =$ `"AAAAAAAAAB"`, $P =$ `"AAAB"`). The algorithm compares all $M$ characters only to mismatch at the end, shifting by 1 each time.
- **Space Complexity**: $\Theta(1)$ auxiliary space as it requires no additional data structures.

---

## 2. Knuth-Morris-Pratt (KMP) Algorithm

### Theoretical Overview
The KMP algorithm achieves linear-time matching by avoiding redundant character checks. When a character mismatch occurs, KMP leverages the structure of the pattern itself to determine where to resume matching. It bypasses indices in the text that are guaranteed not to match, keeping the text pointer $i$ moving strictly forward.

### The Longest Prefix Suffix (LPS) Array
The cornerstone of KMP is the **LPS table** (also called the prefix table). For a pattern $P$ of length $M$, the LPS array of size $M$ is defined as:
- `lps[i]` = the length of the longest proper prefix of $P[0..i]$ that is also a suffix of $P[0..i]$.
*A proper prefix is a prefix that is not equal to the entire string.*

#### Mathematical Example of LPS Creation
Let pattern $P =$ `"abacaba"`

1. `P[0] = "a"`: Proper prefixes: `{}`, Suffixes: `{"a"}`. No overlap. `lps[0] = 0`.
2. `P[0..1] = "ab"`: Prefixes: `{"a"}`. Suffixes: `{"b"}`. `lps[1] = 0`.
3. `P[0..2] = "aba"`: Prefixes: `{"a", "ab"}`. Suffixes: `{"a", "ba"}`. Common proper prefix/suffix is `"a"` (len 1). `lps[2] = 1`.
4. `P[0..3] = "abac"`: Prefixes: `{"a", "ab", "aba"}`. Suffixes: `{"c", "ac", "bac"}`. `lps[3] = 0`.
5. `P[0..4] = "abaca"`: Prefixes: `{"a", "ab", ...}`. Suffixes: `{"a", "ca", ...}`. Common proper is `"a"` (len 1). `lps[4] = 1`.
6. `P[0..5] = "abacab"`: Common proper prefix/suffix is `"ab"` (length 2). `lps[5] = 2`.
7. `P[0..6] = "abacaba"`: Common proper prefix/suffix is `"aba"` (length 3). `lps[6] = 3`.

```
Index:    0   1   2   3   4   5   6
Pattern:  a   b   a   c   a   b   a
LPS:      0   0   1   0   1   2   3
```

### Search Logic with LPS
During search:
- If `T[i] == P[j]`, increment both `i` and `j`.
- If `j == M` (match found), record match at `i - j`, and set `j = lps[j - 1]`.
- If `T[i] != P[j]`:
  - If `j != 0`, update `j = lps[j - 1]`. The text pointer `i` does not backtrack.
  - If `j == 0`, increment `i` by 1.

```
Text:    a  b  a  c  a  b  {d}  r  a  b  a  c  a  b  a
Pattern: a  b  a  c  a  b   a
Pointer:                    ^
Mismatch at index j=6 ('d' != 'a'). 
j is reset to LPS[5] = 2.
Next check compares Text T[6] ('d') directly against Pattern P[2] ('a'), skipping 'b' and 'a' checks!
```

### Complexity Analysis
- **Time Complexity**:
  - **Preprocessing**: $\Theta(M)$ to compute the LPS array.
  - **Matching**: $\Theta(N)$ as the text pointer `i` never backtracks.
  - **Total Complexity**: $O(N + M)$ in all cases.
- **Space Complexity**: $\Theta(M)$ to store the LPS array.

---

## 3. Rabin-Karp (Rolling Hash) Algorithm

### Theoretical Overview
The Rabin-Karp algorithm uses hashing to identify pattern occurrences. Instead of checking character-by-character at every index, it computes a hash value for the pattern and for each sliding window of length $M$ in the text.
- If the hash values are different, the pattern cannot match that window, so we slide to the next index.
- If the hash values are equal, a potential match is found. Because different strings can produce identical hashes (called a **hash collision**), the algorithm performs a character-by-character comparison to verify the match.

### Rolling Hash Mathematics
Computing a hash from scratch for every window takes $O(M)$ time, resulting in an $O(N \cdot M)$ overall speed. Rabin-Karp avoids this by using a **rolling hash**, which computes the hash of the next window from the current window in $O(1)$ time.

Let characters be digits in a base-$d$ number system (e.g., $d = 256$ for ASCII characters). The hash of a window $T[i..i+M-1]$ is calculated using a prime modulus $q$:

$$H(T[i..i+M-1]) = \left( d^{M-1}T[i] + d^{M-2}T[i+1] + \dots + d^0T[i+M-1] \right) \pmod q$$

To slide the window to the right and get the hash of $T[i+1..i+M]$, we:
1. Subtract the leading character: $H - d^{M-1}T[i]$.
2. Multiply by base: $(H - d^{M-1}T[i]) \times d$.
3. Add the trailing character: $( (H - d^{M-1}T[i]) \times d ) + T[i+M]$.
4. Apply the modulus $q$.

$$H_{new} = \left( d \times (H_{old} - T[i] \times h) + T[i+M] \right) \pmod q$$

Where $h = d^{M-1} \pmod q$ is a precomputed constant.

### Collision Handling
A collision occurs when $H(Text Window) == H(Pattern)$ but the actual strings are different (e.g., hash of `"car"` equals hash of `"bus"` under a weak modulus). We resolve this by performing a nested loop character verification only when hashes match:
```python
if pattern_hash == text_hash:
    if text[i : i+M] == pattern:
        # Match confirmed
```
Choosing a very large prime number for $q$ (e.g., $10^9 + 7$) reduces the probability of collisions to near-zero.

### Complexity Analysis
- **Time Complexity**:
  - **Best & Average Case**: $O(N + M)$ when hash collisions are rare.
  - **Worst Case**: $O(N \cdot M)$ occurs if the prime $q$ is chosen poorly, resulting in hash collisions at almost every position, forcing the algorithm to fall back to character comparisons at every shift.
- **Space Complexity**: $O(1)$ auxiliary space since hashes are stored in simple integer variables.

---

## 4. Comparison Summary Matrix

| Metric | Naive Brute-Force | Knuth-Morris-Pratt (KMP) | Rabin-Karp |
| :--- | :--- | :--- | :--- |
| **Preprocessing Time** | None | $O(M)$ | $O(M)$ |
| **Matching Time (Best)**| $O(N)$ | $O(N)$ | $O(N)$ |
| **Matching Time (Avg)** | $O(N)$ | $O(N + M)$ | $O(N + M)$ |
| **Matching Time (Worst)**| $O(N \cdot M)$ | $O(N + M)$ | $O(N \cdot M)$ |
| **Auxiliary Space** | $O(1)$ | $O(M)$ | $O(1)$ |
| **Primary Advantage** | Simplest to write. | Linear-time worst-case. | Fast average case. Multi-pattern search friendly. |
| **Key Limitation** | Backtracks text index. | Needs extra space for table. | Vulnerable to hash collisions. |