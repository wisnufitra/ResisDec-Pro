// DATABASE WARNA & NILAI
const colors = [
    { name: "black", val: 0, mul: 1, tol: null, hex: "#000000", text: "white" },
    { name: "brown", val: 1, mul: 10, tol: 1, ppm: 100, hex: "#593110", text: "white" },
    { name: "red", val: 2, mul: 100, tol: 2, ppm: 50, hex: "#dc2626", text: "white" },
    { name: "orange", val: 3, mul: 1000, tol: null, ppm: 15, hex: "#ea580c", text: "white" },
    { name: "yellow", val: 4, mul: 10000, tol: null, ppm: 25, hex: "#facc15", text: "black" },
    { name: "green", val: 5, mul: 100000, tol: 0.5, ppm: null, hex: "#16a34a", text: "white" },
    { name: "blue", val: 6, mul: 1000000, tol: 0.25, ppm: 10, hex: "#2563eb", text: "white" },
    { name: "violet", val: 7, mul: 10000000, tol: 0.1, ppm: 5, hex: "#7c3aed", text: "white" },
    { name: "gray", val: 8, mul: null, tol: 0.05, ppm: null, hex: "#4b5563", text: "white" },
    { name: "white", val: 9, mul: null, tol: null, ppm: null, hex: "#ffffff", text: "black" },
    { name: "gold", val: null, mul: 0.1, tol: 5, ppm: null, hex: "#eab308", text: "black" },
    { name: "silver", val: null, mul: 0.01, tol: 10, ppm: null, hex: "#cbd5e1", text: "black" }
];

// STATE APLIKASI
let currentBands = 4;
let selection = {
    b1: 1, // Brown (Default)
    b2: 0, // Black
    b3: 0, // Black
    bm: 2, // Red (x100 -> 1k Ohm)
    bt: 10, // Gold (5%)
    bp: 1  // Brown (100ppm)
};

// INITIALIZATION
document.addEventListener("DOMContentLoaded", () => {
    renderPalettes();
    updateUI();
});

// 1. RENDER TOMBOL WARNA
function renderPalettes() {
    createPalette('p-b1', 'b1', c => c.val !== null);
    createPalette('p-b2', 'b2', c => c.val !== null);
    createPalette('p-b3', 'b3', c => c.val !== null);
    createPalette('p-bm', 'bm', c => c.mul !== null);
    createPalette('p-bt', 'bt', c => c.tol !== null);
    createPalette('p-bp', 'bp', c => c.ppm !== null);
}

function createPalette(elementId, key, filterFn) {
    const container = document.getElementById(elementId);
    container.innerHTML = "";
    
    colors.forEach((color, index) => {
        if (filterFn(color)) {
            const btn = document.createElement("div");
            btn.className = `color-btn ${selection[key] === index ? 'selected' : ''}`;
            btn.style.backgroundColor = color.hex;
            btn.title = color.name;
            btn.dataset.index = index;
            
            btn.onclick = () => {
                selection[key] = index;
                // Update kelas selected
                container.querySelectorAll('.color-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                calculate();
            };
            
            container.appendChild(btn);
        }
    });
}

// 2. LOGIKA GANTI MODE (4/5/6 Bands)
function setBands(num) {
    currentBands = num;
    
    // Update tombol aktif
    document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // Show/Hide Elements
    const b3Vis = document.getElementById('b3');
    const b3Group = document.getElementById('group-b3');
    const bpVis = document.getElementById('bp');
    const bpGroup = document.getElementById('group-bp');
    const resultPpm = document.getElementById('result-ppm');

    if (num === 4) {
        b3Vis.classList.add('hidden');
        b3Group.classList.add('hidden');
        bpVis.classList.add('hidden');
        bpGroup.classList.add('hidden');
        resultPpm.classList.add('hidden');
    } else if (num === 5) {
        b3Vis.classList.remove('hidden');
        b3Group.classList.remove('hidden');
        bpVis.classList.add('hidden');
        bpGroup.classList.add('hidden');
        resultPpm.classList.add('hidden');
    } else {
        b3Vis.classList.remove('hidden');
        b3Group.classList.remove('hidden');
        bpVis.classList.remove('hidden');
        bpGroup.classList.remove('hidden');
        resultPpm.classList.remove('hidden');
    }

    calculate();
}

// 3. KALKULASI UTAMA & UPDATE VISUAL
function calculate() {
    let ohms = 0;
    
    // Ambil Data Warna
    const c1 = colors[selection.b1];
    const c2 = colors[selection.b2];
    const c3 = colors[selection.b3];
    const cm = colors[selection.bm];
    const ct = colors[selection.bt];
    const cp = colors[selection.bp];

    // Rumus
    if (currentBands === 4) {
        // (Band1 Band2) * Multiplier
        let base = (c1.val * 10) + c2.val;
        ohms = base * cm.mul;
    } else {
        // (Band1 Band2 Band3) * Multiplier
        let base = (c1.val * 100) + (c2.val * 10) + c3.val;
        ohms = base * cm.mul;
    }

    // Update Teks Hasil
    document.getElementById('result-value').innerText = formatResistor(ohms);
    document.getElementById('result-tolerance').innerText = `±${ct.tol}%`;
    
    if (currentBands === 6) {
        document.getElementById('result-ppm').innerText = `${cp.ppm} ppm/°C`;
    }

    // Update Warna Gelang di Visual
    updateBandColor('b1', c1.hex);
    updateBandColor('b2', c2.hex);
    updateBandColor('b3', c3.hex);
    updateBandColor('bm', cm.hex);
    updateBandColor('bt', ct.hex);
    updateBandColor('bp', cp.hex);
}

function updateBandColor(id, hex) {
    document.getElementById(id).style.backgroundColor = hex;
    // Efek glossy pada gelang
    document.getElementById(id).style.boxShadow = `inset -2px 0 5px rgba(0,0,0,0.3), inset 2px 0 5px rgba(255,255,255,0.2)`;
}

// 4. FORMAT ANGKA (Ohm -> kOhm -> MOhm)
function formatResistor(ohms) {
    if (ohms >= 1000000) {
        return (ohms / 1000000).toLocaleString('en-US', { maximumFractionDigits: 2 }) + " MΩ";
    } else if (ohms >= 1000) {
        return (ohms / 1000).toLocaleString('en-US', { maximumFractionDigits: 2 }) + " kΩ";
    } else {
        return ohms.toLocaleString('en-US', { maximumFractionDigits: 2 }) + " Ω";
    }
}

// Initial Call
function updateUI() {
    calculate();
}