document.addEventListener('DOMContentLoaded', function() {
    const hideDimensionsCheckbox = document.getElementById('hideDimensions');
    const lengthInput = document.getElementById('length');
    const largeDiameterInput = document.getElementById('largeDiameter');
    const smallDiameterInput = document.getElementById('smallDiameter');
    const xValuesInput = document.getElementById('xValues');
    const coveValuesInput = document.getElementById('coveValues');
    const exportSettingsButton = document.getElementById('exportSettingsButton');
    const importSettingsInput = document.getElementById('importSettingsInput');
    const importSettingsButton = document.getElementById('importSettingsButton');
    const exportButton = document.getElementById('exportButton');

    function drawShape() {
        const length = parseFloat(lengthInput.value);
        const largeDiameter = parseFloat(largeDiameterInput.value);
        const smallDiameter = parseFloat(smallDiameterInput.value);
        const xValues = xValuesInput.value.split(',').map(Number);
        const coveValues = coveValuesInput.value.split(',').map(pair => pair.split('-').map(Number));

        const scaleFactor = 10;

        const canvas = document.getElementById('shapeCanvas');
        canvas.width = length * scaleFactor + 100; // Adding some padding
        canvas.height = Math.max(largeDiameter, smallDiameter) * scaleFactor + 100; // Adding some padding
        const ctx = canvas.getContext('2d');

        // Clear the canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Calculate the shape dimensions
        const x0 = canvas.width / 2 - (length * scaleFactor) / 2;
        const x1 = canvas.width / 2 + (length * scaleFactor) / 2;
        const y0 = canvas.height / 2;
        const topLarge = y0 - (largeDiameter * scaleFactor) / 2;
        const bottomLarge = y0 + (largeDiameter * scaleFactor) / 2;
        const topSmall = y0 - (smallDiameter * scaleFactor) / 2;
        const bottomSmall = y0 + (smallDiameter * scaleFactor) / 2;

        // Draw the shape
        ctx.beginPath();
        ctx.moveTo(x0, topLarge); // Top of the large diameter line
        ctx.lineTo(x0, bottomLarge); // Bottom of the large diameter line
        ctx.lineTo(x1, bottomSmall); // Bottom of the small diameter line
        ctx.lineTo(x1, topSmall); // Top of the small diameter line
        ctx.closePath();
        ctx.stroke();

        // Add labels for dimensions if the checkbox is not checked
        if (!hideDimensionsCheckbox.checked) {
            ctx.font = '12px Arial';
            ctx.fillStyle = 'black';
            ctx.textAlign = 'center';

            // Label for large diameter
            ctx.fillText(`${largeDiameter} mm`, x0, topLarge - 10);

            // Label for small diameter
            ctx.fillText(`${smallDiameter} mm`, x1, topSmall - 10);

            // Label for length
            ctx.fillText(`${length} mm`, (x0 + x1) / 2, bottomLarge + 20);
        }

        // Draw vertical lines at specified x positions
        xValues.forEach(x => {
            const scaledX = x0 + x * scaleFactor;
            if (scaledX >= x0 && scaledX <= x1) {
                const yTop = topLarge + ((topSmall - topLarge) * (scaledX - x0)) / (x1 - x0);
                const yBottom = bottomLarge + ((bottomSmall - bottomLarge) * (scaledX - x0)) / (x1 - x0);
                ctx.beginPath();
                ctx.moveTo(scaledX, yTop);
                ctx.lineTo(scaledX, yBottom);
                ctx.stroke();
            }
        });

        // Draw shaded areas (coves)
        coveValues.forEach(([shadeStart, shadeEnd]) => {
            if (!isNaN(shadeStart) && !isNaN(shadeEnd)) {
                const scaledShadeStart = x0 + shadeStart * scaleFactor;
                const scaledShadeEnd = x0 + shadeEnd * scaleFactor;
                if (scaledShadeStart >= x0 && scaledShadeEnd <= x1 && scaledShadeStart < scaledShadeEnd) {
                    const yTopStart = topLarge + ((topSmall - topLarge) * (scaledShadeStart - x0)) / (x1 - x0);
                    const yBottomStart = bottomLarge + ((bottomSmall - bottomLarge) * (scaledShadeStart - x0)) / (x1 - x0);
                    const yTopEnd = topLarge + ((topSmall - topLarge) * (scaledShadeEnd - x0)) / (x1 - x0);
                    const yBottomEnd = bottomLarge + ((bottomSmall - bottomLarge) * (scaledShadeEnd - x0)) / (x1 - x0);

                    ctx.fillStyle = 'rgba(128, 128, 128, 0.5)'; // Grey shading with 50% opacity
                    ctx.beginPath();
                    ctx.moveTo(scaledShadeStart, yTopStart);
                    ctx.lineTo(scaledShadeEnd, yTopEnd);
                    ctx.lineTo(scaledShadeEnd, yBottomEnd);
                    ctx.lineTo(scaledShadeStart, yBottomStart);
                    ctx.closePath();
                    ctx.fill();
                }
            }
        });
    }

    hideDimensionsCheckbox.addEventListener('change', drawShape);

    document.getElementById('shapeForm').addEventListener('submit', function(event) {
        event.preventDefault();
        drawShape();
    });

    exportSettingsButton.addEventListener('click', function() {
        const settings = {
            length: lengthInput.value,
            largeDiameter: largeDiameterInput.value,
            smallDiameter: smallDiameterInput.value,
            xValues: xValuesInput.value,
            coveValues: coveValuesInput.value,
            hideDimensions: hideDimensionsCheckbox.checked
        };
        const settingsJSON = JSON.stringify(settings, null, 2);
        const blob = new Blob([settingsJSON], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'settings.json';
        a.click();
        URL.revokeObjectURL(url);
    });

    importSettingsButton.addEventListener('click', function() {
        importSettingsInput.click();
    });

    importSettingsInput.addEventListener('change', function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const settings = JSON.parse(e.target.result);
                lengthInput.value = settings.length;
                largeDiameterInput.value = settings.largeDiameter;
                smallDiameterInput.value = settings.smallDiameter;
                xValuesInput.value = settings.xValues;
                coveValuesInput.value = settings.coveValues;
                hideDimensionsCheckbox.checked = settings.hideDimensions;
                drawShape();
            };
            reader.readAsText(file);
        }
    });

    exportButton.addEventListener('click', function() {
        const canvas = document.getElementById('shapeCanvas');
        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = 'shape.png';
        link.click();
    });
});