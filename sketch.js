const r = require("raylib");
const { createGrid, drawWorldGrid } = require("./grid");
const { updatePhysics } = require("./physics");

const running = function () {
    return !r.WindowShouldClose();
};

const setup = function () {
    const windowConfig = { width: 800, height: 800, fps: 60 };
    const worldConfig = { rows: 200, columns: 200, nothing: 0, sand: 1, water: 2, fire: 3, oil: 4 };
    const brushConfig = { size: 3, selectedElement: worldConfig.sand };
    const cellSize = {
        width: Math.floor(windowConfig.width / worldConfig.columns),
        height: Math.floor(windowConfig.height / worldConfig.rows)
    };
    const grid = createGrid(worldConfig, worldConfig.nothing);
    const fireLife = createGrid(worldConfig, 0);
    const temperature = createGrid(worldConfig, 20);
    const colors = {
        background: { r: 23, g: 26, b: 33, a: 255 },
        sand: { r: 232, g: 180, b: 74, a: 255 },
        water: { r: 102, g: 191, b: 255, a: 255 },
        fire: { r: 255, g: 100, b: 20, a: 255 },
        fireHot: { r: 255, g: 220, b: 40, a: 255 },
        oil: { r: 145, g: 100, b: 45, a: 255 },
        gridLines: { r: 23, g: 26, b: 33, a: 255 },
        // gridLines: { r: 52, g: 59, b: 73, a: 255 },
        white: { r: 255, g: 255, b: 255, a: 255 }
    };

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(windowConfig.width, windowConfig.height, "MatterLab");
    r.SetTargetFPS(windowConfig.fps);

    return { windowConfig, worldConfig, brushConfig, cellSize, grid, fireLife, temperature, colors, showTemperature: true };
};

const handleElementSelection = function (simulation) {
    const worldConfig = simulation.worldConfig;
    const brushConfig = simulation.brushConfig;
    const keys = [r.KEY_ONE, r.KEY_TWO, r.KEY_THREE, r.KEY_FOUR, r.KEY_FIVE];
    const elements = [worldConfig.nothing, worldConfig.sand, worldConfig.water, worldConfig.fire, worldConfig.oil];

    for (let i = 0; i < keys.length; i++) {
        if (r.IsKeyPressed(keys[i])) brushConfig.selectedElement = elements[i];
    }

    if (r.IsKeyPressed(r.KEY_T)) simulation.showTemperature = !simulation.showTemperature;
};

const isValidPosition = function (row, column, worldConfig) {
    return row >= 0 && row < worldConfig.rows && column >= 0 && column < worldConfig.columns;
};

const updateParticleData = function (simulation, row, column) {
    const selected = simulation.brushConfig.selectedElement;
    const worldConfig = simulation.worldConfig;

    if (selected === worldConfig.fire) {
        simulation.fireLife[row][column] = 30;
        simulation.temperature[row][column] = 250;
    } else if (selected === worldConfig.nothing) {
        simulation.fireLife[row][column] = 0;
        simulation.temperature[row][column] = 20;
    }
};

const paintBrush = function (simulation, row, column) {
    const worldConfig = simulation.worldConfig;
    const brushConfig = simulation.brushConfig;

    if (!isValidPosition(row, column, worldConfig)) return;

    simulation.grid[row][column] = brushConfig.selectedElement;
    updateParticleData(simulation, row, column);
};

const handleMouseInput = function (simulation) {
    if (!r.IsMouseButtonDown(r.MOUSE_BUTTON_LEFT)) return;

    const mouse = r.GetMousePosition();
    const cellSize = simulation.cellSize;
    const brushConfig = simulation.brushConfig;

    const centerColumn = Math.floor(mouse.x / cellSize.width);
    const centerRow = Math.floor(mouse.y / cellSize.height);
    const offset = Math.floor(brushConfig.size / 2);

    for (let row = centerRow - offset; row <= centerRow + offset; row++) {
        for (let column = centerColumn - offset; column <= centerColumn + offset; column++) {
            paintBrush(simulation, row, column);
        }
    }
};

const update = function (simulation) {
    handleElementSelection(simulation);
    handleMouseInput(simulation);
    updatePhysics(simulation);
};

const getSelectedElement = function (simulation) {
    const selected = simulation.brushConfig.selectedElement;
    const worldConfig = simulation.worldConfig;
    const colors = simulation.colors;

    const elements = [
        { id: worldConfig.sand, name: "SAND", color: colors.sand },
        { id: worldConfig.water, name: "WATER", color: colors.water },
        { id: worldConfig.fire, name: "FIRE", color: colors.fire },
        { id: worldConfig.oil, name: "OIL", color: colors.oil },
        { id: worldConfig.nothing, name: "ERASER", color: colors.white }
    ];

    for (let i = 0; i < elements.length; i++) {
        if (elements[i].id === selected) {
            return elements[i];
        }
    }

    return { name: "UNKNOWN", color: colors.white };
};

const drawUI = function (simulation) {
    const colors = simulation.colors;
    const selected = getSelectedElement(simulation);

    r.DrawRectangle(10, 10, 350, 100, { r: 15, g: 18, b: 25, a: 230 });

    r.DrawText("MatterLab", 20, 17, 18, colors.white);
    r.DrawText("SELECTED: " + selected.name, 20, 45, 16, selected.color);
    r.DrawText("TEMPERATURE: " + (simulation.showTemperature ? "ON" : "OFF"), 20, 70, 14, colors.white);
    r.DrawText("[1] ERASE [2] SAND [3] WATER\n[4] FIRE [5] OIL [T] HEAT", 10, 748, 15, colors.white);
};

const draw = function (simulation) {
    r.BeginDrawing();
    r.ClearBackground(simulation.colors.background);

    drawWorldGrid(simulation);
    drawUI(simulation);

    r.EndDrawing();
};

const teardown = function () {
    r.CloseWindow();
};

module.exports = {
    running,
    setup,
    update,
    draw,
    teardown
};
