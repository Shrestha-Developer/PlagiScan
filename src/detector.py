import re
import time

class PlagiarismDetector:
    """
    An industry-grade String Matching and Plagiarism Detection engine.
    Implements Naive, KMP, and Rabin-Karp algorithms with sentence tokenization
    and similarity metric calculations.
    """
    
    def __init__(self):
        pass
        
    def clean_text(self, text: str) -> str:
        """
        Cleans input text by converting it to lowercase, removing special punctuation,
        and collapsing multiple spaces into a single space.
        
        Args:
            text (str): The raw input text document.
            
        Returns:
            str: Preprocessed clean text.
        """
        if not text:
            return ""
        # Convert to lowercase
        text = text.lower()
        # Replace newlines/tabs with space
        text = re.sub(r'[\r\n\t]+', ' ', text)
        # Remove special characters except sentence delimiters (. ! ?) and alphanumeric characters
        text = re.sub(r'[^a-z0-9\s.!?]', '', text)
        # Normalize whitespace (replace multiple spaces with a single space)
        text = re.sub(r'\s+', ' ', text)
        return text.strip()

    def tokenize_sentences(self, text: str) -> list:
        """
        Tokenizes text into individual sentences based on standard punctuation (. ! ?).
        Skips extremely short sentences to prevent false positives.
        
        Args:
            text (str): Preprocessed text.
            
        Returns:
            list: List of cleaned sentences (strings).
        """
        if not text:
            return []
        
        # Split by periods, exclamation marks, and question marks
        sentences = re.split(r'(?<=[.!?])\s+', text)
        
        cleaned_sentences = []
        for s in sentences:
            s_clean = s.strip()
            # Skip empty sentences or sentences with fewer than 3 words (or 12 characters)
            # to avoid matching trivial phrases like "on the other", "to search for", etc.
            if len(s_clean) > 12 and len(s_clean.split()) >= 3:
                cleaned_sentences.append(s_clean)
                
        return cleaned_sentences

    def naive_search(self, text: str, pattern: str) -> list:
        """
        Performs a brute-force pattern search in the text.
        
        Complexity:
            Time: O(N * M) where N = len(text), M = len(pattern)
            Space: O(1) auxiliary
            
        Args:
            text (str): The text to search within.
            pattern (str): The pattern to search for.
            
        Returns:
            list: List of starting indices where the pattern is found.
        """
        n = len(text)
        m = len(pattern)
        indices = []
        
        if m == 0 or n < m:
            return indices
            
        for i in range(n - m + 1):
            match = True
            for j in range(m):
                if text[i + j] != pattern[j]:
                    match = False
                    break
            if match:
                indices.append(i)
                
        return indices

    def compute_lps(self, pattern: str) -> list:
        """
        Precomputes the Longest Prefix Suffix (LPS) table for the KMP algorithm.
        lps[i] stores the length of the longest proper prefix of pattern[0..i]
        which is also a suffix of pattern[0..i].
        
        Complexity:
            Time: O(M) where M = len(pattern)
            Space: O(M)
        """
        m = len(pattern)
        lps = [0] * m
        length = 0  # Length of the previous longest prefix suffix
        i = 1
        
        while i < m:
            if pattern[i] == pattern[length]:
                length += 1
                lps[i] = length
                i += 1
            else:
                if length != 0:
                    length = lps[length - 1]
                    # Note: We do not increment i here, we re-evaluate with the updated length
                else:
                    lps[i] = 0
                    i += 1
        return lps

    def kmp_search(self, text: str, pattern: str) -> list:
        """
        Performs a Knuth-Morris-Pratt pattern search using the precomputed LPS table.
        
        Complexity:
            Time: O(N + M) where N = len(text), M = len(pattern)
            Space: O(M) for the LPS table
            
        Args:
            text (str): The text to search within.
            pattern (str): The pattern to search for.
            
        Returns:
            list: List of starting indices where the pattern is found.
        """
        n = len(text)
        m = len(pattern)
        indices = []
        
        if m == 0 or n < m:
            return indices
            
        lps = self.compute_lps(pattern)
        
        i = 0  # Index for text
        j = 0  # Index for pattern
        
        while i < n:
            if pattern[j] == text[i]:
                i += 1
                j += 1
                
            if j == m:
                indices.append(i - j)
                j = lps[j - 1]
            elif i < n and pattern[j] != text[i]:
                # Mismatch after j matches
                if j != 0:
                    j = lps[j - 1]
                else:
                    i += 1
                    
        return indices

    def rabin_karp_search(self, text: str, pattern: str, prime: int = 1000000007, base: int = 256) -> list:
        """
        Performs a Rabin-Karp pattern search using a rolling hash.
        
        Complexity:
            Time: O(N + M) average and best case, O(N * M) worst case (with heavy hash collisions)
            Space: O(1) auxiliary
            
        Args:
            text (str): The text to search within.
            pattern (str): The pattern to search for.
            prime (int): Modulus prime number to prevent overflow and reduce collisions.
            base (int): Base (usually characters set size, e.g., 256 for ASCII).
            
        Returns:
            list: List of starting indices where the pattern is found.
        """
        n = len(text)
        m = len(pattern)
        indices = []
        
        if m == 0 or n < m:
            return indices
            
        # h = (base ** (m - 1)) % prime
        h = 1
        for _ in range(m - 1):
            h = (h * base) % prime
            
        pattern_hash = 0
        text_hash = 0
        
        # Calculate initial hash values of pattern and first window of text
        for i in range(m):
            pattern_hash = (base * pattern_hash + ord(pattern[i])) % prime
            text_hash = (base * text_hash + ord(text[i])) % prime
            
        # Slide pattern over text one by one
        for i in range(n - m + 1):
            # Check if hash values match
            if pattern_hash == text_hash:
                # Collision check: verify characters
                match = True
                for j in range(m):
                    if text[i + j] != pattern[j]:
                        match = False
                        break
                if match:
                    indices.append(i)
                    
            # Calculate hash value for the next window of text
            if i < n - m:
                # Remove leading character, add trailing character
                text_hash = (base * (text_hash - ord(text[i]) * h) + ord(text[i + m])) % prime
                
                # Make text_hash positive if it becomes negative
                if text_hash < 0:
                    text_hash = text_hash + prime
                    
        return indices

    def check_plagiarism(self, source_text: str, submitted_text: str, algorithm: str = 'kmp') -> dict:
        """
        Analyzes the submitted document against the source document.
        Tokenizes the submitted document into sentences, and searches for each sentence
        in the source document using the selected string matching algorithm.
        
        Args:
            source_text (str): Reference original text.
            submitted_text (str): Text to check for plagiarism.
            algorithm (str): 'naive', 'kmp', or 'rabin_karp'.
            
        Returns:
            dict: Structured plagiarism analysis report.
        """
        start_time = time.perf_counter()
        
        # Preprocess texts
        cleaned_source = self.clean_text(source_text)
        cleaned_submitted = self.clean_text(submitted_text)
        
        # Sentence Tokenization
        submitted_sentences = self.tokenize_sentences(cleaned_submitted)
        
        matched_sentences = []
        unmatched_sentences = []
        plagiarized_count = 0
        
        # Map algorithm identifier to class method
        algo_func = self.kmp_search
        if algorithm == 'naive':
            algo_func = self.naive_search
        elif algorithm == 'rabin_karp':
            algo_func = self.rabin_karp_search
            
        # Search each sentence in the source text
        for idx, sentence in enumerate(submitted_sentences):
            # Strip trailing punctuation for searching since clean_text keeps sentence structure
            search_pattern = sentence.rstrip('.!?')
            
            # Perform string matching
            matches = algo_func(cleaned_source, search_pattern)
            
            if len(matches) > 0:
                plagiarized_count += 1
                matched_sentences.append({
                    "index": idx,
                    "text": sentence,
                    "matched_at": list(matches)
                })
            else:
                unmatched_sentences.append({
                    "index": idx,
                    "text": sentence
                })
                
        total_sentences = len(submitted_sentences)
        similarity_percentage = 0.0
        if total_sentences > 0:
            similarity_percentage = (plagiarized_count / total_sentences) * 100.0
            
        execution_time_ms = (time.perf_counter() - start_time) * 1000.0
        
        return {
            "similarity_percentage": round(similarity_percentage, 2),
            "plagiarized_sentences_count": plagiarized_count,
            "total_sentences_count": total_sentences,
            "matched_sentences": matched_sentences,
            "unmatched_sentences": unmatched_sentences,
            "algorithm_used": algorithm,
            "execution_time_ms": round(execution_time_ms, 4)
        }