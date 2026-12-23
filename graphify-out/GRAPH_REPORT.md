# Graph Report - PascalsTriangle  (2026-12-23)

## Corpus Check
- 3 files · ~1,873 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 59 nodes · 103 edges · 7 communities (4 shown, 3 thin omitted)
- Extraction: 86% EXTRACTED · 14% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- DOM References & State
- HTML Structure & Controls
- Tile Layout & Hover Highlight
- Triangle Animation Pipeline
- Project Documentation Concepts
- Binomial Coefficient Math
- Row Input Validation

## God Nodes (most connected - your core abstractions)
1. `buildTriangle()` - 16 edges
2. `Rebuild Triangle Form (#rows-form)` - 8 edges
3. `Initial Triangle Form (#initial-form)` - 7 edges
4. `setHoveredCell()` - 6 edges
5. `clearHoveredCell()` - 5 edges
6. `revealRow()` - 5 edges
7. `Pascal's Triangle Page (index.html)` - 4 edges
8. `Animation Speed Control (.speed-control)` - 4 edges
9. `Triangle Stage & Container (.triangle-stage / #triangle)` - 4 edges
10. `Pascal's Triangle Visualizer` - 4 edges

## Surprising Connections (you probably didn't know these)
- `Animation Playback & Speed Control` --conceptually_related_to--> `Rebuild Triangle Form (#rows-form)`  [INFERRED]
  README.md → index.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Row-Form Control Panels (.row-form)** — index_speed_control, index_initial_form, index_rows_form [EXTRACTED 1.00]
- **Pascal's Triangle Visualizer Core Design Principles** — readme_binomial_coefficient, readme_input_validation, readme_animation_control, readme_responsive_scaling [EXTRACTED 1.00]
- **Interactive Pascal's Triangle UI Controls and Stage** — index_initial_form, index_rows_form, index_speed_control, index_triangle [INFERRED 0.85]

## Communities (7 total, 3 thin omitted)

### Community 0 - "DOM References & State"
Cohesion: 0.13
Nodes (14): cells, displacedCells, hoveredParents, initialError, initialForm, initialInput, rowsError, rowsForm (+6 more)

### Community 1 - "HTML Structure & Controls"
Cohesion: 0.28
Nodes (11): Initial Form Error Alert (#initial-error), Initial Triangle Form (#initial-form), Initial Rows Input (#initial-rows), Pascal's Triangle Page (index.html), Rebuild Rows Input (#rows), Rebuild Form Error Alert (#rows-error), Rebuild Triangle Form (#rows-form), Animation Speed Slider (#speed) (+3 more)

### Community 2 - "Tile Layout & Hover Highlight"
Cohesion: 0.20
Nodes (11): applyCellPreview(), applyNeighborDisplacement(), clearHoveredCell(), createTriangle(), getCellFontSize(), isHoverableCell(), markCellRevealed(), resizeTriangle() (+3 more)

### Community 3 - "Triangle Animation Pipeline"
Cohesion: 0.27
Nodes (11): buildTriangle(), createFallingNumber(), createPlus(), getCell(), getOperandFontSize(), getOperandOffset(), getSpeed(), isCurrentAnimation() (+3 more)

## Knowledge Gaps
- **1 isolated node(s):** `Iterative Binomial Coefficient Calculation`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 17 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Rebuild Triangle Form (#rows-form)` connect `HTML Structure & Controls` to `Project Documentation Concepts`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `Rebuild Triangle Form (#rows-form)` (e.g. with `Initial Triangle Form (#initial-form)` and `Custom Accessible Form Validation Pattern`) actually correct?**
  _`Rebuild Triangle Form (#rows-form)` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Iterative Binomial Coefficient Calculation` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DOM References & State` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `Animation Playback & Speed Control` connect `Project Documentation Concepts` to `HTML Structure & Controls`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `Initial Triangle Form (#initial-form)` (e.g. with `Custom Accessible Form Validation Pattern` and `Rebuild Triangle Form (#rows-form)`) actually correct?**
  _`Initial Triangle Form (#initial-form)` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Why does `buildTriangle()` connect `Triangle Animation Pipeline` to `DOM References & State`, `Tile Layout & Hover Highlight`, `Binomial Coefficient Math`, `Row Input Validation`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._