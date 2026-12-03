const r = require("raylib");

const createGrid = function (worldConfig, defaultValue) {
    const grid = [];

    for (let row = 0; row < worldConfig.rows; row++) {
        const currentRow = [];

        for (let column = 0; column < worldConfig.columns; column++) {
            currentRow.push(defaultValue);
        }

        grid.push(currentRow);
    }

    return grid;
};


const drawWorldGrid = function (simulation) {
    const worldConfig = simulation.worldConfig;
    const cellSize = simulation.cellSize;
    const grid = simulation.grid;
    const colors = simulation.colors;
    const temperature = simulation.temperature;

    for (let row = 0; row < worldConfig.rows; row++) {
        for (let column = 0; column < worldConfig.columns; column++) {
            const x = column * cellSize.width;
            const y = row * cellSize.height;

            const element = grid[row][column];

            if (element === worldConfig.sand) { r.DrawRectangle(x, y, cellSize.width, cellSize.height, colors.sand); }
            else if (element === worldConfig.water) { r.DrawRectangle(x, y, cellSize.width, cellSize.height, colors.water); }
            else if (element === worldConfig.fire) {
                let fireColor = colors.fire;
                if (Math.random() < 0.5) { fireColor = colors.fireHot; }
                r.DrawRectangle(x, y, cellSize.width, cellSize.height, fireColor);
            }
            else if (element === worldConfig.oil) { r.DrawRectangle(x, y, cellSize.width, cellSize.height, colors.oil); }

            if (simulation.showTemperature) {
                const temp = temperature[row][column];

                if (temp > 30) {
                    let intensity = (temp - 30) * 0.4;

                    if (intensity > 150) { intensity = 150; }

                    r.DrawRectangle(x, y, cellSize.width, cellSize.height, { r: 255, g: 40, b: 0, a: intensity });
                }
            }

            r.DrawRectangleLines(x, y, cellSize.width, cellSize.height, colors.gridLines);
        }
    }
};


module.exports = {
    createGrid,
    drawWorldGrid
};