# Graph Report - PascalsTriangle  (2026-12-23)

## Corpus Check
- 2 files · ~3,023 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 80 nodes · 143 edges · 11 communities (8 shown, 3 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- DOM Refs & Global State
- HTML Document Shell & Navigation
- Tile Hover Highlight & Displacement
- Row Animation & Falling Numbers
- Triangle Layout & Left Row Scale
- Speed Slider Markup Controls
- Project Architecture & README Concepts
- Animation Speed Stepping
- Dark & Light Theme Toggle
- Pascal Binomial Math
- Form Submission & Row Validation

## God Nodes (most connected - your core abstractions)
1. `buildTriangle()` - 16 edges
2. `Pascal's Triangle HTML Page (index.html)` - 9 edges
3. `setHoveredCell()` - 8 edges
4. `clearHoveredCell()` - 6 edges
5. `Triangle Stage Container (.triangle-stage / #triangle)` - 6 edges
6. `Animation Speed Control (.speed-control)` - 6 edges
7. `Rebuild Row Input Form (#rows-form, #rows, #rows-error)` - 6 edges
8. `applyCellPreview()` - 5 edges
9. `revealRow()` - 5 edges
10. `Initial Row Input Form (#initial-form, #initial-rows, #initial-error)` - 5 edges

## Surprising Connections (you probably didn't know these)
- `Animation Playback & Speed Control` --conceptually_related_to--> `Rebuild Row Input Form (#rows-form, #rows, #rows-error)`  [INFERRED]
  README.md → index.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Pascal's Triangle Visualizer Core Design Principles** — readme_binomial_coefficient, readme_input_validation, readme_animation_control, readme_responsive_scaling [EXTRACTED 1.00]
- **Pascal's Triangle Interactive Build and Animation Flow** — index_initial_form, index_rows_form, index_triangle_stage, index_row_scale, index_speed_control [INFERRED 0.85]
- **Animation Speed Control Widget Elements** — index_speed_control, index_speed_value, index_speed_slider, index_speed_decrease_btn, index_speed_increase_btn [EXTRACTED 1.00]

## Communities (11 total, 3 thin omitted)

### Community 0 - "DOM Refs & Global State"
Cohesion: 0.10
Nodes (18): cells, displacedCells, hoveredParents, initialError, initialForm, initialInput, rowScale, rowsError (+10 more)

### Community 1 - "HTML Document Shell & Navigation"
Cohesion: 0.30
Nodes (12): Custom Accessible Integer Row Validation, GitHub Repository Link (#github-link), GitHub Repository Mah1rKhan/Pascal-s-Triangle, Initial Row Input Form (#initial-form, #initial-rows, #initial-error), Pascal's Triangle HTML Page (index.html), Triangle Row Scale Aside (#row-scale), Rebuild Row Input Form (#rows-form, #rows, #rows-error), Application Script Tag (script.js) (+4 more)

### Community 2 - "Tile Hover Highlight & Displacement"
Cohesion: 0.24
Nodes (10): applyCellPreview(), applyNeighborDisplacement(), finishEdgeCell(), getCellFontSize(), getCellValue(), getHoverScaleForCell(), isHoverableCell(), markCellRevealed() (+2 more)

### Community 3 - "Row Animation & Falling Numbers"
Cohesion: 0.36
Nodes (9): buildTriangle(), createFallingNumber(), createPlus(), getCell(), getOperandFontSize(), getOperandOffset(), isCurrentAnimation(), revealRow() (+1 more)

### Community 4 - "Triangle Layout & Left Row Scale"
Cohesion: 0.29
Nodes (8): buildScaleMark(), clearHoveredCell(), createTriangle(), getScaleStep(), renderRowScale(), resizeTriangle(), restoreCellPreview(), syncScaleActiveRow()

### Community 5 - "Speed Slider Markup Controls"
Cohesion: 0.70
Nodes (5): Animation Speed Control (.speed-control), Decrease Speed Button (#speed-decrease), Increase Speed Button (#speed-increase), Animation Speed Range Input (#speed), Animation Speed Output (#speed-value)

### Community 7 - "Animation Speed Stepping"
Cohesion: 0.83
Nodes (4): getSpeed(), stepSpeed(), tick(), updateSpeed()

### Community 8 - "Dark & Light Theme Toggle"
Cohesion: 0.67
Nodes (3): applyTheme(), initTheme(), toggleTheme()

## Knowledge Gaps
- **2 isolated node(s):** `Iterative Binomial Coefficient Calculation`, `GitHub Repository Mah1rKhan/Pascal-s-Triangle`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 23 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Pascal's Triangle HTML Page (index.html)` connect `HTML Document Shell & Navigation` to `Speed Slider Markup Controls`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `Triangle Stage Container (.triangle-stage / #triangle)` (e.g. with `Initial Row Input Form (#initial-form, #initial-rows, #initial-error)` and `Triangle Row Scale Aside (#row-scale)`) actually correct?**
  _`Triangle Stage Container (.triangle-stage / #triangle)` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Iterative Binomial Coefficient Calculation`, `GitHub Repository Mah1rKhan/Pascal-s-Triangle` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DOM Refs & Global State` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `Rebuild Row Input Form (#rows-form, #rows, #rows-error)` connect `HTML Document Shell & Navigation` to `Project Architecture & README Concepts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Why does `Animation Speed Control (.speed-control)` connect `Speed Slider Markup Controls` to `HTML Document Shell & Navigation`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._