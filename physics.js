const getRandomDirections = () => {
    return Math.random() < 0.5 ? [1, -1] : [-1, 1];
};

const isValidPosition = (row, column, worldConfig) => {
    return row >= 0 && row < worldConfig.rows && column >= 0 && column < worldConfig.columns;
};

const canMoveInto = (particle, allowedParticles) => {
    for (let i = 0; i < allowedParticles.length; i++) {
        if (particle === allowedParticles[i]) {
            return true;
        }
    }

    return false;
};

const moveParticle = (grid, row, column, nextRow, nextColumn, particle) => {
    const temp = grid[nextRow][nextColumn];
    grid[nextRow][nextColumn] = particle;
    grid[row][column] = temp;
};

const updateFallingParticle = (simulation, row, column, particle, allowedParticles) => {
    const worldConfig = simulation.worldConfig;
    const grid = simulation.grid;
    const directions = getRandomDirections();

    for (let i = 0; i < 2; i++) {
        const nextColumn = column + directions[i];

        if (isValidPosition(row + 1, nextColumn, worldConfig) && canMoveInto(grid[row + 1][nextColumn], allowedParticles)) {
            moveParticle(grid, row, column, row + 1, nextColumn, particle);
            return true;
        }
    }

    return false;
};

const updateHorizontalMovement = (simulation, row, column, particle) => {
    const worldConfig = simulation.worldConfig;
    const grid = simulation.grid;
    const directions = getRandomDirections();

    for (let i = 0; i < 2; i++) {
        const nextColumn = column + directions[i];

        if (isValidPosition(row, nextColumn, worldConfig) && grid[row][nextColumn] === worldConfig.nothing) {
            moveParticle(grid, row, column, row, nextColumn, particle);
            return true;
        }
    }

    return false;
};

const updateSandPhysics = (simulation) => {
    const worldConfig = simulation.worldConfig;
    const grid = simulation.grid;
    const allowedParticles = [worldConfig.nothing, worldConfig.water, worldConfig.oil];

    for (let row = worldConfig.rows - 2; row >= 0; row--) {
        const leftToRight = Math.random() < 0.5;

        for (let i = 0; i < worldConfig.columns; i++) {
            const column = leftToRight ? i : worldConfig.columns - 1 - i;

            if (grid[row][column] !== worldConfig.sand) continue;

            if (canMoveInto(grid[row + 1][column], allowedParticles)) {
                moveParticle(grid, row, column, row + 1, column, worldConfig.sand);
                continue;
            }

            updateFallingParticle(simulation, row, column, worldConfig.sand, allowedParticles);
        }
    }
};

const updateWaterPhysics = (simulation) => {
    const worldConfig = simulation.worldConfig;
    const grid = simulation.grid;
    const allowedParticles = [worldConfig.nothing, worldConfig.oil];

    for (let row = worldConfig.rows - 2; row >= 0; row--) {
        const leftToRight = Math.random() < 0.5;

        for (let i = 0; i < worldConfig.columns; i++) {
            const column = leftToRight ? i : worldConfig.columns - 1 - i;

            if (grid[row][column] !== worldConfig.water) continue;

            if (canMoveInto(grid[row + 1][column], allowedParticles)) {
                moveParticle(grid, row, column, row + 1, column, worldConfig.water);
                continue;
            }

            if (updateFallingParticle(simulation, row, column, worldConfig.water, allowedParticles)) continue;

            updateHorizontalMovement(simulation, row, column, worldConfig.water);
        }
    }
};

const updateOilPhysics = (simulation) => {
    const worldConfig = simulation.worldConfig;
    const grid = simulation.grid;
    const allowedParticles = [worldConfig.nothing];

    for (let row = worldConfig.rows - 2; row >= 0; row--) {
        const leftToRight = Math.random() < 0.5;

        for (let i = 0; i < worldConfig.columns; i++) {
            const column = leftToRight ? i : worldConfig.columns - 1 - i;

            if (grid[row][column] !== worldConfig.oil) continue;

            if (grid[row + 1][column] === worldConfig.nothing) {
                moveParticle(grid, row, column, row + 1, column, worldConfig.oil);
                continue;
            }

            if (updateFallingParticle(simulation, row, column, worldConfig.oil, allowedParticles)) continue;

            updateHorizontalMovement(simulation, row, column, worldConfig.oil);
        }
    }
};

const updateFirePhysics = (simulation) => {
    const worldConfig = simulation.worldConfig;
    const grid = simulation.grid;
    const fireLife = simulation.fireLife;
    const temperature = simulation.temperature;
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    const spreadDirections = [[-1, 0], [-1, -1], [-1, 1], [0, -1], [0, 1]];

    for (let row = 1; row < worldConfig.rows; row++) {
        const leftToRight = Math.random() < 0.5;

        for (let i = 0; i < worldConfig.columns; i++) {
            const column = leftToRight ? i : worldConfig.columns - 1 - i;

            if (grid[row][column] !== worldConfig.fire) continue;

            let extinguished = false;

            for (let i = 0; i < directions.length; i++) {
                const nextRow = row + directions[i][0];
                const nextColumn = column + directions[i][1];

                if (!isValidPosition(nextRow, nextColumn, worldConfig)) continue;

                if (grid[nextRow][nextColumn] === worldConfig.water) {
                    extinguished = true;
                    break;
                }

                if (grid[nextRow][nextColumn] === worldConfig.oil) {
                    grid[nextRow][nextColumn] = worldConfig.fire;
                    fireLife[nextRow][nextColumn] = 30;
                    temperature[nextRow][nextColumn] = 250;
                }
            }

            if (extinguished) {
                grid[row][column] = worldConfig.nothing;
                fireLife[row][column] = 0;
                temperature[row][column] = 20;
                continue;
            }

            fireLife[row][column]--;

            if (fireLife[row][column] <= 0) {
                grid[row][column] = worldConfig.nothing;
                continue;
            }

            for (let i = 0; i < spreadDirections.length; i++) {
                const nextRow = row + spreadDirections[i][0];
                const nextColumn = column + spreadDirections[i][1];

                if (isValidPosition(nextRow, nextColumn, worldConfig)
                    && grid[nextRow][nextColumn] === worldConfig.nothing
                    && Math.random() < 0.025) { // Fire random spreading
                    grid[nextRow][nextColumn] = worldConfig.fire;
                    fireLife[nextRow][nextColumn] = 30;
                    temperature[nextRow][nextColumn] = 250;
                }
            }

            if (row > 0 && grid[row - 1][column] === worldConfig.nothing && Math.random() < 0.4) { // Fire rises
                grid[row - 1][column] = worldConfig.fire;
                fireLife[row - 1][column] = fireLife[row][column];
                temperature[row - 1][column] = temperature[row][column];
                grid[row][column] = worldConfig.nothing;
                fireLife[row][column] = 0;
            }
        }
    }
};

const updateTemperature = (simulation) => {
    const worldConfig = simulation.worldConfig;
    const grid = simulation.grid;
    const temperature = simulation.temperature;
    const newTemperature = [];
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    for (let row = 0; row < worldConfig.rows; row++) {
        const currentRow = [];

        for (let column = 0; column < worldConfig.columns; column++) {
            currentRow.push(temperature[row][column]);
        }

        newTemperature.push(currentRow);
    }

    for (let row = 0; row < worldConfig.rows; row++) {
        for (let column = 0; column < worldConfig.columns; column++) {
            const currentTemp = temperature[row][column];

            let totalHeat = 0;
            let neighbors = 0;

            for (let i = 0; i < directions.length; i++) {
                const nextRow = row + directions[i][0];
                const nextColumn = column + directions[i][1];

                if (!isValidPosition(nextRow, nextColumn, worldConfig)) continue;

                totalHeat += temperature[nextRow][nextColumn];
                neighbors++;
            }

            if (neighbors > 0) {
                const averageTemp = totalHeat / neighbors;
                newTemperature[row][column] += (averageTemp - currentTemp) * 0.08;
                // move temperature towards the average temperature
                // decreasing and increasing of temperature
            }

            if (grid[row][column] === worldConfig.fire) { newTemperature[row][column] += 15; }
            if (grid[row][column] === worldConfig.water) { newTemperature[row][column] += (20 - currentTemp) * 0.05; }
            if (grid[row][column] === worldConfig.oil) { newTemperature[row][column] += (20 - currentTemp) * 0.001; }
            if (grid[row][column] !== worldConfig.fire) { newTemperature[row][column] += (20 - currentTemp) * 0.002; }
        }
    }

    for (let row = 0; row < worldConfig.rows; row++) {
        for (let column = 0; column < worldConfig.columns; column++) {
            temperature[row][column] = newTemperature[row][column];
        }
    }
};

const updateFireTemperature = (simulation) => {
    const worldConfig = simulation.worldConfig;
    const grid = simulation.grid;
    const temperature = simulation.temperature;
    const fireLife = simulation.fireLife;

    for (let row = 0; row < worldConfig.rows; row++) {
        for (let column = 0; column < worldConfig.columns; column++) {
            if (grid[row][column] === worldConfig.fire && temperature[row][column] < 100) {
                grid[row][column] = worldConfig.nothing;
                fireLife[row][column] = 0;
            }

            if (grid[row][column] === worldConfig.nothing && temperature[row][column] > 180 && Math.random() < 0.01) {
                grid[row][column] = worldConfig.fire;
                fireLife[row][column] = 30;
                temperature[row][column] = 250;
            }
        }
    }
};

const updatePhysics = (simulation) => {
    updateTemperature(simulation);
    updateWaterPhysics(simulation);
    updateOilPhysics(simulation);
    updateSandPhysics(simulation);
    updateFirePhysics(simulation);
    updateFireTemperature(simulation);
};

module.exports = {
    updateSandPhysics,
    updateWaterPhysics,
    updateOilPhysics,
    updateFirePhysics,
    updateTemperature,
    updateFireTemperature,
    updatePhysics
};