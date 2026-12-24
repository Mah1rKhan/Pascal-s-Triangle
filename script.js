(() => {
    "use strict";

    // Layout, validation, and timing constants (durations in milliseconds at 1x speed).
    const CELL_WIDTH = 80;
    const CELL_HEIGHT = 92.38;
    const ROW_GAP = 69;
    const HEX_COS_60 = 0.5;
    const HEX_SIN_60 = Math.sqrt(3) / 2;
    const NEIGHBOR_MAX_DISTANCE = 96;
    const MAX_NEIGHBOR_PUSH = 7;
    const HOVER_CLEAR_DELAY = 45;
    const MIN_ROWS = 1;
    const MAX_ROWS = 2147483647;
    const DEFAULT_STEP = 750;
    const REVEAL_STEP = 400;
    const DROP_STEP = 600;
    const PLUS_STEP = 260;
    const PLUS_LEAD = 140;
    const THEME_STORAGE_KEY = "pascal-theme";

    // DOM references.
    const triangle = document.getElementById("triangle");
    const triangleStage = document.querySelector(".triangle-stage");
    const rowScale = document.getElementById("row-scale");
    const initialForm = document.getElementById("initial-form");
    const initialInput = document.getElementById("initial-rows");
    const initialError = document.getElementById("initial-error");
    const rowsForm = document.getElementById("rows-form");
    const rowsInput = document.getElementById("rows");
    const rowsError = document.getElementById("rows-error");
    const speedInput = document.getElementById("speed");
    const speedDecrease = document.getElementById("speed-decrease");
    const speedIncrease = document.getElementById("speed-increase");
    const speedValue = document.getElementById("speed-value");
    const themeToggle = document.getElementById("theme-toggle");

    const MIN_SPEED = Number(speedInput.min);
    const MAX_SPEED = Number(speedInput.max);

    // Application state.
    let cells = [];
    let triangleData = [];
    let currentTriangleScale = 1;
    let animationId = 0;

    let hoveredCell = null;
    let hoveredParents = [];
    let displacedNeighbors = [];
    let clearHoverTimer = null;
    let lastPointerType = "";

    let targetSpeed = null;
    let speedAnimationFrame = 0;

    // --- Math & cell helpers ---

    // Compute rows iteratively in O(n^2) using BigInt so large rows stay exact.
    function buildPascalData(rowCount) {
        const rows = new Array(rowCount);

        for (let r = 0; r < rowCount; r++) {
            const row = new Array(r + 1);
            row[0] = 1n;
            row[r] = 1n;

            for (let c = 1; c < r; c++) {
                row[c] = rows[r - 1][c - 1] + rows[r - 1][c];
            }

            rows[r] = row;
        }

        return rows;
    }

    function getCellPosition(row, column, rowCount = triangleData.length) {
        return {
            left: ((rowCount - 1 - row) / 2 + column) * CELL_WIDTH,
            top: row * ROW_GAP
        };
    }

    function getCellCoords(cell) {
        return {
            row: Number(cell.dataset.row),
            column: Number(cell.dataset.column)
        };
    }

    function getCellValue(cell) {
        const { row, column } = getCellCoords(cell);
        return triangleData[row]?.[column];
    }

    function setCellText(cell, text) {
        cell.firstElementChild.textContent = text;
    }

    function getCellFontSize(digits) {
        if (digits <= 2) return 30;
        if (digits === 3) return 24;
        if (digits === 4) return 20;
        if (digits <= 6) return 16;
        if (digits <= 9) return 13;
        return 10;
    }

    function getOperandFontSize(digits) {
        if (digits >= 4) return 14;
        if (digits === 3) return 16;
        if (digits === 2) return 22;
        return 30;
    }

    function getOperandOffset(widestDigits, fontSize) {
        const estimatedTextWidth = widestDigits * fontSize * 0.6;
        const plusHalfWidth = fontSize * 0.35;

        // Reserve a center lane for the plus while keeping both operands inside the tile.
        return Math.min(25, Math.ceil(estimatedTextWidth / 2 + plusHalfWidth + 4));
    }

    function getHoverScale(digits) {
        let baseScale = 1.1;
        if (digits >= 10) baseScale = 1.38;
        else if (digits >= 7) baseScale = 1.32;
        else if (digits >= 5) baseScale = 1.26;
        else if (digits === 4) baseScale = 1.2;
        else if (digits === 3) baseScale = 1.15;

        // Give scaled-down dense triangles a slight hover boost without oversizing tiles.
        const densityBoost = currentTriangleScale < 1
            ? Math.min(0.18, (1 - currentTriangleScale) * 0.22)
            : 0;
        return Math.min(1.52, baseScale + densityBoost);
    }

    function markCellRevealed(cell, value) {
        const { row, column } = getCellCoords(cell);
        const digits = String(value).length;

        delete cell.dataset.preview;
        cell.style.setProperty("--cell-font-size", `${getCellFontSize(digits)}px`);
        cell.classList.add("has-value");
        cell.tabIndex = 0;
        cell.setAttribute("aria-label", `Row ${row + 1}, Tile ${column + 1}, value ${value}`);
    }

    // --- Row scale ---

    function getScaleStep(rowStepPx, minSpacing) {
        if (rowStepPx <= 0 || rowStepPx >= minSpacing) return 1;

        for (let multiplier = 1; ; multiplier *= 10) {
            if (2 * multiplier * rowStepPx >= minSpacing) return 2 * multiplier;
            if (5 * multiplier * rowStepPx >= minSpacing) return 5 * multiplier;
            if (10 * multiplier * rowStepPx >= minSpacing) return 10 * multiplier;
        }
    }

    function buildScaleMark(rowIndex, centerY, showLabel, isActive) {
        const mark = document.createElement("div");
        mark.className = showLabel ? "row-scale-mark" : "row-scale-mark minor";
        if (isActive) mark.classList.add("is-active");
        mark.dataset.row = String(rowIndex);
        mark.style.top = `${centerY}px`;

        if (showLabel) {
            const label = document.createElement("span");
            label.textContent = String(rowIndex + 1);
            mark.appendChild(label);
        }

        const tick = document.createElement("span");
        tick.className = "row-scale-tick";
        mark.appendChild(tick);
        return mark;
    }

    function renderRowScale(rowCount, scale) {
        if (!rowCount || !scale) {
            rowScale.hidden = true;
            rowScale.replaceChildren();
            document.body.classList.remove("has-row-scale");
            return;
        }

        document.body.classList.add("has-row-scale");
        rowScale.hidden = false;

        const stageRect = triangleStage.getBoundingClientRect();
        const rowStepPx = ROW_GAP * scale;
        const firstCenterY = (CELL_HEIGHT / 2) * scale;
        const lastCenterY = ((rowCount - 1) * ROW_GAP + CELL_HEIGHT / 2) * scale;
        const minSpacing = window.matchMedia("(max-width: 600px)").matches ? 22 : 26;
        const step = getScaleStep(rowStepPx, minSpacing);
        const activeRow = hoveredCell ? Number(hoveredCell.dataset.row) : -1;
        // Extend the ruler spine slightly past the first and last row ticks.
        const overhang = Math.max(14, Math.min(28, CELL_HEIGHT * 0.35 * scale));

        rowScale.style.top = `${stageRect.top}px`;
        rowScale.style.height = `${stageRect.height}px`;

        const fragment = document.createDocumentFragment();
        const axis = document.createElement("div");
        axis.className = "row-scale-axis";
        axis.style.top = `${firstCenterY - overhang}px`;
        axis.style.height = `${Math.max(0, lastCenterY - firstCenterY + overhang * 2)}px`;
        fragment.appendChild(axis);

        let lastLabeledY = -Infinity;
        for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
            const rowNumber = rowIndex + 1;
            const centerY = (rowIndex * ROW_GAP + CELL_HEIGHT / 2) * scale;
            const isLast = rowNumber === rowCount;
            const isStepTick = step === 1
                || (step === 2 ? rowIndex % 2 === 0 : rowNumber % step === 0);

            // Always label row 1 and the last row without crowding nearby step ticks.
            const hasRoom = centerY - lastLabeledY >= minSpacing * 0.85
                && (isLast || lastCenterY - centerY >= minSpacing * 0.85 || step === 1);
            const showLabel = (rowNumber === 1 || isStepTick || isLast) && hasRoom;

            if (!showLabel && rowStepPx < 7) continue;

            fragment.appendChild(buildScaleMark(rowIndex, centerY, showLabel, rowIndex === activeRow));
            if (showLabel) lastLabeledY = centerY;
        }

        rowScale.replaceChildren(fragment);
        if (activeRow >= 0) syncScaleActiveRow(activeRow);
    }

    function syncScaleActiveRow(activeRow) {
        for (const el of rowScale.querySelectorAll(".temp-scale-mark, .temp-scale-label")) {
            el.remove();
        }
        for (const el of rowScale.querySelectorAll(".row-scale-mark.temp-hidden")) {
            el.classList.remove("temp-hidden");
        }

        rowScale.querySelector(".row-scale-mark.is-active")?.classList.remove("is-active");
        if (activeRow < 0) return;

        let current = rowScale.querySelector(`.row-scale-mark[data-row="${activeRow}"]`);
        if (!current) {
            const centerY = (activeRow * ROW_GAP + CELL_HEIGHT / 2) * currentTriangleScale;
            current = buildScaleMark(activeRow, centerY, false, false);
            current.classList.remove("minor");
            current.classList.add("temp-scale-mark");
            rowScale.appendChild(current);
        }

        // Reveal and isolate the active row number when dense scaling hid its label.
        if (current.classList.contains("minor") || current.classList.contains("temp-scale-mark")) {
            const label = document.createElement("span");
            label.className = "temp-scale-label";
            label.textContent = String(activeRow + 1);
            current.insertBefore(label, current.firstChild);

            const activeTop = Number.parseFloat(current.style.top);
            for (const mark of rowScale.querySelectorAll(".row-scale-mark")) {
                if (mark !== current && Math.abs(Number.parseFloat(mark.style.top) - activeTop) < 28) {
                    mark.classList.add("temp-hidden");
                }
            }
        }

        current.classList.add("is-active");
    }

    // --- Triangle layout & responsive scaling ---

    function createTriangle(data) {
        clearHoveredCell();
        triangleData = data;
        const rowCount = data.length;
        const fragment = document.createDocumentFragment();

        cells = new Array(rowCount);
        triangle.style.width = `${rowCount * CELL_WIDTH}px`;
        triangle.style.height = `${CELL_HEIGHT + (rowCount - 1) * ROW_GAP}px`;

        for (let r = 0; r < rowCount; r++) {
            const rowCells = new Array(r + 1);

            for (let c = 0; c <= r; c++) {
                const cell = document.createElement("div");
                const { left, top } = getCellPosition(r, c, rowCount);

                cell.className = "cell";
                cell.dataset.row = String(r);
                cell.dataset.column = String(c);
                cell.style.left = `${left}px`;
                cell.style.top = `${top}px`;
                cell.appendChild(document.createElement("span"));

                fragment.appendChild(cell);
                rowCells[c] = cell;
            }

            cells[r] = rowCells;
        }

        triangle.replaceChildren(fragment);
        resizeTriangle();
    }

    function resizeTriangle() {
        const rowCount = triangleData.length;
        if (!rowCount) return;

        const width = rowCount * CELL_WIDTH;
        const height = CELL_HEIGHT + (rowCount - 1) * ROW_GAP;
        const mobileLayout = window.matchMedia("(max-width: 600px)").matches;
        const availableWidth = Math.max(1, window.innerWidth - (mobileLayout ? 82 : 116));
        const availableHeight = Math.max(1, window.innerHeight - (mobileLayout ? 220 : 80));
        const scale = Math.min(1, availableWidth / width, availableHeight / height);

        currentTriangleScale = scale;
        triangle.style.transform = `scale(${scale})`;
        triangleStage.style.width = `${width * scale}px`;
        triangleStage.style.height = `${height * scale}px`;

        renderRowScale(rowCount, scale);
    }

    // --- Tile hover & focus inspection ---

    function getShowCell(target) {
        return target instanceof Element ? target.closest(".cell.show") : null;
    }

    function isHoverableCell(cell) {
        return Boolean(
            cell
            && cell.classList.contains("show")
            && !cell.classList.contains("calculating")
        );
    }

    function applyCellPreview(cell) {
        if (cell.classList.contains("has-value")) return;

        const value = getCellValue(cell);
        if (value === undefined) return;

        cell.dataset.preview = "true";
        cell.style.setProperty("--cell-font-size", `${getCellFontSize(String(value).length)}px`);
        setCellText(cell, value);
    }

    function restoreCellPreview(cell) {
        if (cell.dataset.preview !== "true") return;

        delete cell.dataset.preview;
        if (!cell.classList.contains("has-value")) {
            cell.style.removeProperty("--cell-font-size");
            setCellText(cell, "");
        }
    }

    function clearHoveredCell() {
        clearTimeout(clearHoverTimer);
        clearHoverTimer = null;

        if (hoveredCell) {
            hoveredCell.classList.remove("hover-active");
            hoveredCell.style.removeProperty("--hover-scale");
            restoreCellPreview(hoveredCell);
            hoveredCell = null;
        }

        for (const parentCell of hoveredParents) {
            parentCell.classList.remove("hover-parent");
            parentCell.style.removeProperty("--parent-hover-scale");
            parentCell.style.removeProperty("--tx");
            parentCell.style.removeProperty("--ty");
            restoreCellPreview(parentCell);
        }
        hoveredParents = [];

        for (const neighborCell of displacedNeighbors) {
            neighborCell.classList.remove("hover-neighbor");
            neighborCell.style.removeProperty("--tx");
            neighborCell.style.removeProperty("--ty");
        }
        displacedNeighbors = [];

        triangle.classList.remove("has-hover");
        syncScaleActiveRow(-1);
    }

    function applyNeighborDisplacement(activeCell, activeRow, activeColumn, hoverScale, parentScales) {
        const activePos = getCellPosition(activeRow, activeColumn);
        const halfWidth = CELL_WIDTH / 2;
        const childRadius = halfWidth * hoverScale;

        let maxParentRadius = halfWidth;
        for (const parentScale of parentScales) {
            maxParentRadius = Math.max(maxParentRadius, halfWidth * parentScale);
        }

        // Align enlarged parents along the 60-degree hex edge so all three tiles stay flush.
        const parentTargetY = -(childRadius + HEX_COS_60 * maxParentRadius) / HEX_SIN_60;
        const parentLift = -ROW_GAP - parentTargetY;

        hoveredParents.forEach((parentCell, index) => {
            const { column: parentCol } = getCellCoords(parentCell);
            const parentPos = getCellPosition(activeRow - 1, parentCol);
            const parentPushX = halfWidth * (parentScales[index] - 1);
            const signX = parentPos.left < activePos.left ? -1 : 1;

            parentCell.classList.add("hover-settled");
            parentCell.style.setProperty("--tx", `${(signX * parentPushX).toFixed(2)}px`);
            parentCell.style.setProperty("--ty", `${(-parentLift).toFixed(2)}px`);
        });

        // Only tiles within +/-1 row and +/-1 column can be in the 1-tile hex ring (<= 96px).
        const neighborPush = Math.min(MAX_NEIGHBOR_PUSH, childRadius - halfWidth);
        if (neighborPush < 0.25) return;

        const startRow = Math.max(0, activeRow - 1);
        const endRow = Math.min(cells.length - 1, activeRow + 1);

        for (let r = startRow; r <= endRow; r++) {
            const startCol = Math.max(0, activeColumn - 1);
            const endCol = Math.min(cells[r].length - 1, activeColumn + 1);

            for (let c = startCol; c <= endCol; c++) {
                const nearbyCell = cells[r][c];
                if (
                    !nearbyCell
                    || nearbyCell === activeCell
                    || hoveredParents.includes(nearbyCell)
                    || !nearbyCell.classList.contains("show")
                ) {
                    continue;
                }

                const nearbyPos = getCellPosition(r, c);
                const dx = nearbyPos.left - activePos.left;
                const dy = nearbyPos.top - activePos.top;
                const distance = Math.hypot(dx, dy);
                if (distance === 0 || distance > NEIGHBOR_MAX_DISTANCE) continue;

                nearbyCell.classList.add("hover-settled", "hover-neighbor");
                nearbyCell.style.setProperty("--tx", `${((dx / distance) * neighborPush).toFixed(2)}px`);
                nearbyCell.style.setProperty("--ty", `${((dy / distance) * neighborPush).toFixed(2)}px`);
                displacedNeighbors.push(nearbyCell);
            }
        }
    }

    function setHoveredCell(cell) {
        clearTimeout(clearHoverTimer);
        clearHoverTimer = null;

        if (!isHoverableCell(cell)) {
            clearHoveredCell();
            return;
        }
        if (cell === hoveredCell) return;

        clearHoveredCell();

        const { row, column } = getCellCoords(cell);
        const value = getCellValue(cell);
        const hoverScale = getHoverScale(value === undefined ? 0 : String(value).length);
        const parentScales = [];

        hoveredCell = cell;
        cell.style.setProperty("--hover-scale", String(hoverScale));
        cell.classList.add("hover-settled", "hover-active");
        applyCellPreview(cell);
        triangle.classList.add("has-hover");

        if (row > 0 && column > 0 && column < row) {
            for (const parentCell of [cells[row - 1][column - 1], cells[row - 1][column]]) {
                if (!isHoverableCell(parentCell)) continue;
                const parentValue = getCellValue(parentCell);
                const parentScale = getHoverScale(parentValue === undefined ? 0 : String(parentValue).length);

                parentCell.style.setProperty("--parent-hover-scale", String(parentScale));
                parentCell.classList.add("hover-settled", "hover-parent");
                applyCellPreview(parentCell);
                hoveredParents.push(parentCell);
                parentScales.push(parentScale);
            }
        }

        applyNeighborDisplacement(cell, row, column, hoverScale, parentScales);
        syncScaleActiveRow(row);
    }

    // --- Animation playback ---

    function wait(stepMs) {
        return new Promise((resolve) => setTimeout(resolve, stepMs / getSpeed()));
    }

    function isCurrentAnimation(id) {
        return id === animationId;
    }

    function createFallingNumber(sourcePos, targetPos, value, targetOffset, fontSize) {
        const number = document.createElement("span");
        number.className = "falling-number";
        number.textContent = value;
        number.style.setProperty("--operand-font-size", `${fontSize}px`);
        number.style.left = `${sourcePos.left}px`;
        number.style.top = `${sourcePos.top}px`;
        number.style.setProperty("--drop-x", `${targetPos.left - sourcePos.left + targetOffset}px`);
        number.style.setProperty("--drop-y", `${targetPos.top - sourcePos.top}px`);
        triangle.appendChild(number);
        return number;
    }

    async function revealRow(row, currentAnimationId) {
        for (const cell of cells[row]) {
            if (!isCurrentAnimation(currentAnimationId)) return false;

            cell.classList.add("show");
            await wait(REVEAL_STEP);
            if (!isCurrentAnimation(currentAnimationId)) return false;

            cell.classList.add("hover-settled");
        }
        return true;
    }

    function finishEdgeCell(cell, value) {
        cell.classList.add("cyan");
        setCellText(cell, value);
        markCellRevealed(cell, value);
    }

    async function animateCellCalculation(data, row, column, currentAnimationId) {
        const leftParent = cells[row - 1][column - 1];
        const rightParent = cells[row - 1][column];
        const currentCell = cells[row][column];
        const leftValue = data[row - 1][column - 1];
        const rightValue = data[row - 1][column];
        const widestDigits = Math.max(String(leftValue).length, String(rightValue).length);
        const operandFontSize = getOperandFontSize(widestDigits);
        const operandOffset = getOperandOffset(widestDigits, operandFontSize);

        const leftPos = getCellPosition(row - 1, column - 1, data.length);
        const rightPos = getCellPosition(row - 1, column, data.length);
        const targetPos = getCellPosition(row, column, data.length);

        leftParent.classList.add("orange");
        rightParent.classList.add("orange");

        const leftNumber = createFallingNumber(leftPos, targetPos, leftValue, -operandOffset, operandFontSize);
        const rightNumber = createFallingNumber(rightPos, targetPos, rightValue, operandOffset, operandFontSize);
        requestAnimationFrame(() => {
            leftNumber.classList.add("dropping");
            rightNumber.classList.add("dropping");
        });

        if (currentCell === hoveredCell) {
            clearHoveredCell();
        } else {
            restoreCellPreview(currentCell);
        }

        const operator = document.createElement("span");
        operator.className = "operator";
        operator.textContent = "+";
        currentCell.classList.add("green", "calculating");
        currentCell.style.setProperty("--operand-font-size", `${operandFontSize}px`);
        currentCell.appendChild(operator);

        // Show "+" slightly before the falling operands finish landing.
        await wait(DROP_STEP - PLUS_LEAD);
        if (!isCurrentAnimation(currentAnimationId)) return false;

        operator.classList.add("visible");
        await wait(PLUS_LEAD + PLUS_STEP);
        if (!isCurrentAnimation(currentAnimationId)) return false;

        leftNumber.classList.add("fading");
        rightNumber.classList.add("fading");
        await wait(PLUS_STEP);
        if (!isCurrentAnimation(currentAnimationId)) return false;

        // Swap the faded operands and "+" for the computed sum.
        leftNumber.remove();
        rightNumber.remove();
        operator.remove();

        const value = data[row][column];
        const valueSpan = currentCell.firstElementChild;
        valueSpan.textContent = value;
        valueSpan.className = "result";
        markCellRevealed(currentCell, value);

        await wait(DEFAULT_STEP);
        if (!isCurrentAnimation(currentAnimationId)) return false;

        leftParent.classList.remove("orange");
        rightParent.classList.remove("orange");
        currentCell.classList.remove("green", "calculating");
        currentCell.classList.add("cyan");
        currentCell.style.removeProperty("--operand-font-size");

        await wait(DEFAULT_STEP);
        return isCurrentAnimation(currentAnimationId);
    }

    async function buildTriangle(rowCount) {
        // Incrementing the counter cancels any animation still awaiting a timer.
        const currentAnimationId = ++animationId;
        const data = buildPascalData(rowCount);

        createTriangle(data);
        await wait(DEFAULT_STEP);

        for (let row = 0; row < data.length; row++) {
            if (!await revealRow(row, currentAnimationId)) return;

            const firstCell = cells[row][0];
            const lastCell = cells[row][row];
            finishEdgeCell(firstCell, data[row][0]);
            if (lastCell !== firstCell) finishEdgeCell(lastCell, data[row][row]);

            await wait(DEFAULT_STEP);
            if (!isCurrentAnimation(currentAnimationId)) return;

            for (let column = 1; column < row; column++) {
                if (!await animateCellCalculation(data, row, column, currentAnimationId)) return;
            }
        }
    }

    // --- Form validation, speed control, and theme ---

    function validateRows(input, error) {
        const rows = Number(input.value);

        if (!Number.isInteger(rows) || rows < MIN_ROWS) {
            error.textContent = "Enter a value greater than or equal to 1.";
            input.focus();
            return null;
        }

        if (rows > MAX_ROWS) {
            error.textContent = `Enter a value less than or equal to ${MAX_ROWS}.`;
            input.focus();
            return null;
        }

        error.textContent = "";
        return rows;
    }

    function submitRows(event, input, error, isFirstBuild) {
        event.preventDefault();

        const rows = validateRows(input, error);
        if (rows === null) return;

        rowsInput.value = rows;
        if (isFirstBuild) initialForm.hidden = true;
        rowsForm.hidden = false;
        buildTriangle(rows);
    }

    function getSpeed() {
        const speed = Number(speedInput.value);
        return Number.isFinite(speed) && speed > 0 ? speed : 1;
    }

    function updateSpeed() {
        const speed = getSpeed();
        const progress = ((speed - MIN_SPEED) / (MAX_SPEED - MIN_SPEED)) * 100;

        speedValue.textContent = `${speed.toFixed(2)}x`;
        speedInput.style.setProperty("--speed-progress", `${Math.max(0, Math.min(100, progress))}%`);
        speedDecrease.disabled = speed <= MIN_SPEED;
        speedIncrease.disabled = speed >= MAX_SPEED;
        document.documentElement.style.setProperty("--animation-duration", `${350 / speed}ms`);
        document.documentElement.style.setProperty("--drop-duration", `${DROP_STEP / speed}ms`);
    }

    function stepSpeed(direction) {
        const base = targetSpeed ?? getSpeed();
        const delta = direction > 0
            ? (base < 1 ? 0.25 : base < 4 ? 0.5 : 1)
            : (base <= 1 ? 0.25 : base <= 4 ? 0.5 : 1);
        const next = Math.max(
            MIN_SPEED,
            Math.min(MAX_SPEED, Math.round((base + direction * delta) * 100) / 100)
        );

        targetSpeed = next;
        cancelAnimationFrame(speedAnimationFrame);

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            speedInput.value = String(next);
            targetSpeed = null;
            updateSpeed();
            return;
        }

        const startValue = getSpeed();
        const startTime = performance.now();
        const duration = 160;

        function tick(now) {
            const progress = Math.min(1, (now - startTime) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);

            speedInput.value = String(startValue + (next - startValue) * eased);
            updateSpeed();

            if (progress < 1) {
                speedAnimationFrame = requestAnimationFrame(tick);
            } else {
                speedInput.value = String(next);
                targetSpeed = null;
                updateSpeed();
            }
        }

        speedAnimationFrame = requestAnimationFrame(tick);
    }

    function applyTheme(theme) {
        const isLight = theme === "light";
        if (isLight) {
            document.documentElement.dataset.theme = "light";
        } else {
            delete document.documentElement.dataset.theme;
        }

        themeToggle.setAttribute("aria-pressed", String(isLight));
        themeToggle.setAttribute(
            "aria-label",
            isLight ? "Switch to dark mode" : "Switch to light mode"
        );
    }

    function initTheme() {
        let savedTheme = null;
        try {
            savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
        } catch (_) {
            // Ignore storage errors in restricted browsing contexts.
        }
        applyTheme(savedTheme === "light" ? "light" : "dark");
    }

    function toggleTheme() {
        const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
        applyTheme(nextTheme);
        try {
            localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        } catch (_) {
            // Ignore storage errors in restricted browsing contexts.
        }
    }

    // --- Event listeners & initialization ---

    initialForm.addEventListener("submit", (event) => {
        submitRows(event, initialInput, initialError, true);
    });

    rowsForm.addEventListener("submit", (event) => {
        submitRows(event, rowsInput, rowsError, false);
    });

    speedInput.addEventListener("input", () => {
        cancelAnimationFrame(speedAnimationFrame);
        targetSpeed = null;
        updateSpeed();
    });

    speedDecrease.addEventListener("click", () => stepSpeed(-1));
    speedIncrease.addEventListener("click", () => stepSpeed(1));
    themeToggle.addEventListener("click", toggleTheme);
    window.addEventListener("resize", resizeTriangle);

    document.addEventListener("pointerdown", (event) => {
        lastPointerType = event.pointerType;
    });

    triangle.addEventListener("pointerover", (event) => {
        if (event.pointerType !== "mouse") return;
        const cell = getShowCell(event.target);
        if (cell) setHoveredCell(cell);
    });

    triangle.addEventListener("pointerout", (event) => {
        if (event.pointerType !== "mouse") return;
        const nextCell = getShowCell(event.relatedTarget);
        if (nextCell === hoveredCell) return;
        if (nextCell) {
            setHoveredCell(nextCell);
            return;
        }
        // Brief delay avoids flicker when crossing the 2px gap between tiles.
        clearTimeout(clearHoverTimer);
        clearHoverTimer = setTimeout(clearHoveredCell, HOVER_CLEAR_DELAY);
    });

    triangle.addEventListener("focusin", (event) => {
        const cell = getShowCell(event.target);
        if (cell) setHoveredCell(cell);
    });

    triangle.addEventListener("focusout", (event) => {
        if (!getShowCell(event.relatedTarget)) clearHoveredCell();
    });

    document.addEventListener("click", (event) => {
        const cell = getShowCell(event.target);
        if (!cell) {
            if (lastPointerType !== "mouse") clearHoveredCell();
            return;
        }
        if (lastPointerType === "mouse") return;
        if (cell === hoveredCell) {
            clearHoveredCell();
        } else {
            setHoveredCell(cell);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") clearHoveredCell();
    });

    initTheme();
    updateSpeed();
})();
