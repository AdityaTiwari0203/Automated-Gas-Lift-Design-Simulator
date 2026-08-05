# Automated Gas Lift Design Simulator 🛢️

A web-based engineering tool designed to automate the continuous gas lift valve spacing procedure, traditionally taught via manual graphical methods (based on **API RP 11V6** and standard industry practices). 

This tool takes well parameters (pressures and fluid gradients) and mathematically determines the precise depths for unloading valves, completely eliminating the need for graph paper and manual plotting.

## 🚀 Features
* **Algorithmic Valve Spacing**: Calculates exact depths for sequential unloading valves based on fluid and gas gradients.
* **Interactive Graphical Profile**: Dynamically plots the Pressure vs. Depth profile using `Plotly.js`, allowing users to visually verify the intersection of the kick-off gas, operating gas, and fluid gradients.
* **Instant Results Table**: Generates a clean data table displaying the calculated depths, tubing pressures, and casing pressures for each valve.
* **Browser-Native**: Runs entirely on the client-side. No backend server installation required.

## 📐 Engineering & Mathematical Background
In traditional Petroleum Engineering training, continuous gas lift design is done geometrically:
1. Plot the **Static Fluid Gradient** starting from the Wellhead Pressure.
2. Plot the **Kick-off Gas Gradient** starting from the Kick-off Pressure.
3. Find the depth where they intersect (Valve 1).
4. Step down using the **Flowing Fluid Gradient** to intersect the **Operating Gas Gradient** for subsequent valves.

This application translates that exact graphical procedure into a robust JavaScript calculation engine, solving for the intersections algebraically:
`Depth = (Gas Pressure - Fluid Pressure) / (Fluid Gradient - Gas Gradient)`

## 💻 Tech Stack
* **Frontend Logic:** Vanilla JavaScript
* **Styling:** CSS3 (Clean, functional light-mode UI)
* **Structure:** HTML5
* **Data Visualization:** Plotly.js

## ⚙️ How to Run
Since this application runs entirely in the browser, no installation or environment setup is required.
1. Clone this repository or download the files.
2. Double-click `index.html` to open it in any modern web browser (Chrome, Edge, Firefox).
3. Input your reservoir parameters and click **"Simulate Valve Spacing"**.

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! If you'd like to add features (such as Intermittent Gas Lift design, or TRO calculations), feel free to fork this repository and submit a pull request.
