const sketch = require("./sketch");

const loop = function (simulation) {
    while (sketch.running()) {
        sketch.update(simulation);
        sketch.draw(simulation);
    }
};

const main = function () {
    const simulation = sketch.setup();
    loop(simulation);
    sketch.teardown();
};

main();