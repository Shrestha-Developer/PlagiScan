import os
import json
import sys
import time
from src.detector import PlagiarismDetector

# Terminal colors using ANSI sequences
RESET = "\033[0m"
BOLD = "\033[1m"
RED = "\033[91m"
GREEN = "\033[92m"
YELLOW = "\033[93m"
BLUE = "\033[94m"
CYAN = "\033[96m"
MAGENTA = "\033[95m"

def print_header():
    print(f"\n{CYAN}{BOLD}=" * 65)
    print(f"   🔍  PLAGIARISM DETECTOR - DSA STRING MATCHING ENGINE  🔍   ")
    print(f"=" * 65 + f"{RESET}")
    print(f"Implementations: {YELLOW}Knuth-Morris-Pratt (KMP){RESET} | {YELLOW}Rabin-Karp{RESET} | {YELLOW}Naive Brute-Force{RESET}\n")

def get_status_color(percentage):
    if percentage < 15:
        return GREEN
    elif percentage < 50:
        return YELLOW
    else:
        return RED

def save_report(report_data, source_path, submitted_path):
    os.makedirs("outputs", exist_ok=True)
    report_filename = f"outputs/report_{int(os.path.getmtime(submitted_path))}.json"
    
    clean_report = {
        "source_file": source_path,
        "submitted_file": submitted_path,
        "algorithm": report_data["algorithm_used"],
        "plagiarism_percentage": report_data["similarity_percentage"],
        "total_sentences": report_data["total_sentences_count"],
        "plagiarized_sentences": report_data["plagiarized_sentences_count"],
        "execution_time_ms": report_data["execution_time_ms"],
        "matched_segments": [s["text"] for s in report_data["matched_sentences"]]
    }
    
    with open(report_filename, "w") as f:
        json.dump(clean_report, f, indent=4)
    return report_filename

def run_comparison():
    detector = PlagiarismDetector()
    
    # Prompt for source file
    default_source = "documents/source_doc.txt"
    source_input = input(f"Enter path to source (original) file [Default: {default_source}]: ").strip()
    source_path = source_input if source_input else default_source
    
    # Prompt for submitted file
    default_sub = "documents/plagiarized_patched.txt"
    sub_input = input(f"Enter path to submitted file [Default: {default_sub}]: ").strip()
    submitted_path = sub_input if sub_input else default_sub
    
    if not os.path.exists(source_path) or not os.path.exists(submitted_path):
        print(f"\n{RED}{BOLD}Error: One or both files do not exist!{RESET}")
        print(f"Please check the file paths: '{source_path}', '{submitted_path}'")
        return

    # Choose algorithm
    print(f"\n{BOLD}Select String Matching Algorithm:{RESET}")
    print(f"1. Knuth-Morris-Pratt (KMP) - {GREEN}O(N + M) [Highly Efficient]{RESET}")
    print(f"2. Rabin-Karp (Rolling Hash) - {GREEN}O(N + M) [Average Case]{RESET}")
    print(f"3. Naive Brute-Force - {RED}O(N * M) [Inefficient for large documents]{RESET}")
    
    choice = input("Enter choice (1-3) [Default: 1]: ").strip()
    algorithm = 'kmp'
    if choice == '2':
        algorithm = 'rabin_karp'
    elif choice == '3':
        algorithm = 'naive'

    # Read files
    try:
        with open(source_path, 'r', encoding='utf-8') as f:
            source_text = f.read()
        with open(submitted_path, 'r', encoding='utf-8') as f:
            submitted_text = f.read()
    except Exception as e:
        print(f"\n{RED}Error reading files: {e}{RESET}")
        return

    print(f"\n{BLUE}Analyzing documents, please wait...{RESET}")
    report = detector.check_plagiarism(source_text, submitted_text, algorithm)
    
    # Output results
    percentage = report["similarity_percentage"]
    color = get_status_color(percentage)
    
    print(f"\n{BOLD}{CYAN}--- ANALYSIS REPORT ---{RESET}")
    print(f"Source Document:    {source_path}")
    print(f"Submitted Document: {submitted_path}")
    print(f"Algorithm Used:     {YELLOW}{report['algorithm_used'].upper()}{RESET}")
    print(f"Processing Time:    {GREEN}{report['execution_time_ms']:.4f} ms{RESET}")
    print(f"Total Sentences:    {report['total_sentences_count']}")
    print(f"Matched Sentences:  {report['plagiarized_sentences_count']}")
    print(f"Plagiarism Score:   {color}{BOLD}{percentage}%{RESET}")
    
    # Display Status Message
    if percentage < 15:
        print(f"Status:             {GREEN}{BOLD}LOW SIMILARITY - Document is likely original.{RESET}")
    elif percentage < 50:
        print(f"Status:             {YELLOW}{BOLD}MODERATE SIMILARITY - Potential patched plagiarism detected.{RESET}")
    else:
        print(f"Status:             {RED}{BOLD}HIGH SIMILARITY - Heavy verbatim copying detected!{RESET}")
        
    # Highlight matched content
    if percentage > 0:
        print(f"\n{BOLD}{MAGENTA}Matched/Plagiarized Sentences:{RESET}")
        for idx, match in enumerate(report["matched_sentences"]):
            print(f"  {idx + 1}. {RED}\"{match['text']}\"{RESET} (Matched in Source)")
            
    # Save option
    save_opt = input(f"\nSave report to outputs/ directory? (y/n) [Default: y]: ").strip().lower()
    if save_opt != 'n':
        rep_file = save_report(report, source_path, submitted_path)
        print(f"{GREEN}✓ Report saved successfully to: {BOLD}{rep_file}{RESET}")

def run_performance_benchmark():
    detector = PlagiarismDetector()
    print_header()
    print(f"{BOLD}{BLUE}--- ALGORITHM PERFORMANCE BENCHMARK ---{RESET}")
    print("This runs the same plagiarism check across all 3 algorithms to compare speeds.\n")
    
    default_source = "documents/source_doc.txt"
    source_input = input(f"Enter path to source file [Default: {default_source}]: ").strip()
    source_path = source_input if source_input else default_source
    
    default_sub = "documents/plagiarized_exact.txt"
    sub_input = input(f"Enter path to submitted file [Default: {default_sub}]: ").strip()
    submitted_path = sub_input if sub_input else default_sub
    
    if not os.path.exists(source_path) or not os.path.exists(submitted_path):
        print(f"\n{RED}Error: Files do not exist.{RESET}")
        return
        
    try:
        with open(source_path, 'r', encoding='utf-8') as f:
            source_text = f.read()
        with open(submitted_path, 'r', encoding='utf-8') as f:
            submitted_text = f.read()
    except Exception as e:
        print(f"\n{RED}Error reading files: {e}{RESET}")
        return

    print(f"\nRunning comparisons (averaging multiple iterations for high accuracy)...")
    
    algorithms = ['naive', 'kmp', 'rabin_karp']
    times = {}
    
    # Pre-clean texts to run just the matching logic directly in comparison
    cleaned_source = detector.clean_text(source_text)
    cleaned_submitted = detector.clean_text(submitted_text)
    submitted_sentences = detector.tokenize_sentences(cleaned_submitted)
    
    for algo in algorithms:
        # Map algorithm identifier to class method
        algo_func = detector.kmp_search
        if algo == 'naive':
            algo_func = detector.naive_search
        elif algo == 'rabin_karp':
            algo_func = detector.rabin_karp_search
            
        start = time.perf_counter()
        # Run 5 iterations to average out CPU noise
        iterations = 10
        for _ in range(iterations):
            for sentence in submitted_sentences:
                search_pattern = sentence.rstrip('.!?')
                algo_func(cleaned_source, search_pattern)
        end = time.perf_counter()
        
        times[algo] = ((end - start) * 1000.0) / iterations

    # Print comparative table
    print(f"\n{BOLD}{CYAN}+---------------------+--------------------+--------------------+")
    print(f"| Algorithm           | Avg Execution Time | Theoretical Time   |")
    print(f"+---------------------+--------------------+--------------------+")
    print(f"| Naive Brute-Force   | {times['naive']:14.4f} ms | O(N * M)           |")
    print(f"| Rabin-Karp (Hash)   | {times['rabin_karp']:14.4f} ms | O(N + M) [Avg]     |")
    print(f"| KMP (Prefix Table)  | {times['kmp']:14.4f} ms | O(N + M) [Worst]   |")
    print(f"+---------------------+--------------------+--------------------+{RESET}")
    print(f"\n{YELLOW}DSA Takeaway:{RESET} KMP and Rabin-Karp skip redundant comparisons. In KMP, the prefix lookup helps jump pointers efficiently, whereas Rabin-Karp performs rolling hash checks in constant time. The naive algorithm resets its text index constantly, rendering it slower on larger checks.")

def run_pattern_playground():
    detector = PlagiarismDetector()
    print_header()
    print(f"{BOLD}{BLUE}--- DYNAMIC STRING SEARCH PLAYGROUND ---{RESET}")
    print("Test pattern matching algorithms on custom strings.\n")
    
    text = input("Enter text string: ").strip()
    pattern = input("Enter pattern to search for: ").strip()
    
    if not text or not pattern:
        print(f"{RED}Error: Text and pattern cannot be empty!{RESET}")
        return
        
    print(f"\nRunning KMP, Rabin-Karp, and Naive matching...")
    
    lps = detector.compute_lps(pattern)
    print(f"\n{MAGENTA}KMP Prefix Table (LPS Array) for '{pattern}':{RESET} {lps}")
    
    kmp_results = detector.kmp_search(text, pattern)
    rk_results = detector.rabin_karp_search(text, pattern)
    naive_results = detector.naive_search(text, pattern)
    
    print(f"\n{CYAN}Matches Found:{RESET}")
    print(f"  Naive Matches (indices):      {naive_results}")
    print(f"  KMP Matches (indices):        {kmp_results}")
    print(f"  Rabin-Karp Matches (indices): {rk_results}")
    
    if kmp_results:
        # Visualize matches in string
        visualized = text
        offset = 0
        for idx in kmp_results:
            highlighted = f"{RED}{BOLD}{text[idx:idx+len(pattern)]}{RESET}"
            visualized = visualized[:idx+offset] + highlighted + visualized[idx+offset+len(pattern):]
            offset += len(highlighted) - len(pattern)
        print(f"\n{BOLD}Highlighted Text:{RESET}\n{visualized}")
    else:
        print(f"\n{YELLOW}No exact matches found.{RESET}")

def main():
    # Fix Windows console color compatibility
    if sys.platform.startswith('win'):
        os.system('color')
        
    while True:
        print_header()
        print(f"{BOLD}Main Menu:{RESET}")
        print("1. Compare Two Documents (Plagiarism Check)")
        print("2. Run Algorithm Speed Benchmark")
        print("3. String Match Playground (Dynamic Input)")
        print("4. Exit")
        
        choice = input("\nEnter choice (1-4): ").strip()
        
        if choice == '1':
            run_comparison()
        elif choice == '2':
            run_performance_benchmark()
        elif choice == '3':
            run_pattern_playground()
        elif choice == '4':
            print(f"\n{GREEN}Thank you for using the DSA Plagiarism Detector! Good luck with your GitHub presentation.{RESET}\n")
            break
        else:
            print(f"\n{RED}Invalid choice! Please choose between 1 and 4.{RESET}")
            
        input(f"\n{BLUE}Press Enter to return to the Main Menu...{RESET}")
        # Clear screen behavior for clean console look
        os.system('cls' if os.name == 'nt' else 'clear')

if __name__ == "__main__":
    main()