# Graph Report - PascalsTriangle  (2026-12-23)

## Corpus Check
- 3 files · ~2,563 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 60 nodes · 109 edges · 8 communities (5 shown, 3 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.82)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- DOM References & State
- Tile Hover & Displacement
- Triangle Animation Pipeline
- HTML Structure & Controls
- Project Documentation Concepts
- Triangle Scale & Layout
- Binomial Coefficient Math
- Row Input Validation

## God Nodes (most connected - your core abstractions)
1. `buildTriangle()` - 16 edges
2. `setHoveredCell()` - 8 edges
3. `Pascal's Triangle HTML Document (index.html)` - 8 edges
4. `clearHoveredCell()` - 6 edges
5. `Triangle Display Stage (.triangle-stage / #triangle)` - 6 edges
6. `Client Script Include (script.js)` - 6 edges
7. `revealRow()` - 5 edges
8. `Rebuild Triangle Row Form (#rows-form / #rows / #rows-error)` - 5 edges
9. `Pascal's Triangle Visualizer` - 4 edges
10. `createTriangle()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `Animation Playback & Speed Control` --conceptually_related_to--> `Rebuild Triangle Row Form (#rows-form / #rows / #rows-error)`  [INFERRED]
  README.md → index.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Pascal's Triangle Visualizer Core Design Principles** — readme_binomial_coefficient, readme_input_validation, readme_animation_control, readme_responsive_scaling [EXTRACTED 1.00]
- **Row-Form Interactive UI Controls (.row-form)** — index_speed_control, index_initial_form, index_rows_form [EXTRACTED 1.00]
- **Two-Phase Triangle Generation UI Flow** — index_initial_form, index_triangle_stage, index_row_scale, index_rows_form [INFERRED 0.85]

## Communities (8 total, 3 thin omitted)

### Community 0 - "DOM References & State"
Cohesion: 0.12
Nodes (15): cells, displacedCells, hoveredParents, initialError, initialForm, initialInput, rowScale, rowsError (+7 more)

### Community 1 - "Tile Hover & Displacement"
Cohesion: 0.22
Nodes (11): applyCellPreview(), applyNeighborDisplacement(), clearHoveredCell(), getCellFontSize(), getHoverScaleForCell(), isHoverableCell(), markCellRevealed(), restoreCellPreview() (+3 more)

### Community 2 - "Triangle Animation Pipeline"
Cohesion: 0.27
Nodes (11): buildTriangle(), createFallingNumber(), createPlus(), getCell(), getOperandFontSize(), getOperandOffset(), getSpeed(), isCurrentAnimation() (+3 more)

### Community 3 - "HTML Structure & Controls"
Cohesion: 0.50
Nodes (9): GitHub Repository Link (#github-link -> Mah1rKhan/Pascal-s-Triangle), Initial Triangle Row Form (#initial-form / #initial-rows / #initial-error), Pascal's Triangle HTML Document (index.html), Triangle Row Scale Aside (#row-scale), Rebuild Triangle Row Form (#rows-form / #rows / #rows-error), Client Script Include (script.js), Animation Speed Control (.speed-control / #speed / #speed-value), Stylesheet Link (style.css) (+1 more)

### Community 5 - "Triangle Scale & Layout"
Cohesion: 0.50
Nodes (4): createTriangle(), getScaleStep(), renderRowScale(), resizeTriangle()

## Knowledge Gaps
- **3 isolated node(s):** `Iterative Binomial Coefficient Calculation`, `Stylesheet Link (style.css)`, `GitHub Repository Link (#github-link -> Mah1rKhan/Pascal-s-Triangle)`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 20 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `buildTriangle()` connect `Triangle Animation Pipeline` to `DOM References & State`, `Tile Hover & Displacement`, `Triangle Scale & Layout`, `Binomial Coefficient Math`, `Row Input Validation`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `Triangle Display Stage (.triangle-stage / #triangle)` (e.g. with `Initial Triangle Row Form (#initial-form / #initial-rows / #initial-error)` and `Triangle Row Scale Aside (#row-scale)`) actually correct?**
  _`Triangle Display Stage (.triangle-stage / #triangle)` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Iterative Binomial Coefficient Calculation`, `Stylesheet Link (style.css)`, `GitHub Repository Link (#github-link -> Mah1rKhan/Pascal-s-Triangle)` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DOM References & State` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Why does `Rebuild Triangle Row Form (#rows-form / #rows / #rows-error)` connect `HTML Structure & Controls` to `Project Documentation Concepts`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Why does `Animation Playback & Speed Control` connect `Project Documentation Concepts` to `HTML Structure & Controls`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._