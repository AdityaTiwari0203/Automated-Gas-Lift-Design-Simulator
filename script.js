document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('simulator-form');
    const tableBody = document.querySelector('#results-table tbody');

    // Initialize with default plot
    calculateAndPlot();

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        calculateAndPlot();
    });

    function calculateAndPlot() {
        // Get input values
        const Pwh = parseFloat(document.getElementById('pwh').value);
        const Pko = parseFloat(document.getElementById('pko').value);
        const Pso = parseFloat(document.getElementById('pso').value);
        const Gs = parseFloat(document.getElementById('gs').value);
        const Gf = parseFloat(document.getElementById('gf').value);
        const Gg = parseFloat(document.getElementById('gg').value);
        const maxDepth = parseFloat(document.getElementById('depth').value);
        const minSpacing = parseFloat(document.getElementById('min-spacing').value);

        // Validation
        if (Gs <= Gg || Gs <= Gf) {
            alert("Static fluid gradient must be greater than gas and flowing gradients.");
            return;
        }

        let valves = [];
        let currentDepth = 0;
        let n = 1;

        // Calculate Valve 1
        let d1 = (Pko - Pwh) / (Gs - Gg);
        if (d1 > maxDepth) {
            d1 = maxDepth;
        }
        
        let p_tubing_1 = Pwh + Gs * d1; // Initial unloading uses static gradient
        let p_gas_1 = Pko + Gg * d1;
        
        valves.push({
            num: n,
            depth: d1,
            p_tubing: p_tubing_1,
            p_gas: p_gas_1,
            diff: p_gas_1 - p_tubing_1
        });

        currentDepth = d1;
        n++;

        // Calculate subsequent valves
        while (currentDepth < maxDepth) {
            // Tubing pressure at current depth using FLOWING gradient from surface
            let p_tubing_flowing = Pwh + Gf * currentDepth;
            
            // Next depth
            let next_depth = (Pso - p_tubing_flowing + Gs * currentDepth) / (Gs - Gg);
            
            if (next_depth > maxDepth) {
                next_depth = maxDepth;
            }

            // Check minimum spacing
            if (next_depth - currentDepth < minSpacing && next_depth !== maxDepth) {
                // If the spacing is too small, we stop, we've likely reached the optimal injection point
                break;
            }

            let p_tubing_next = p_tubing_flowing + Gs * (next_depth - currentDepth);
            let p_gas_next = Pso + Gg * next_depth;

            valves.push({
                num: n,
                depth: next_depth,
                p_tubing: p_tubing_flowing + Gf * (next_depth - currentDepth), // actual flowing pressure at new depth
                p_gas: p_gas_next,
                diff: p_gas_next - (p_tubing_flowing + Gf * (next_depth - currentDepth))
            });

            currentDepth = next_depth;
            n++;
            
            if (next_depth === maxDepth) break;
            
            // Prevent infinite loops in edge cases
            if (n > 20) break; 
        }

        updateTable(valves);
        drawPlot(Pwh, Pko, Pso, Gs, Gf, Gg, maxDepth, valves);
    }

    function updateTable(valves) {
        tableBody.innerHTML = '';
        valves.forEach(v => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${v.num}</td>
                <td>${v.depth.toFixed(1)}</td>
                <td>${v.p_tubing.toFixed(1)}</td>
                <td>${v.p_gas.toFixed(1)}</td>
                <td>${v.diff.toFixed(1)}</td>
            `;
            tableBody.appendChild(row);
        });
    }

    function drawPlot(Pwh, Pko, Pso, Gs, Gf, Gg, maxDepth, valves) {
        const layout = {
            title: 'Gas Lift Pressure-Depth Profile',
            paper_bgcolor: 'white',
            plot_bgcolor: '#f8f9fa',
            font: { color: '#212529', family: 'Arial, sans-serif' },
            xaxis: {
                title: 'Pressure (psi)',
                gridcolor: '#dee2e6',
                zerolinecolor: '#adb5bd',
                side: 'top' // Pressure usually on top in PetE
            },
            yaxis: {
                title: 'Depth (ft)',
                autorange: 'reversed', // Depth increases downwards
                gridcolor: '#dee2e6',
                zerolinecolor: '#adb5bd'
            },
            margin: { t: 60, r: 20, b: 20, l: 60 },
            showlegend: true,
            legend: { x: 0.7, y: 0.1, bgcolor: 'rgba(255,255,255,0.9)', bordercolor: '#dee2e6', borderwidth: 1 }
        };

        // Trace 1: Static Gradient
        const traceStatic = {
            x: [Pwh, Pwh + Gs * maxDepth],
            y: [0, maxDepth],
            mode: 'lines',
            name: 'Static Fluid Gradient',
            line: { color: '#3b82f6', width: 2, dash: 'dot' }
        };

        // Trace 2: Flowing Gradient
        const traceFlowing = {
            x: [Pwh, Pwh + Gf * maxDepth],
            y: [0, maxDepth],
            mode: 'lines',
            name: 'Flowing Tubing Gradient',
            line: { color: '#0ea5e9', width: 2 }
        };

        // Trace 3: Kick-off Gas
        const traceKickoff = {
            x: [Pko, Pko + Gg * maxDepth],
            y: [0, maxDepth],
            mode: 'lines',
            name: 'Kick-off Gas Gradient',
            line: { color: '#ef4444', width: 2, dash: 'dash' }
        };

        // Trace 4: Operating Gas
        const traceOperating = {
            x: [Pso, Pso + Gg * maxDepth],
            y: [0, maxDepth],
            mode: 'lines',
            name: 'Operating Gas Gradient',
            line: { color: '#f59e0b', width: 2 }
        };

        // Trace 5: Valves
        const traceValves = {
            x: valves.map(v => v.p_gas),
            y: valves.map(v => v.depth),
            mode: 'markers+text',
            name: 'Valves',
            text: valves.map(v => `V${v.num}`),
            textposition: 'middle right',
            marker: { color: '#10b981', size: 10, symbol: 'diamond' }
        };
        
        // Add horizontal lines for valve differentials
        const valveLines = valves.map(v => {
            return {
                x: [v.p_tubing, v.p_gas],
                y: [v.depth, v.depth],
                mode: 'lines',
                showlegend: false,
                line: { color: '#10b981', width: 1, dash: 'dot' },
                hoverinfo: 'skip'
            };
        });

        const data = [traceStatic, traceFlowing, traceKickoff, traceOperating, traceValves, ...valveLines];

        Plotly.newPlot('plot-area', data, layout, {responsive: true});
    }
});
