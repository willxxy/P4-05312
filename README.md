# Borrow a Scroll

A browser prototype for readers who lose their place while looking up figures and footnotes in long papers.

Open `index.html` in a browser, or serve the folder with `python3 -m http.server 8000 --bind 127.0.0.1` and visit `http://127.0.0.1:8000`.

1. Scroll to the paragraph with the Figure 1 reference in the abstract.
2. Hold **B** and click **Figure 1** or scroll. Release **B** to return to your starting position.
3. Repeat with footnote 1. On touch, tap **Start borrowing**, then **Return to my place**.

The demo paper is a reader edition of [Ziter et al. (2019)](https://doi.org/10.1073/pnas.1817561116). Figure 1 plots two cooling estimates reported with the original paper’s Figure 3D.
