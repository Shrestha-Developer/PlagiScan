// ==========================================================================
   // PRESET DOCUMENT CONSTANTS
   // ==========================================================================
const PRESETS = {
    patched: {
        source: `Algorithms and data structures are the foundation of computer science. An algorithm is a step-by-step procedure for solving a problem or performing a computation. Data structures, on the other hand, are specialized formats for organizing, processing, and storing data.

To search for a specific word or pattern within a text, programmers use string matching algorithms. The most basic approach is the naive string matching algorithm, which compares the pattern to every substring in the text. While simple to implement, the naive search is inefficient for large texts because it resets its search index and repeats comparisons.

To optimize search times, computer scientists developed Knuth-Morris-Pratt and Rabin-Karp. The Knuth-Morris-Pratt or KMP algorithm analyzes the pattern beforehand to build a prefix table. This table allows KMP to skip redundant character comparisons when a mismatch occurs. The Rabin-Karp algorithm uses rolling hashes to compare the pattern with substrings of the text. By checking hash values instead of matching character-by-character, Rabin-Karp achieves high efficiency on average.`,
        
        submitted: `Algorithms and data structures are the foundation of computer science. We define an algorithm as a systematic set of rules for solving computational problems. Data structures, on the other hand, are specialized formats for organizing, processing, and storing data.

Software engineers implement string search procedures to find words in text documents. The most basic approach is the naive string matching algorithm, which compares the pattern to every substring in the text. It resets the pointer upon mismatch, leading to poor efficiency when dealing with massive data streams.

To optimize search times, computer scientists developed Knuth-Morris-Pratt and Rabin-Karp. The Knuth-Morris-Pratt or KMP algorithm analyzes the pattern beforehand to build a prefix table. By storing prefix indices, KMP bypasses unnecessary matches. The Rabin-Karp algorithm uses rolling hashes to compare the pattern with substrings of the text. By checking hash values instead of matching character-by-character, Rabin-Karp achieves high efficiency on average.`
    },
    exact: {
        source: `Algorithms and data structures are the foundation of computer science. An algorithm is a step-by-step procedure for solving a problem or performing a computation. Data structures, on the other hand, are specialized formats for organizing, processing, and storing data.

To search for a specific word or pattern within a text, programmers use string matching algorithms. The most basic approach is the naive string matching algorithm, which compares the pattern to every substring in the text. While simple to implement, the naive search is inefficient for large texts because it resets its search index and repeats comparisons.`,
        
        submitted: `Algorithms and data structures are the foundation of computer science. An algorithm is a step-by-step procedure for solving a problem or performing a computation. Data structures, on the other hand, are specialized formats for organizing, processing, and storing data.

To search for a specific word or pattern within a text, programmers use string matching algorithms. The most basic approach is the naive string matching algorithm, which compares the pattern to every substring in the text. While simple to implement, the naive search is inefficient for large texts because it resets its search index and repeats comparisons.`
    },
    original: {
        source: `Algorithms and data structures are the foundation of computer science. An algorithm is a step-by-step procedure for solving a problem or performing a computation. Data structures, on the other hand, are specialized formats for organizing, processing, and storing data.`,
        
        submitted: `Machine learning is a subset of artificial intelligence focused on building systems that learn from data. Instead of being explicitly programmed, machine learning models analyze patterns to make predictions or decisions.

Supervised learning involves training a model on a labeled dataset, meaning each training example is paired with an output label. Common tasks include classification, where models predict discrete categories, and regression, where models predict continuous numerical values.

Neural networks are computational models inspired by the structure of the human brain. They consist of interconnected nodes, or neurons, organized in layers. Deep learning refers to neural networks with many hidden layers, which are exceptionally good at processing image, speech, and video data.`
    },
    custom: {
        source: "",
        submitted: ""
    }
};

// ==========================================================================
// STRING MATCHING ENGINE (JAVASCRIPT PORT)
// ==========================================================================
class MatchEngine {
    static cleanText(text) {
        if (!text) return "";
        let clean = text.toLowerCase();
        clean = clean.replace(/[\r\n\t]+/g, ' ');
        clean = clean.replace(/[^a-z0-9\s.!?]/g, '');
        clean = clean.replace(/\s+/g, ' ');
        return clean.trim();
    }

    static tokenizeSentences(text) {
        if (!text) return [];
        const sentences = text.split(/(?<=[.!?])\s+/);
        return sentences.filter(s => {
            const clean = s.strip ? s.strip() : s.trim();
            return clean.length > 12 && clean.split(/\s+/).length >= 3;
        }).map(s => s.trim());
    }

    static naiveSearch(text, pattern) {
        const indices = [];
        const n = text.length;
        const m = pattern.length;
        if (m === 0 || n < m) return indices;

        for (let i = 0; i <= n - m; i++) {
            let match = true;
            for (let j = 0; j < m; j++) {
                if (text[i + j] !== pattern[j]) {
                    match = false;
                    break;
                }
            }
            if (match) indices.push(i);
        }
        return indices;
    }

    static computeLPS(pattern) {
        const m = pattern.length;
        const lps = Array(m).fill(0);
        let len = 0;
        let i = 1;

        while (i < m) {
            if (pattern[i] === pattern[len]) {
                len++;
                lps[i] = len;
                i++;
            } else {
                if (len !== 0) {
                    len = lps[len - 1];
                } else {
                    lps[i] = 0;
                    i++;
                }
            }
        }
        return lps;
    }

    static kmpSearch(text, pattern) {
        const indices = [];
        const n = text.length;
        const m = pattern.length;
        if (m === 0 || n < m) return indices;

        const lps = this.computeLPS(pattern);
        let i = 0; // index for text
        let j = 0; // index for pattern

        while (i < n) {
            if (pattern[j] === text[i]) {
                i++;
                j++;
            }
            if (j === m) {
                indices.push(i - j);
                j = lps[j - 1];
            } else if (i < n && pattern[j] !== text[i]) {
                if (j !== 0) {
                    j = lps[j - 1];
                } else {
                    i++;
                }
            }
        }
        return indices;
    }

    static rabinKarpSearch(text, pattern, prime = 1000000007, base = 256) {
        const indices = [];
        const n = text.length;
        const m = pattern.length;
        if (m === 0 || n < m) return indices;

        let h = 1;
        for (let i = 0; i < m - 1; i++) {
            h = (h * base) % prime;
        }

        let patternHash = 0;
        let textHash = 0;

        for (let i = 0; i < m; i++) {
            patternHash = (base * patternHash + pattern.charCodeAt(i)) % prime;
            textHash = (base * textHash + text.charCodeAt(i)) % prime;
        }

        for (let i = 0; i <= n - m; i++) {
            if (patternHash === textHash) {
                let match = true;
                for (let j = 0; j < m; j++) {
                    if (text[i + j] !== pattern[j]) {
                        match = false;
                        break;
                    }
                }
                if (match) indices.push(i);
            }

            if (i < n - m) {
                textHash = (base * (textHash - text.charCodeAt(i) * h) + text.charCodeAt(i + m)) % prime;
                if (textHash < 0) {
                    textHash = textHash + prime;
                }
            }
        }
        return indices;
    }

    static checkPlagiarism(sourceText, submittedText, algorithm = 'kmp') {
        const startTime = performance.now();
        const cleanedSource = this.cleanText(sourceText);
        const cleanedSubmitted = this.cleanText(submittedText);

        const submittedSentences = this.tokenizeSentences(cleanedSubmitted);
        
        let algoFunc = this.kmpSearch.bind(this);
        if (algorithm === 'naive') algoFunc = this.naiveSearch.bind(this);
        else if (algorithm === 'rabin_karp') algoFunc = this.rabinKarpSearch.bind(this);

        const matchedSentences = [];
        const unmatchedSentences = [];
        let plagiarizedCount = 0;

        submittedSentences.forEach((sentence, idx) => {
            const searchPattern = sentence.replace(/[.!?]+$/, '');
            const matches = algoFunc(cleanedSource, searchPattern);
            if (matches.length > 0) {
                plagiarizedCount++;
                matchedSentences.push({
                    index: idx,
                    text: sentence,
                    matchedAt: matches
                });
            } else {
                unmatchedSentences.push({
                    index: idx,
                    text: sentence
                });
            }
        });

        const totalSentences = submittedSentences.length;
        const similarityPercentage = totalSentences > 0 ? (plagiarizedCount / totalSentences) * 100 : 0;
        const executionTime = performance.now() - startTime;

        return {
            similarityPercentage: parseFloat(similarityPercentage.toFixed(2)),
            plagiarizedCount,
            totalSentences,
            matchedSentences,
            unmatchedSentences,
            algorithm,
            executionTimeMs: executionTime
        };
    }
}

// ==========================================================================
// DOCKING FRONT-END STATE & ELEMENTS
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
    // Inputs
    const sourceTextarea = document.getElementById("source-text");
    const submittedTextarea = document.getElementById("submitted-text");
    const sourceOverlay = document.getElementById("source-overlay");
    const submittedOverlay = document.getElementById("submitted-overlay");
    const presetsSelect = document.getElementById("presets");
    const algoSelect = document.getElementById("algorithm-select");
    const runBtn = document.getElementById("run-btn");
    const resetBtn = document.getElementById("reset-btn");
    
    // Stats & Dashboard
    const resultsCard = document.getElementById("results-card");
    const similarityScoreText = document.getElementById("similarity-score");
    const scoreGauge = document.getElementById("score-gauge");
    const plagiarismStatus = document.getElementById("plagiarism-status");
    
    const statTime = document.getElementById("stat-time");
    const statTotal = document.getElementById("stat-total");
    const statFlagged = document.getElementById("stat-flagged");
    const statAlgo = document.getElementById("stat-algo");
    
    const barNaive = document.getElementById("bar-naive");
    const barRK = document.getElementById("bar-rk");
    const barKMP = document.getElementById("bar-kmp");
    const barNaiveVal = document.getElementById("bar-naive-val");
    const barRKVal = document.getElementById("bar-rk-val");
    const barKMPVal = document.getElementById("bar-kmp-val");
    
    const matchedListContainer = document.getElementById("matched-list-container");
    const sourceWords = document.getElementById("source-words");
    const submittedWords = document.getElementById("submitted-words");

    // Star animation backdrop helper
    createBackgroundStars();

    // Word counters
    function updateWordCount(textarea, label) {
        const text = textarea.value.trim();
        const words = text ? text.split(/\s+/).length : 0;
        label.textContent = `${words} word${words !== 1 ? 's' : ''}`;
    }

    sourceTextarea.addEventListener("input", () => {
        updateWordCount(sourceTextarea, sourceWords);
        clearHighlights();
    });
    submittedTextarea.addEventListener("input", () => {
        updateWordCount(submittedTextarea, submittedWords);
        clearHighlights();
    });

    // Preset selection loading
    presetsSelect.addEventListener("change", (e) => {
        const val = e.target.value;
        sourceTextarea.value = PRESETS[val].source;
        submittedTextarea.value = PRESETS[val].submitted;
        updateWordCount(sourceTextarea, sourceWords);
        updateWordCount(submittedTextarea, submittedWords);
        clearHighlights();
    });

    // Initialize with Patched preset
    presetsSelect.value = "patched";
    presetsSelect.dispatchEvent(new Event("change"));

    // Sync scrolling of textarea and highlight overlays
    function syncScroll(textarea, overlay) {
        overlay.scrollTop = textarea.scrollTop;
        overlay.scrollLeft = textarea.scrollLeft;
    }

    sourceTextarea.addEventListener("scroll", () => syncScroll(sourceTextarea, sourceOverlay));
    submittedTextarea.addEventListener("scroll", () => syncScroll(submittedTextarea, submittedOverlay));

    // Reset Analysis
    resetBtn.addEventListener("click", () => {
        resultsCard.classList.add("hidden");
        clearHighlights();
    });

    function clearHighlights() {
        sourceOverlay.innerHTML = "";
        submittedOverlay.innerHTML = "";
    }

    // Run Plagiarism Detection
    runBtn.addEventListener("click", () => {
        const srcText = sourceTextarea.value;
        const subText = submittedTextarea.value;

        if (!srcText.trim() || !subText.trim()) {
            alert("Please provide both source reference text and submitted document text.");
            return;
        }

        const algo = algoSelect.value;
        
        // Show loading state on button
        const btnText = runBtn.querySelector(".btn-text");
        const btnLoader = runBtn.querySelector(".btn-loader");
        btnText.textContent = "Analyzing...";
        btnLoader.classList.remove("hidden");
        runBtn.disabled = true;

        setTimeout(() => {
            const report = MatchEngine.checkPlagiarism(srcText, subText, algo);
            renderDashboard(report, srcText, subText);
            
            // Restore button state
            btnText.textContent = "Analyze Documents";
            btnLoader.classList.add("hidden");
            runBtn.disabled = false;
        }, 300);
    });

    // Render Dashboard & Graphical Output
    function renderDashboard(report, srcText, subText) {
        resultsCard.classList.remove("hidden");
        resultsCard.scrollIntoView({ behavior: 'smooth' });

        // Update basic counts
        statTotal.textContent = report.totalSentences;
        statFlagged.textContent = report.plagiarizedCount;
        statTime.textContent = `${report.executionTimeMs.toFixed(3)} ms`;
        statAlgo.textContent = report.algorithm.toUpperCase();

        // Update Circular Gauge
        const score = report.similarityPercentage;
        similarityScoreText.textContent = `${score}%`;
        
        // Dashoffset logic: dasharray is 251.2 (circumference of r=40 circle: 2 * PI * 40).
        // 0% match = offset of 251.2
        // 100% match = offset of 0
        const strokeOffset = 251.2 - (251.2 * score) / 100;
        scoreGauge.style.strokeDashoffset = strokeOffset;

        // Change gauge color based on danger thresholds
        if (score < 15) {
            scoreGauge.style.stroke = "var(--accent-green)";
            plagiarismStatus.textContent = "Low Match";
            plagiarismStatus.style.color = "var(--accent-green)";
        } else if (score < 50) {
            scoreGauge.style.stroke = "var(--accent-yellow)";
            plagiarismStatus.textContent = "Moderate";
            plagiarismStatus.style.color = "var(--accent-yellow)";
        } else {
            scoreGauge.style.stroke = "var(--accent-red)";
            plagiarismStatus.textContent = "High Plagiarism";
            plagiarismStatus.style.color = "var(--accent-red)";
        }

        // Highlight text in overlays
        highlightOverlays(report, srcText, subText);

        // Populate matched list container
        matchedListContainer.innerHTML = "";
        if (report.matchedSentences.length === 0) {
            matchedListContainer.innerHTML = `
                <div class="log-entry system-log">No plagiarized sentences found. Good job!</div>
            `;
        } else {
            report.matchedSentences.forEach((match, idx) => {
                const item = document.createElement("div");
                item.className = "matched-sentence-item";
                item.innerHTML = `
                    <div class="match-item-meta">
                        <span>Sentence #${match.index + 1}</span>
                        <span>Matched at character indices: [${match.matchedAt.join(", ")}]</span>
                    </div>
                    <div class="match-item-text">"${match.text}"</div>
                `;
                matchedListContainer.appendChild(item);
            });
        }

        // Run benchmark speeds comparison for chart
        runChartBenchmark(srcText, subText);
    }

    // Overlay Highlighting Logic
    // Injects <mark> tags inside identical clean texts, preserving spacing so it lines up with textarea
    function highlightOverlays(report, srcText, subText) {
        // Build map of matched sentences
        const matchedPhrases = report.matchedSentences.map(m => m.text.replace(/[.!?]+$/, ''));
        
        // Highlight submitted document
        let highlightedSubHtml = escapeHtml(subText);
        matchedPhrases.forEach(phrase => {
            // Find matched patterns case-insensitively, escaping regex boundaries
            const escaped = phrase.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
            const regex = new RegExp(`(${escaped})`, 'gi');
            highlightedSubHtml = highlightedSubHtml.replace(regex, '<span class="plagiarized-text-highlight">$1</span>');
        });
        submittedOverlay.innerHTML = highlightedSubHtml;

        // Highlight source document (showing where matching fragments are positioned)
        let highlightedSrcHtml = escapeHtml(srcText);
        matchedPhrases.forEach(phrase => {
            const escaped = phrase.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
            const regex = new RegExp(`(${escaped})`, 'gi');
            highlightedSrcHtml = highlightedSrcHtml.replace(regex, '<span class="plagiarized-text-highlight">$1</span>');
        });
        sourceOverlay.innerHTML = highlightedSrcHtml;
        
        // Sync scroll views
        syncScroll(sourceTextarea, sourceOverlay);
        syncScroll(submittedTextarea, submittedOverlay);
    }

    function escapeHtml(text) {
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Benchmark comparison animation for horizontal bars
    function runChartBenchmark(srcText, subText) {
        const cleanedSrc = MatchEngine.cleanText(srcText);
        const cleanedSub = MatchEngine.cleanText(subText);
        const subSentences = MatchEngine.tokenizeSentences(cleanedSub);

        // Run multiple iterations of match algorithms to obtain stable speed averages
        const algorithms = ['naive', 'rabin_karp', 'kmp'];
        const times = {};
        const iterations = 50;

        algorithms.forEach(algo => {
            let algoFunc = MatchEngine.kmpSearch.bind(MatchEngine);
            if (algo === 'naive') algoFunc = MatchEngine.naiveSearch.bind(MatchEngine);
            else if (algo === 'rabin_karp') algoFunc = MatchEngine.rabinKarpSearch.bind(MatchEngine);

            const start = performance.now();
            for (let i = 0; i < iterations; i++) {
                subSentences.forEach(s => {
                    const searchPattern = s.replace(/[.!?]+$/, '');
                    algoFunc(cleanedSrc, searchPattern);
                });
            }
            times[algo] = (performance.now() - start) / iterations;
        });

        // Set visual graph bars
        // Find max time to map widths proportionally to 100%
        const maxTime = Math.max(times.naive, times.rabin_karp, times.kmp, 0.0001);

        const wNaive = (times.naive / maxTime) * 100;
        const wRK = (times.rabin_karp / maxTime) * 100;
        const wKMP = (times.kmp / maxTime) * 100;

        barNaive.style.width = `${wNaive}%`;
        barRK.style.width = `${wRK}%`;
        barKMP.style.width = `${wKMP}%`;

        barNaiveVal.textContent = `${times.naive.toFixed(4)} ms`;
        barRKVal.textContent = `${times.rabin_karp.toFixed(4)} ms`;
        barKMPVal.textContent = `${times.kmp.toFixed(4)} ms`;
    }

    // Star background animator
    function createBackgroundStars() {
        const container = document.querySelector(".stars-container");
        for (let i = 0; i < 50; i++) {
            const star = document.createElement("div");
            star.style.position = "absolute";
            star.style.width = `${Math.random() * 2 + 1}px`;
            star.style.height = star.style.width;
            star.style.background = "#fff";
            star.style.top = `${Math.random() * 100}%`;
            star.style.left = `${Math.random() * 100}%`;
            star.style.opacity = Math.random() * 0.5;
            star.style.borderRadius = "50%";
            container.appendChild(star);
        }
    }

    // ==========================================================================
    // ALGORITHM PLAYGROUND VISUAL SIMULATOR (STEP-BY-STEP)
    // ==========================================================================
    const visTextEl = document.getElementById("vis-text");
    const visPatternEl = document.getElementById("vis-pattern");
    const visInitBtn = document.getElementById("vis-init-btn");
    const visPlayBtn = document.getElementById("vis-play-btn");
    const visStepBtn = document.getElementById("vis-step-btn");
    const visResetBtn = document.getElementById("vis-reset-btn");
    const textTapeContainer = document.getElementById("text-tape");
    const patternTapeContainer = document.getElementById("pattern-tape");
    const visLogs = document.getElementById("vis-logs-container");
    const visTabs = document.querySelectorAll(".visualizer-tab");
    
    const kmpTableCard = document.getElementById("kmp-table-card");
    const rkHashCard = document.getElementById("rk-hash-card");
    const lpsContainer = document.getElementById("lps-table-container");
    const hashPatternVal = document.getElementById("hash-pattern-val");
    const hashWindowVal = document.getElementById("hash-window-val");
    const hashFormulaText = document.getElementById("hash-formula-text");

    let currentSimAlgo = "kmp"; // "kmp" or "rk"
    let simState = null;
    let playInterval = null;

    // Switch Visualizer Tabs
    visTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            visTabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            currentSimAlgo = tab.dataset.algo;
            
            if (currentSimAlgo === "kmp") {
                kmpTableCard.classList.remove("hidden");
                rkHashCard.classList.add("hidden");
            } else {
                kmpTableCard.classList.add("hidden");
                rkHashCard.classList.remove("hidden");
            }
            resetSimulation();
        });
    });

    visInitBtn.addEventListener("click", () => initializeSimulation());
    visStepBtn.addEventListener("click", () => stepSimulation());
    visPlayBtn.addEventListener("click", () => togglePlaySimulation());
    visResetBtn.addEventListener("click", () => resetSimulation());

    // Reset Simulation values
    function resetSimulation() {
        stopPlay();
        simState = null;
        textTapeContainer.innerHTML = "";
        patternTapeContainer.innerHTML = "";
        lpsContainer.innerHTML = "";
        hashPatternVal.textContent = "-";
        hashWindowVal.textContent = "-";
        hashFormulaText.textContent = "Press Initialize to compute hashes.";
        visLogs.innerHTML = `<div class="log-entry system-log">Simulation reset. Press 'Initialize' to start.</div>`;
        
        visPlayBtn.disabled = true;
        visPlayBtn.textContent = "Play";
        visStepBtn.disabled = true;
        visInitBtn.disabled = false;
    }

    function stopPlay() {
        if (playInterval) {
            clearInterval(playInterval);
            playInterval = null;
        }
    }

    function togglePlaySimulation() {
        if (playInterval) {
            stopPlay();
            visPlayBtn.textContent = "Play";
        } else {
            visPlayBtn.textContent = "Pause";
            playInterval = setInterval(() => {
                if (simState && !simState.finished) {
                    stepSimulation();
                } else {
                    stopPlay();
                    visPlayBtn.textContent = "Play";
                    visPlayBtn.disabled = true;
                }
            }, 600); // Step interval speed
        }
    }

    // Initialize state
    function initializeSimulation() {
        const text = visTextEl.value.trim();
        const pattern = visPatternEl.value.trim();

        if (!text || !pattern) {
            alert("Please enter a valid text and pattern to visualize.");
            return;
        }

        if (pattern.length > text.length) {
            alert("Pattern length cannot be larger than text length.");
            return;
        }

        stopPlay();
        visLogs.innerHTML = "";
        addLog("Initializing String Matching simulation...", "system-log");

        if (currentSimAlgo === "kmp") {
            const lps = MatchEngine.computeLPS(pattern);
            renderLpsTable(pattern, lps);
            
            simState = {
                text,
                pattern,
                lps,
                i: 0, // text pointer
                j: 0, // pattern pointer
                finished: false,
                matchesFound: [],
                stepsRun: 0,
                lpsHighlightIndex: -1
            };
            addLog(`KMP: Longest Prefix Suffix (LPS) table precomputed for '${pattern}'.`, "system-log");
        } else {
            // Rabin-Karp setup
            const prime = 101; // Small prime for readable demonstration
            const base = 10;   // Base 10 for simplicity in representation (digit hashing) or 256
            
            // Compute pattern hash
            let patternHash = 0;
            let h = 1;
            for (let k = 0; k < pattern.length - 1; k++) {
                h = (h * base) % prime;
            }
            
            for (let k = 0; k < pattern.length; k++) {
                patternHash = (base * patternHash + pattern.charCodeAt(k)) % prime;
            }

            simState = {
                text,
                pattern,
                prime,
                base,
                h,
                patternHash,
                textHash: -1, // Will compute in first step
                windowIndex: 0,
                charCheckIndex: -1, // Internal loop for character check
                finished: false,
                matchesFound: [],
                stepsRun: 0,
                firstHashCompute: true
            };
            hashPatternVal.textContent = patternHash;
            addLog(`Rabin-Karp: Searching using prime modulus Q=${prime}, base d=${base}. Pattern hash: ${patternHash}.`, "system-log");
        }

        renderTape(simState);
        
        visPlayBtn.disabled = false;
        visPlayBtn.textContent = "Play";
        visStepBtn.disabled = false;
        visInitBtn.disabled = true;
    }

    // Step state execution
    function stepSimulation() {
        if (!simState || simState.finished) return;

        simState.stepsRun++;
        
        if (currentSimAlgo === "kmp") {
            runKmpStep();
        } else {
            runRabinKarpStep();
        }

        renderTape(simState);
    }

    // KMP State Step Logic
    function runKmpStep() {
        const { text, pattern, lps } = simState;
        let { i, j } = simState;

        // Reset highlights
        simState.lpsHighlightIndex = -1;

        if (i >= text.length) {
            simState.finished = true;
            addLog(`Search complete! Matches found at indices: [${simState.matchesFound.join(", ")}]`, "system-log");
            visStepBtn.disabled = true;
            visPlayBtn.disabled = true;
            stopPlay();
            visPlayBtn.textContent = "Play";
            return;
        }

        addLog(`Comparing Text T[${i}] ('${text[i]}') and Pattern P[${j}] ('${pattern[j]}')`, "system-log");

        if (pattern[j] === text[i]) {
            addLog(`Match found! Incrementing pointers: i = ${i + 1}, j = ${j + 1}`, "match-log");
            i++;
            j++;
            
            if (j === pattern.length) {
                const matchIndex = i - j;
                simState.matchesFound.push(matchIndex);
                addLog(`★★ PATTERN MATCH FOUND at Text index ${matchIndex}! ★★`, "match-log");
                
                // Jump pointer using prefix table
                j = lps[j - 1];
                simState.lpsHighlightIndex = j;
                addLog(`KMP Jump: Pattern pointer j reset to LPS[${pattern.length - 1}] = ${j}`, "shift-log");
            }
        } else {
            addLog(`Character mismatch: '${text[i]}' ≠ '${pattern[j]}'`, "mismatch-log");
            
            if (j !== 0) {
                j = lps[j - 1];
                simState.lpsHighlightIndex = j;
                addLog(`Mismatch shift: Resetting pattern pointer j to LPS[${j}] = ${lps[j]}`, "shift-log");
                // We don't increment i, KMP stays at the same text index next step
            } else {
                i++;
                addLog(`Pattern pointer is 0. Shifting text pointer i to ${i}`, "shift-log");
            }
        }

        simState.i = i;
        simState.j = j;
        
        // Highlight LPS table index
        updateLpsHighlight(simState.lpsHighlightIndex);
    }

    // Rabin Karp State Step Logic
    function runRabinKarpStep() {
        const { text, pattern, prime, base, h, patternHash } = simState;
        let { windowIndex, textHash, charCheckIndex, firstHashCompute } = simState;
        const m = pattern.length;
        const n = text.length;

        if (windowIndex > n - m) {
            simState.finished = true;
            addLog(`Search complete! Matches found at indices: [${simState.matchesFound.join(", ")}]`, "system-log");
            visStepBtn.disabled = true;
            visPlayBtn.disabled = true;
            stopPlay();
            visPlayBtn.textContent = "Play";
            return;
        }

        // Case 1: Compute initial hash of first window
        if (firstHashCompute) {
            textHash = 0;
            for (let k = 0; k < m; k++) {
                textHash = (base * textHash + text.charCodeAt(k)) % prime;
            }
            simState.textHash = textHash;
            simState.firstHashCompute = false;
            hashWindowVal.textContent = textHash;
            addLog(`Computed initial text window hash for T[0..${m-1}] ('${text.substring(0, m)}'): Hash = ${textHash}`, "system-log");
            hashFormulaText.textContent = `TextHash = sum(T[k] * ${base}^(m-1-k)) % ${prime} = ${textHash}`;
            return;
        }

        // Case 2: Handshake collision checking (character-by-character check)
        if (textHash === patternHash && charCheckIndex < m) {
            if (charCheckIndex === -1) {
                addLog(`Hashes match (${textHash} == ${patternHash})! Initiating character comparison check...`, "match-log");
                charCheckIndex = 0;
                simState.charCheckIndex = charCheckIndex;
                return;
            }

            const tChar = text[windowIndex + charCheckIndex];
            const pChar = pattern[charCheckIndex];
            
            addLog(`Verifying character: T[${windowIndex + charCheckIndex}] ('${tChar}') == P[${charCheckIndex}] ('${pChar}')`, "system-log");
            
            if (tChar === pChar) {
                addLog(`✓ Character matches.`, "match-log");
                charCheckIndex++;
                simState.charCheckIndex = charCheckIndex;
                
                // Matched entire pattern
                if (charCheckIndex === m) {
                    simState.matchesFound.push(windowIndex);
                    addLog(`★★ PATTERN MATCH FOUND at index ${windowIndex}! ★★`, "match-log");
                    simState.charCheckIndex = -1; // reset character checking
                    advanceWindow();
                }
            } else {
                addLog(`✗ Character mismatch at pattern index ${charCheckIndex}. Spurious Hash Collision!`, "mismatch-log");
                simState.charCheckIndex = -1;
                advanceWindow();
            }
            return;
        }

        // Case 3: Just shift the window (rolling hash recalculation)
        advanceWindow();

        function advanceWindow() {
            if (windowIndex < n - m) {
                const prevChar = text[windowIndex];
                const nextChar = text[windowIndex + m];
                
                // Rolling hash calculation
                const oldHash = textHash;
                textHash = (base * (textHash - prevChar.charCodeAt(0) * h) + nextChar.charCodeAt(0)) % prime;
                if (textHash < 0) {
                    textHash = textHash + prime;
                }
                
                windowIndex++;
                simState.windowIndex = windowIndex;
                simState.textHash = textHash;
                simState.charCheckIndex = -1; // reset
                hashWindowVal.textContent = textHash;
                
                addLog(`Sliding window to index ${windowIndex} ('${text.substring(windowIndex, windowIndex + m)}').`, "shift-log");
                addLog(`Rolling Hash: H_new = (${base} * (${oldHash} - '${prevChar}'*${h}) + '${nextChar}') % ${prime} = ${textHash}`, "shift-log");
                hashFormulaText.textContent = `H = (${base} * (${oldHash} - ${prevChar.charCodeAt(0)}*${h}) + ${nextChar.charCodeAt(0)}) % ${prime} = ${textHash}`;
            } else {
                // Out of windows
                windowIndex++;
                simState.windowIndex = windowIndex;
            }
        }
    }

    // Render char boxes tapes
    function renderTape(state) {
        textTapeContainer.innerHTML = "";
        patternTapeContainer.innerHTML = "";

        const text = state.text;
        const pattern = state.pattern;

        // Render Text tape
        for (let idx = 0; idx < text.length; idx++) {
            const charBox = document.createElement("div");
            charBox.className = "char-box";
            charBox.textContent = text[idx];

            if (currentSimAlgo === "kmp") {
                const { i, j } = state;
                const matchOffset = i - j;
                
                // Color code scanning window
                if (idx >= matchOffset && idx < matchOffset + pattern.length) {
                    const relativeIdx = idx - matchOffset;
                    if (idx < i) {
                        charBox.classList.add("matching");
                    } else if (idx === i) {
                        // Current comparison character
                        if (text[i] === pattern[j]) {
                            charBox.classList.add("matching");
                        } else {
                            charBox.classList.add("mismatch");
                        }
                    } else {
                        charBox.classList.add("scanning");
                    }
                }
            } else {
                // Rabin Karp tape colors
                const { windowIndex, charCheckIndex } = state;
                const inWindow = idx >= windowIndex && idx < windowIndex + pattern.length;

                if (inWindow) {
                    const relativeIdx = idx - windowIndex;
                    if (charCheckIndex !== -1) {
                        // Handshake active checks
                        if (relativeIdx < charCheckIndex) {
                            charBox.classList.add("matching");
                        } else if (relativeIdx === charCheckIndex) {
                            if (text[idx] === pattern[charCheckIndex]) {
                                charBox.classList.add("matching");
                            } else {
                                charBox.classList.add("mismatch");
                            }
                        } else {
                            charBox.classList.add("scanning");
                        }
                    } else {
                        // Scanning window
                        charBox.classList.add("scanning");
                    }
                }
            }

            textTapeContainer.appendChild(charBox);
        }

        // Render Pattern tape
        let offset = 0;
        if (currentSimAlgo === "kmp") {
            offset = state.i - state.j;
        } else {
            offset = state.windowIndex;
        }

        // Render prefix offset spacer boxes
        for (let o = 0; o < offset; o++) {
            const emptyBox = document.createElement("div");
            emptyBox.className = "char-box offset-pad";
            patternTapeContainer.appendChild(emptyBox);
        }

        // Render pattern characters
        for (let idx = 0; idx < pattern.length; idx++) {
            const charBox = document.createElement("div");
            charBox.className = "char-box";
            charBox.textContent = pattern[idx];

            if (currentSimAlgo === "kmp") {
                const { j } = state;
                if (idx < j) {
                    charBox.classList.add("matching");
                } else if (idx === j) {
                    if (state.text[state.i] === pattern[j]) {
                        charBox.classList.add("matching");
                    } else {
                        charBox.classList.add("mismatch");
                    }
                } else {
                    charBox.classList.add("scanning");
                }
            } else {
                // Rabin Karp pattern tape
                const { charCheckIndex } = state;
                if (charCheckIndex !== -1) {
                    if (idx < charCheckIndex) {
                        charBox.classList.add("matching");
                    } else if (idx === charCheckIndex) {
                        if (state.text[state.windowIndex + idx] === pattern[idx]) {
                            charBox.classList.add("matching");
                        } else {
                            charBox.classList.add("mismatch");
                        }
                    } else {
                        charBox.classList.add("scanning");
                    }
                } else {
                    charBox.classList.add("scanning");
                }
            }

            patternTapeContainer.appendChild(charBox);
        }
    }

    // Render precomputed KMP LPS array layout
    function renderLpsTable(pattern, lps) {
        lpsContainer.innerHTML = "";
        for (let idx = 0; idx < pattern.length; idx++) {
            const col = document.createElement("div");
            col.className = "lps-column";
            col.dataset.index = idx;
            col.innerHTML = `
                <div class="lps-header-box">${pattern[idx]}</div>
                <div class="lps-val-box">${lps[idx]}</div>
            `;
            lpsContainer.appendChild(col);
        }
    }

    function updateLpsHighlight(highlightIdx) {
        const columns = lpsContainer.querySelectorAll(".lps-column");
        columns.forEach((col, idx) => {
            if (idx === highlightIdx) {
                col.classList.add("highlight-lps");
            } else {
                col.classList.remove("highlight-lps");
            }
        });
    }

    // Logging message console
    function addLog(message, className) {
        const entry = document.createElement("div");
        entry.className = `log-entry ${className || ""}`;
        entry.textContent = `[Step #${simState ? simState.stepsRun : 0}] ${message}`;
        visLogs.appendChild(entry);
        visLogs.scrollTop = visLogs.scrollHeight;
    }
});