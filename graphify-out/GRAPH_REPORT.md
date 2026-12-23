# Graph Report - PascalsTriangle  (2026-12-23)

## Corpus Check
- Corpus is ~2,253 words - fits in a single context window. You may not need a graph.

## Summary
- 67 nodes · 118 edges · 12 communities (10 shown, 2 thin omitted)
- Extraction: 86% EXTRACTED · 14% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Triangle Animation Pipeline
- Triangle Scale & Layout
- Binomial Coefficient Math
- Row Reveal & Timing
- Tile Hover & Displacement
- Tile Value & Font Sizing
- DOM References & State
- Page & Stage Structure
- Project Documentation Concepts
- Rebuild Triangle Form
- Initial Triangle Form
- Speed Control UI

## God Nodes (most connected - your core abstractions)
1. `buildTriangle()` - 16 edges
2. `Rebuild Row Input Form (#rows-form)` - 8 edges
3. `setHoveredCell()` - 7 edges
4. `Pascal's Triangle Web Page (index.html)` - 7 edges
5. `Initial Row Input Form (#initial-form)` - 7 edges
6. `clearHoveredCell()` - 6 edges
7. `Client Script Tag (script.js)` - 6 edges
8. `revealRow()` - 5 edges
9. `createTriangle()` - 4 edges
10. `getOperandFontSize()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `Animation Playback & Speed Control` --conceptually_related_to--> `Rebuild Row Input Form (#rows-form)`  [INFERRED]
  README.md → index.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Row-Form Styled Control Panels (.row-form)** — index_speed_control, index_initial_form, index_rows_form [EXTRACTED 1.00]
- **Pascal's Triangle Visualizer Core Design Principles** — readme_binomial_coefficient, readme_input_validation, readme_animation_control, readme_responsive_scaling [EXTRACTED 1.00]
- **Pascal's Triangle Interactive UI and Render Pipeline** — index_initial_form, index_rows_form, index_speed_control, index_triangle, index_row_scale, index_client_script [INFERRED 0.85]

## Communities (12 total, 2 thin omitted)

### Community 1 - "Triangle Animation Pipeline"
Cohesion: 0.27
Nodes (11): buildTriangle(), clearHoveredCell(), createFallingNumber(), createPlus(), createTriangle(), getOperandFontSize(), getOperandOffset(), restoreCellPreview() (+3 more)

### Community 10 - "Triangle Scale & Layout"
Cohesion: 0.67
Nodes (3): getScaleStep(), renderRowScale(), resizeTriangle()

### Community 3 - "Row Reveal & Timing"
Cohesion: 0.33
Nodes (6): getCell(), getSpeed(), isCurrentAnimation(), revealRow(), updateSpeed(), wait()

### Community 7 - "Tile Hover & Displacement"
Cohesion: 0.50
Nodes (4): applyNeighborDisplacement(), isHoverableCell(), setHoveredCell(), syncScaleActiveRow()

### Community 9 - "Tile Value & Font Sizing"
Cohesion: 0.67
Nodes (3): applyCellPreview(), getCellFontSize(), markCellRevealed()

### Community 0 - "DOM References & State"
Cohesion: 0.12
Nodes (15): cells, displacedCells, hoveredParents, initialError, initialForm, initialInput, rowScale, rowsError (+7 more)

### Community 2 - "Page & Stage Structure"
Cohesion: 0.53
Nodes (6): Client Script Tag (script.js), Pascal's Triangle Web Page (index.html), Row Scale Sidebar (#row-scale), Stylesheet Link (style.css), Triangle Render Container (#triangle), Triangle Stage Wrapper (.triangle-stage)

### Community 5 - "Rebuild Triangle Form"
Cohesion: 0.67
Nodes (3): Rebuild Row Count Input (#rows), Rebuild Form Error Alert (#rows-error), Rebuild Row Input Form (#rows-form)

### Community 6 - "Initial Triangle Form"
Cohesion: 0.67
Nodes (3): Initial Form Error Alert (#initial-error), Initial Row Input Form (#initial-form), Initial Row Count Input (#initial-rows)

### Community 8 - "Speed Control UI"
Cohesion: 1.00
Nodes (3): Animation Speed Slider (#speed), Animation Speed Control (.speed-control), Animation Speed Output (#speed-value)

## Knowledge Gaps
- **2 isolated node(s):** `Stylesheet Link (style.css)`, `Iterative Binomial Coefficient Calculation`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 19 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Rebuild Row Input Form (#rows-form)` connect `Rebuild Triangle Form` to `Page & Stage Structure`, `Project Documentation Concepts`, `Initial Triangle Form`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `Rebuild Row Input Form (#rows-form)` (e.g. with `Initial-to-Rebuild Two-Stage Form Lifecycle` and `Animation Playback & Speed Control`) actually correct?**
  _`Rebuild Row Input Form (#rows-form)` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Stylesheet Link (style.css)`, `Iterative Binomial Coefficient Calculation` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DOM References & State` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Why does `Animation Playback & Speed Control` connect `Project Documentation Concepts` to `Rebuild Triangle Form`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `Initial Row Input Form (#initial-form)` (e.g. with `Initial-to-Rebuild Two-Stage Form Lifecycle` and `Client Script Tag (script.js)`) actually correct?**
  _`Initial Row Input Form (#initial-form)` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Why does `Pascal's Triangle Web Page (index.html)` connect `Page & Stage Structure` to `Speed Control UI`, `Rebuild Triangle Form`, `Initial Triangle Form`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._