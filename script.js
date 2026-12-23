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
let cells = [];
let triangleData = [];
let hoveredCell = null;
let hoveredParents = [];
let displacedCells = [];
let currentTriangleScale = 1;
let clearHoverTimer = null;
let targetSpeed = null;
let speedAnimationFrame = 0;
let lastPointerType = "";

const CELL_WIDTH = 80;
const CELL_HEIGHT = 92.38;
const ROW_GAP = 69;
const MIN_ROWS = 1;
const MAX_ROWS = 2147483647;
const DEFAULT_STEP = 750;
const DROP_STEP = 600;
const PLUS_STEP = 260;
const PLUS_LEAD = 140;
const THEME_STORAGE_KEY = "pascal-theme";
let animationNumber = 0;


function getPascalTriangle(rowCount) {
    const triangleRows = [];

    for (let row = 0; row < rowCount; row++) {
        const values = [];

        for (let column = 0; column <= row; column++) {
            values.push(getCombination(row, column));
        }

        triangleRows.push(values);
    }

    return triangleRows;
}


function getCombination(row, column) {
    let result = 1;

    for (let step = 0; step < column; step++) {
        // Round after each division to remove floating-point representation drift.
        result = Math.round(result * (row - step) / (step + 1));
    }

    return result;
}


function getScaleStep(rowStepPx, minSpacing) {
    if (rowStepPx >= minSpacing) return 1;

    let multiplier = 1;
    while (true) {
        const candidates = [2 * multiplier, 5 * multiplier, 10 * multiplier];
        for (let i = 0; i < candidates.length; i++) {
            if (candidates[i] * rowStepPx >= minSpacing) return candidates[i];
        }
        multiplier *= 10;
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
    const mobileLayout = window.matchMedia("(max-width: 600px)").matches;
    const minSpacing = mobileLayout ? 22 : 26;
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

        // Always keep row 1 and the final row labelled without crowding nearby step ticks.
        const hasRoom = centerY - lastLabeledY >= minSpacing * 0.85
            && (isLast || lastCenterY - centerY >= minSpacing * 0.85 || step === 1);
        const showLabel = (rowNumber === 1 || isStepTick || isLast) && hasRoom;

        if (!showLabel && rowStepPx < 7) continue;

        fragment.appendChild(buildScaleMark(rowIndex, centerY, showLabel, rowIndex === activeRow));
        if (showLabel) lastLabeledY = centerY;
    }

    rowScale.replaceChildren(fragment);
}


function syncScaleActiveRow(activeRow) {
    rowScale.querySelectorAll(".temp-scale-mark, .temp-scale-label").forEach(function (el) {
        el.remove();
    });
    rowScale.querySelectorAll(".row-scale-mark.temp-hidden").forEach(function (el) {
        el.classList.remove("temp-hidden");
    });

    const previous = rowScale.querySelector(".row-scale-mark.is-active");
    if (previous) previous.classList.remove("is-active");
    if (activeRow < 0) return;

    let current = rowScale.querySelector(`.row-scale-mark[data-row="${activeRow}"]`);
    if (!current) {
        const centerY = (activeRow * ROW_GAP + CELL_HEIGHT / 2) * currentTriangleScale;
        current = buildScaleMark(activeRow, centerY, false, false);
        current.classList.remove("minor");
        current.classList.add("temp-scale-mark");
        rowScale.appendChild(current);
    }

    // Temporarily reveal and isolate the active row number when dense scaling hid its label.
    if (current.classList.contains("minor") || current.classList.contains("temp-scale-mark")) {
        const label = document.createElement("span");
        label.className = "temp-scale-label";
        label.textContent = String(activeRow + 1);
        current.insertBefore(label, current.firstChild);

        const activeTop = Number.parseFloat(current.style.top);
        rowScale.querySelectorAll(".row-scale-mark").forEach(function (mark) {
            if (mark === current) return;
            if (Math.abs(Number.parseFloat(mark.style.top) - activeTop) < 28) {
                mark.classList.add("temp-hidden");
            }
        });
    }

    current.classList.add("is-active");
}


function createTriangle(data) {
    clearHoveredCell();
    triangle.innerHTML = "";
    triangleData = data;
    cells = data.map(function (row) {
        return new Array(row.length);
    });
    triangle.style.width = `${data.length * CELL_WIDTH}px`;
    triangle.style.height = `${CELL_HEIGHT + (data.length - 1) * ROW_GAP}px`;

    data.forEach(function (row, rowIndex) {
        row.forEach(function (_, columnIndex) {
            const cell = document.createElement("div");
            const number = document.createElement("span");
            const left = (data.length - row.length) * CELL_WIDTH / 2
                + columnIndex * CELL_WIDTH;

            cell.className = "cell";
            cell.dataset.row = String(rowIndex);
            cell.dataset.column = String(columnIndex);
            cell.style.left = `${left}px`;
            cell.style.top = `${rowIndex * ROW_GAP}px`;
            cell.appendChild(number);
            triangle.appendChild(cell);
            cells[rowIndex][columnIndex] = cell;
        });
    });

    resizeTriangle();
}


function resizeTriangle() {
    const width = Number.parseFloat(triangle.style.width);
    const height = Number.parseFloat(triangle.style.height);
    if (!width || !height) return;

    const mobileLayout = window.matchMedia("(max-width: 600px)").matches;
    const availableWidth = Math.max(1, window.innerWidth - (mobileLayout ? 82 : 116));
    const availableHeight = Math.max(1, window.innerHeight - (mobileLayout ? 220 : 80));
    const scale = Math.min(1, availableWidth / width, availableHeight / height);

    currentTriangleScale = scale;
    triangle.style.transform = `scale(${scale})`;
    triangleStage.style.width = `${width * scale}px`;
    triangleStage.style.height = `${height * scale}px`;

    renderRowScale(triangleData.length, scale);
}


function getCell(row, column) {
    return cells[row][column];
}


function setCellText(cell, text) {
    cell.querySelector("span").textContent = text;
}


function getCellFontSize(value) {
    const length = String(value).length;
    if (length <= 2) return 30;
    if (length === 3) return 24;
    if (length === 4) return 20;
    if (length <= 6) return 16;
    if (length <= 9) return 13;
    return 10;
}


function getCellValue(cell) {
    if (cell.dataset.value !== undefined) return cell.dataset.value;

    const row = Number(cell.dataset.row);
    const column = Number(cell.dataset.column);
    return triangleData[row] && triangleData[row][column];
}


function getHoverScaleForCell(cell) {
    const value = getCellValue(cell);
    const digits = value === undefined ? 0 : String(value).length;

    let digitScale = 1.10;
    if (digits >= 10) digitScale = 1.38;
    else if (digits >= 7) digitScale = 1.32;
    else if (digits >= 5) digitScale = 1.26;
    else if (digits === 4) digitScale = 1.20;
    else if (digits === 3) digitScale = 1.15;

    // Gentle boost on scaled-down dense triangles without making tiles oversized.
    const densityBoost = currentTriangleScale < 1
        ? Math.min(0.18, (1 - currentTriangleScale) * 0.22)
        : 0;
    return Math.min(1.52, digitScale + densityBoost);
}


function markCellRevealed(cell, value) {
    const row = Number(cell.dataset.row);
    const column = Number(cell.dataset.column);

    delete cell.dataset.preview;
    cell.dataset.value = String(value);
    cell.style.setProperty("--cell-font-size", `${getCellFontSize(value)}px`);
    cell.classList.add("has-value");
    cell.tabIndex = 0;
    cell.setAttribute("aria-label", `Row ${row + 1}, Tile ${column + 1}, value ${value}`);
}


function getShowCell(target) {
    return target && target.closest ? target.closest(".cell.show") : null;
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
    cell.style.setProperty("--cell-font-size", `${getCellFontSize(value)}px`);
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

    hoveredParents.forEach(function (parentCell) {
        parentCell.classList.remove("hover-parent");
        parentCell.style.removeProperty("--parent-hover-scale");
        restoreCellPreview(parentCell);
    });
    hoveredParents = [];

    displacedCells.forEach(function (nearbyCell) {
        nearbyCell.classList.remove("hover-neighbor");
        nearbyCell.style.removeProperty("--tx");
        nearbyCell.style.removeProperty("--ty");
    });
    displacedCells = [];

    triangle.classList.remove("has-hover");
    syncScaleActiveRow(-1);
}


function applyNeighborDisplacement(activeCell, hoverScale, parentScales) {
    const centerLeft = Number.parseFloat(activeCell.style.left);
    const centerTop = Number.parseFloat(activeCell.style.top);
    const activeRow = Number(activeCell.dataset.row);
    const halfWidth = CELL_WIDTH / 2;
    const childRadius = halfWidth * hoverScale;
    const childPush = childRadius - halfWidth;

    let maxParentRadius = halfWidth;
    hoveredParents.forEach(function (parentCell, index) {
        maxParentRadius = Math.max(maxParentRadius, halfWidth * parentScales[index]);
    });
    // Align enlarged parents along the 60-degree hex edge so all three stay flush.
    const parentTargetY = -(childRadius + 0.5 * maxParentRadius) / 0.866025;
    const parentLift = -ROW_GAP - parentTargetY;

    hoveredParents.forEach(function (parentCell, index) {
        const parentPushX = halfWidth * (parentScales[index] - 1);
        const isLeftParent = Number.parseFloat(parentCell.style.left) < centerLeft;

        parentCell.classList.add("hover-settled");
        parentCell.style.setProperty("--tx", `${(isLeftParent ? -parentPushX : parentPushX).toFixed(2)}px`);
        parentCell.style.setProperty("--ty", `${(-parentLift).toFixed(2)}px`);
        displacedCells.push(parentCell);
    });

    // Restrict subtle neighbor nudging to the immediate 1-tile ring (distance <= 96px).
    const neighborPush = Math.min(7, childPush);
    const startRow = Math.max(0, activeRow - 1);
    const endRow = Math.min(cells.length - 1, activeRow + 1);

    for (let row = startRow; row <= endRow; row++) {
        for (let column = 0; column < cells[row].length; column++) {
            const nearbyCell = cells[row][column];
            if (
                !nearbyCell
                || nearbyCell === activeCell
                || hoveredParents.indexOf(nearbyCell) !== -1
                || !nearbyCell.classList.contains("show")
            ) {
                continue;
            }

            const dx = Number.parseFloat(nearbyCell.style.left) - centerLeft;
            const dy = Number.parseFloat(nearbyCell.style.top) - centerTop;
            const distance = Math.hypot(dx, dy);
            if (distance === 0 || distance > 96 || neighborPush < 0.25) continue;

            nearbyCell.classList.add("hover-settled", "hover-neighbor");
            nearbyCell.style.setProperty("--tx", `${((dx / distance) * neighborPush).toFixed(2)}px`);
            nearbyCell.style.setProperty("--ty", `${((dy / distance) * neighborPush).toFixed(2)}px`);
            displacedCells.push(nearbyCell);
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

    const row = Number(cell.dataset.row);
    const column = Number(cell.dataset.column);
    const hoverScale = getHoverScaleForCell(cell);
    const parentScales = [];

    hoveredCell = cell;
    cell.style.setProperty("--hover-scale", String(hoverScale));
    cell.classList.add("hover-settled", "hover-active");
    applyCellPreview(cell);
    triangle.classList.add("has-hover");

    if (row > 0 && column > 0 && column < row) {
        [getCell(row - 1, column - 1), getCell(row - 1, column)].forEach(function (parentCell) {
            if (isHoverableCell(parentCell)) {
                const parentScale = getHoverScaleForCell(parentCell);
                parentCell.style.setProperty("--parent-hover-scale", String(parentScale));
                parentCell.classList.add("hover-settled", "hover-parent");
                applyCellPreview(parentCell);
                hoveredParents.push(parentCell);
                parentScales.push(parentScale);
            }
        });
    }

    applyNeighborDisplacement(cell, hoverScale, parentScales);
    syncScaleActiveRow(row);
}


function createFallingNumber(sourceCell, targetCell, value, targetOffset) {
    const number = document.createElement("span");
    const sourceLeft = Number.parseFloat(sourceCell.style.left);
    const sourceTop = Number.parseFloat(sourceCell.style.top);
    const targetLeft = Number.parseFloat(targetCell.style.left);
    const targetTop = Number.parseFloat(targetCell.style.top);

    number.className = "falling-number";
    number.textContent = value;
    number.style.setProperty("--operand-font-size", `${getOperandFontSize(value)}px`);
    number.style.left = `${sourceLeft}px`;
    number.style.top = `${sourceTop}px`;
    // Animate a cloned value from its parent cell to its reserved side of the target.
    number.style.setProperty(
        "--drop-x",
        `${targetLeft - sourceLeft + targetOffset}px`
    );
    number.style.setProperty("--drop-y", `${targetTop - sourceTop}px`);
    triangle.appendChild(number);

    requestAnimationFrame(function () {
        number.classList.add("dropping");
    });
    return number;
}


function getOperandFontSize(value) {
    const digitCount = String(value).length;
    return digitCount >= 4 ? 14 : digitCount === 3 ? 16 : digitCount === 2 ? 22 : 30;
}


function getOperandOffset(leftValue, rightValue) {
    const fontSize = Math.min(
        getOperandFontSize(leftValue),
        getOperandFontSize(rightValue)
    );
    const widestValue = Math.max(String(leftValue).length, String(rightValue).length);
    const estimatedTextWidth = widestValue * fontSize * 0.6;
    const plusHalfWidth = fontSize * 0.35;

    // Leave a center lane for the plus while keeping both operands inside the cell.
    return Math.min(25, Math.ceil(estimatedTextWidth / 2 + plusHalfWidth + 4));
}


function createPlus(cell) {
    const operator = document.createElement("span");
    operator.className = "operator";
    operator.textContent = "+";
    cell.appendChild(operator);
    return operator;
}


function wait(step) {
    return new Promise(function (resolve) {
        setTimeout(resolve, step / getSpeed());
    });
}


function getSpeed() {
    const speed = Number(speedInput.value);
    // Use a safe fallback if the range input is ever changed.
    return Number.isFinite(speed) && speed > 0 ? speed : 1;
}


function isCurrentAnimation(number) {
    return number === animationNumber;
}


async function revealRow(data, row, animationNumberAtStart) {
    for (let column = 0; column < data[row].length; column++) {
        if (!isCurrentAnimation(animationNumberAtStart)) return false;

        const cell = getCell(row, column);
        cell.classList.add("show");
        await wait(400);
        if (!isCurrentAnimation(animationNumberAtStart)) return false;
        cell.classList.add("hover-settled");
    }

    return true;
}


function finishEdgeCell(cell, value) {
    cell.classList.add("cyan");
    setCellText(cell, value);
    markCellRevealed(cell, value);
}


async function buildTriangle(rowCount) {
    // A new build makes older animation steps stop.
    const thisAnimation = ++animationNumber;
    const data = getPascalTriangle(rowCount);

    createTriangle(data);
    await wait(DEFAULT_STEP);

    for (let row = 0; row < data.length; row++) {
        if (!isCurrentAnimation(thisAnimation)) return;
        if (!await revealRow(data, row, thisAnimation)) return;

        const firstCell = getCell(row, 0);
        const lastCell = getCell(row, row);

        finishEdgeCell(firstCell, data[row][0]);
        if (lastCell !== firstCell) {
            finishEdgeCell(lastCell, data[row][row]);
        }

        await wait(DEFAULT_STEP);

        for (let column = 1; column < row; column++) {
            if (!isCurrentAnimation(thisAnimation)) return;

            const leftParent = getCell(row - 1, column - 1);
            const rightParent = getCell(row - 1, column);
            const currentCell = getCell(row, column);
            const leftValue = data[row - 1][column - 1];
            const rightValue = data[row - 1][column];
            const operandFontSize = Math.min(
                getOperandFontSize(leftValue),
                getOperandFontSize(rightValue)
            );
            const operandOffset = getOperandOffset(leftValue, rightValue);

            leftParent.classList.add("orange");
            rightParent.classList.add("orange");
            const leftNumber = createFallingNumber(
                leftParent,
                currentCell,
                leftValue,
                -operandOffset
            );
            const rightNumber = createFallingNumber(
                rightParent,
                currentCell,
                rightValue,
                operandOffset
            );
            if (currentCell === hoveredCell) {
                clearHoveredCell();
            } else {
                restoreCellPreview(currentCell);
            }
            currentCell.classList.add("green", "calculating");
            const operator = createPlus(currentCell);
            currentCell.style.setProperty("--operand-font-size", `${operandFontSize}px`);

            // Reveal the plus shortly before the operands finish their drop.
            await wait(DROP_STEP - PLUS_LEAD);
            if (!isCurrentAnimation(thisAnimation)) return;

            operator.classList.add("visible");
            await wait(PLUS_LEAD);
            if (!isCurrentAnimation(thisAnimation)) return;

            await wait(PLUS_STEP);
            if (!isCurrentAnimation(thisAnimation)) return;

            leftNumber.classList.add("fading");
            rightNumber.classList.add("fading");
            await wait(PLUS_STEP);
            if (!isCurrentAnimation(thisAnimation)) return;

            // Swap the fading operands for the final value after the handoff.
            leftNumber.remove();
            rightNumber.remove();
            currentCell.replaceChildren();
            const result = document.createElement("span");
            result.textContent = data[row][column];
            result.className = "result";
            currentCell.appendChild(result);
            markCellRevealed(currentCell, data[row][column]);
            await wait(DEFAULT_STEP);

            leftParent.classList.remove("orange");
            rightParent.classList.remove("orange");
            currentCell.classList.remove("green", "calculating");
            currentCell.classList.add("cyan");
            currentCell.style.removeProperty("--operand-font-size");
            await wait(DEFAULT_STEP);
        }
    }
}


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


function updateSpeed() {
    const minSpeed = Number(speedInput.min);
    const maxSpeed = Number(speedInput.max);
    const speed = getSpeed();
    const progress = ((speed - minSpeed) / (maxSpeed - minSpeed)) * 100;

    speedValue.textContent = `${speed.toFixed(2)}x`;
    speedInput.style.setProperty("--speed-progress", `${Math.max(0, Math.min(100, progress))}%`);
    speedDecrease.disabled = speed <= minSpeed;
    speedIncrease.disabled = speed >= maxSpeed;
    document.documentElement.style.setProperty(
        "--animation-duration",
        `${350 / speed}ms`
    );
    document.documentElement.style.setProperty(
        "--drop-duration",
        `${DROP_STEP / speed}ms`
    );
}


function stepSpeed(direction) {
    const minSpeed = Number(speedInput.min);
    const maxSpeed = Number(speedInput.max);
    const base = targetSpeed !== null ? targetSpeed : getSpeed();
    let delta;

    if (direction > 0) {
        delta = base < 1 ? 0.25 : base < 4 ? 0.5 : 1;
    } else {
        delta = base <= 1 ? 0.25 : base <= 4 ? 0.5 : 1;
    }

    const next = Math.max(minSpeed, Math.min(maxSpeed, Math.round((base + direction * delta) * 100) / 100));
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


initialForm.addEventListener("submit", function (event) {
    submitRows(event, initialInput, initialError, true);
});

rowsForm.addEventListener("submit", function (event) {
    submitRows(event, rowsInput, rowsError, false);
});

speedInput.addEventListener("input", function () {
    cancelAnimationFrame(speedAnimationFrame);
    targetSpeed = null;
    updateSpeed();
});
speedDecrease.addEventListener("click", function () {
    stepSpeed(-1);
});
speedIncrease.addEventListener("click", function () {
    stepSpeed(1);
});
themeToggle.addEventListener("click", toggleTheme);
window.addEventListener("resize", resizeTriangle);
document.addEventListener("pointerdown", function (event) {
    lastPointerType = event.pointerType;
});
triangle.addEventListener("pointerover", function (event) {
    if (event.pointerType !== "mouse") return;
    const cell = getShowCell(event.target);
    if (cell) setHoveredCell(cell);
});
triangle.addEventListener("pointerout", function (event) {
    if (event.pointerType !== "mouse") return;
    const nextCell = getShowCell(event.relatedTarget);
    if (nextCell === hoveredCell) return;
    if (nextCell) {
        setHoveredCell(nextCell);
        return;
    }
    // Brief grace period avoids flicker when crossing the small gap between separated tiles.
    clearTimeout(clearHoverTimer);
    clearHoverTimer = setTimeout(clearHoveredCell, 45);
});
triangle.addEventListener("focusin", function (event) {
    const cell = getShowCell(event.target);
    if (cell) setHoveredCell(cell);
});
triangle.addEventListener("focusout", function (event) {
    if (!getShowCell(event.relatedTarget)) clearHoveredCell();
});
document.addEventListener("click", function (event) {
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
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        clearHoveredCell();
    }
});
initTheme();
updateSpeed();
