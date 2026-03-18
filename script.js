// State management
let tabs = {};
let tabCount = 0;
let currentTabId = null;

class TextEditorTab {
    constructor(id, name) {
        this.id = id;
        this.name = name;
        this.content = '';
        this.file = null;
        this.backgroundType = 'dots';
        this.fontFamily = 'Arial';
        this.fontSize = 14;
        this.fontBold = false;
        this.fontItalic = false;
        this.fontColor = '#000000';
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    addNewTab();
    setupPatternPreviews();
    setupMenuClosing();
});

// Tab Management
function addNewTab() {
    tabCount++;
    const tabId = `tab-${tabCount}`;
    const tabName = `Page ${tabCount}`;
    
    const tab = new TextEditorTab(tabId, tabName);
    tabs[tabId] = tab;
    
    // Create tab button
    const tabsContainer = document.getElementById('tabs');
    const tabButton = document.createElement('div');
    tabButton.className = 'tab active';
    tabButton.id = `btn-${tabId}`;
    tabButton.innerHTML = `
        ${tabName}
        <span class="tab-close" onclick="closeTabById('${tabId}')">×</span>
    `;
    tabButton.onclick = () => switchTab(tabId);
    tabsContainer.appendChild(tabButton);
    
    // Create textarea
    const tabContent = document.getElementById('tabContent');
    const pane = document.createElement('div');
    pane.className = 'tab-pane active';
    pane.id = `pane-${tabId}`;
    
    const textarea = document.createElement('textarea');
    textarea.id = `text-${tabId}`;
    textarea.placeholder = 'Start typing...';
    textarea.style.backgroundColor = '#ffffff';
    textarea.style.color = '#000000';
    textarea.style.fontFamily = 'Arial, sans-serif';
    textarea.style.fontSize = '14px';
    
    pane.appendChild(textarea);
    tabContent.appendChild(pane);
    
    // Deactivate other tabs
    document.querySelectorAll('.tab').forEach(t => {
        if (t.id !== `btn-${tabId}`) {
            t.classList.remove('active');
        }
    });
    
    document.querySelectorAll('.tab-pane').forEach(p => {
        if (p.id !== `pane-${tabId}`) {
            p.classList.remove('active');
        }
    });
    
    currentTabId = tabId;
    applyBackgroundPattern(tabId, 'dots');
    
    // Add event listener for textarea changes
    textarea.addEventListener('input', function() {
        tabs[tabId].content = this.value;
    });
    
    // Store initial content
    tabs[tabId].content = textarea.value;
}

function switchTab(tabId) {
    if (!tabs[tabId]) return;
    
    // Update all tab buttons
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(`btn-${tabId}`).classList.add('active');
    
    // Update all panes
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
    });
    document.getElementById(`pane-${tabId}`).classList.add('active');
    
    currentTabId = tabId;
}

function closeTab() {
    if (currentTabId) {
        closeTabById(currentTabId);
    }
}

function closeTabById(tabId) {
    if (!tabs[tabId]) return;
    
    delete tabs[tabId];
    
    const tabBtn = document.getElementById(`btn-${tabId}`);
    const pane = document.getElementById(`pane-${tabId}`);
    
    if (tabBtn) tabBtn.remove();
    if (pane) pane.remove();
    
    // Switch to another tab if available
    const remainingTabs = Object.keys(tabs);
    if (remainingTabs.length > 0) {
        switchTab(remainingTabs[0]);
    } else {
        currentTabId = null;
    }
}

// Text Editor Functions
function getTextarea() {
    if (!currentTabId) return null;
    return document.getElementById(`text-${currentTabId}`);
}

function cutText() {
    const textarea = getTextarea();
    if (textarea && textarea.selectionStart !== textarea.selectionEnd) {
        const selected = textarea.value.substring(textarea.selectionStart, textarea.selectionEnd);
        navigator.clipboard.writeText(selected);
        textarea.value = textarea.value.substring(0, textarea.selectionStart) + 
                        textarea.value.substring(textarea.selectionEnd);
        tabs[currentTabId].content = textarea.value;
    }
}

function copyText() {
    const textarea = getTextarea();
    if (textarea && textarea.selectionStart !== textarea.selectionEnd) {
        const selected = textarea.value.substring(textarea.selectionStart, textarea.selectionEnd);
        navigator.clipboard.writeText(selected);
    }
}

function pasteText() {
    const textarea = getTextarea();
    if (textarea) {
        navigator.clipboard.readText().then(text => {
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            textarea.value = textarea.value.substring(0, start) + text + textarea.value.substring(end);
            textarea.selectionStart = textarea.selectionEnd = start + text.length;
            tabs[currentTabId].content = textarea.value;
        });
    }
}

// File Operations
function openFile() {
    document.getElementById('fileInput').click();
}

document.getElementById('fileInput').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const textarea = getTextarea();
            if (textarea) {
                textarea.value = event.target.result;
                tabs[currentTabId].content = event.target.result;
                tabs[currentTabId].file = file.name;
                
                // Update tab name
                const tabBtn = document.getElementById(`btn-${currentTabId}`);
                tabBtn.innerHTML = `
                    ${file.name}
                    <span class="tab-close" onclick="closeTabById('${currentTabId}')">×</span>
                `;
            }
        };
        reader.readAsText(file);
    }
});

function saveFile() {
    if (!currentTabId) return;
    
    const tab = tabs[currentTabId];
    if (tab.file) {
        downloadFile(tab.content, tab.file);
    } else {
        saveFileAs();
    }
}

function saveFileAs() {
    if (!currentTabId) return;
    
    const tab = tabs[currentTabId];
    const filename = prompt('Enter filename:', `document-${tabCount}.txt`);
    
    if (filename) {
        downloadFile(tab.content, filename);
        tab.file = filename;
        
        // Update tab name
        const tabBtn = document.getElementById(`btn-${currentTabId}`);
        tabBtn.innerHTML = `
            ${filename}
            <span class="tab-close" onclick="closeTabById('${currentTabId}')">×</span>
        `;
    }
}

function downloadFile(content, filename) {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    alert('File saved successfully!');
}

// Font Dialog
function openFontDialog() {
    const tab = tabs[currentTabId];
    if (!tab) return;
    
    document.getElementById('fontFamily').value = tab.fontFamily;
    document.getElementById('fontSize').value = tab.fontSize;
    document.getElementById('fontBold').checked = tab.fontBold;
    document.getElementById('fontItalic').checked = tab.fontItalic;
    
    document.getElementById('fontDialog').classList.add('show');
}

function closeFontDialog() {
    document.getElementById('fontDialog').classList.remove('show');
}

function applyFont() {
    if (!currentTabId) return;
    
    const tab = tabs[currentTabId];
    tab.fontFamily = document.getElementById('fontFamily').value;
    tab.fontSize = parseInt(document.getElementById('fontSize').value);
    tab.fontBold = document.getElementById('fontBold').checked;
    tab.fontItalic = document.getElementById('fontItalic').checked;
    
    const textarea = getTextarea();
    if (textarea) {
        let fontStyle = tab.fontFamily;
        if (tab.fontBold) fontStyle = `bold ${fontStyle}`;
        if (tab.fontItalic) fontStyle = `italic ${fontStyle}`;
        
        textarea.style.fontFamily = `"${tab.fontFamily}", sans-serif`;
        textarea.style.fontSize = `${tab.fontSize}px`;
        textarea.style.fontWeight = tab.fontBold ? 'bold' : 'normal';
        textarea.style.fontStyle = tab.fontItalic ? 'italic' : 'normal';
    }
    
    closeFontDialog();
}

// Font Color
function openFontColorPicker() {
    const tab = tabs[currentTabId];
    if (!tab) return;
    
    document.getElementById('colorPicker').value = tab.fontColor;
    document.getElementById('colorDialog').classList.add('show');
}

function closeColorDialog() {
    document.getElementById('colorDialog').classList.remove('show');
}

function applyFontColor() {
    if (!currentTabId) return;
    
    const color = document.getElementById('colorPicker').value;
    tabs[currentTabId].fontColor = color;
    
    const textarea = getTextarea();
    if (textarea) {
        textarea.style.color = color;
    }
    
    closeColorDialog();
}

// Background Patterns
function openBackgroundDialog() {
    document.getElementById('backgroundDialog').classList.add('show');
}

function closeBackgroundDialog() {
    document.getElementById('backgroundDialog').classList.remove('show');
}

function setupPatternPreviews() {
    // Dots pattern
    const dotsCvs = document.createElement('canvas');
    dotsCvs.width = 100;
    dotsCvs.height = 100;
    const dotsCtx = dotsCvs.getContext('2d');
    dotsCtx.fillStyle = 'white';
    dotsCtx.fillRect(0, 0, 100, 100);
    dotsCtx.fillStyle = 'lightblue';
    for (let x = 0; x < 100; x += 15) {
        for (let y = 0; y < 100; y += 15) {
            dotsCtx.beginPath();
            dotsCtx.arc(x, y, 2, 0, Math.PI * 2);
            dotsCtx.fill();
        }
    }
    document.getElementById('patternDots').style.backgroundImage = `url(${dotsCvs.toDataURL()})`;
    document.getElementById('patternDots').style.backgroundRepeat = 'repeat';
    
    // Grid pattern
    const gridCvs = document.createElement('canvas');
    gridCvs.width = 100;
    gridCvs.height = 100;
    const gridCtx = gridCvs.getContext('2d');
    gridCtx.fillStyle = 'white';
    gridCtx.fillRect(0, 0, 100, 100);
    gridCtx.strokeStyle = 'lightgray';
    gridCtx.lineWidth = 1;
    for (let x = 0; x <= 100; x += 20) {
        gridCtx.beginPath();
        gridCtx.moveTo(x, 0);
        gridCtx.lineTo(x, 100);
        gridCtx.stroke();
    }
    for (let y = 0; y <= 100; y += 20) {
        gridCtx.beginPath();
        gridCtx.moveTo(0, y);
        gridCtx.lineTo(100, y);
        gridCtx.stroke();
    }
    document.getElementById('patternGrid').style.backgroundImage = `url(${gridCvs.toDataURL()})`;
    document.getElementById('patternGrid').style.backgroundRepeat = 'repeat';
    
    // Waves pattern
    const wavesCvs = document.createElement('canvas');
    wavesCvs.width = 100;
    wavesCvs.height = 100;
    const wavesCtx = wavesCvs.getContext('2d');
    wavesCtx.fillStyle = 'white';
    wavesCtx.fillRect(0, 0, 100, 100);
    wavesCtx.strokeStyle = 'lightcyan';
    wavesCtx.lineWidth = 2;
    wavesCtx.beginPath();
    for (let x = 0; x < 100; x++) {
        const y = 50 + 20 * Math.sin(x / 10);
        if (x === 0) wavesCtx.moveTo(x, y);
        else wavesCtx.lineTo(x, y);
    }
    wavesCtx.stroke();
    document.getElementById('patternWaves').style.backgroundImage = `url(${wavesCvs.toDataURL()})`;
    document.getElementById('patternWaves').style.backgroundRepeat = 'repeat';
    
    // Checkerboard pattern
    const cbCvs = document.createElement('canvas');
    cbCvs.width = 40;
    cbCvs.height = 40;
    const cbCtx = cbCvs.getContext('2d');
    cbCtx.fillStyle = 'white';
    cbCtx.fillRect(0, 0, 40, 40);
    cbCtx.fillStyle = 'lightgray';
    cbCtx.fillRect(0, 0, 20, 20);
    cbCtx.fillRect(20, 20, 20, 20);
    document.getElementById('patternCheckerboard').style.backgroundImage = `url(${cbCvs.toDataURL()})`;
    document.getElementById('patternCheckerboard').style.backgroundRepeat = 'repeat';
}

function setPattern(patternType) {
    if (!currentTabId) return;
    
    tabs[currentTabId].backgroundType = patternType;
    applyBackgroundPattern(currentTabId, patternType);
    closeBackgroundDialog();
}

function applyBackgroundPattern(tabId, patternType) {
    const textarea = document.getElementById(`text-${tabId}`);
    if (!textarea) return;
    
    const patterns = {
        dots: createDotsPattern,
        grid: createGridPattern,
        waves: createWavesPattern,
        checkerboard: createCheckerboardPattern
    };
    
    if (patterns[patternType]) {
        const canvas = patterns[patternType]();
        textarea.style.backgroundImage = `url(${canvas.toDataURL()})`;
    }
}

function createDotsPattern() {
    const canvas = document.createElement('canvas');
    canvas.width = 100;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 100, 100);
    ctx.fillStyle = 'rgba(173, 216, 230, 0.5)';
    for (let x = 0; x < 100; x += 15) {
        for (let y = 0; y < 100; y += 15) {
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    return canvas;
}

function createGridPattern() {
    const canvas = document.createElement('canvas');
    canvas.width = 100;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 100, 100);
    ctx.strokeStyle = 'rgba(200, 200, 200, 0.5)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 100; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 100);
        ctx.stroke();
    }
    for (let y = 0; y <= 100; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(100, y);
        ctx.stroke();
    }
    return canvas;
}

function createWavesPattern() {
    const canvas = document.createElement('canvas');
    canvas.width = 100;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 100, 100);
    ctx.strokeStyle = 'rgba(224, 255, 255, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x < 100; x++) {
        const y = 50 + 20 * Math.sin(x / 15) * Math.cos(x / 25);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
    return canvas;
}

function createCheckerboardPattern() {
    const canvas = document.createElement('canvas');
    canvas.width = 40;
    canvas.height = 40;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 40, 40);
    ctx.fillStyle = 'rgba(211, 211, 211, 0.5)';
    ctx.fillRect(0, 0, 20, 20);
    ctx.fillRect(20, 20, 20, 20);
    return canvas;
}

// Utility Functions
function exitApp() {
    if (confirm('Are you sure you want to exit? Any unsaved changes will be lost.')) {
        window.close();
    }
}

function setupMenuClosing() {
    document.addEventListener('click', function(e) {
        if (!e.target.matches('.menu-btn')) {
            document.querySelectorAll('.menu-content').forEach(content => {
                content.style.display = 'none';
            });
        }
    });
}

// Handle outside modal clicks
window.onclick = function(event) {
    const fontDialog = document.getElementById('fontDialog');
    const colorDialog = document.getElementById('colorDialog');
    const bgDialog = document.getElementById('backgroundDialog');
    
    if (event.target == fontDialog) {
        fontDialog.classList.remove('show');
    }
    if (event.target == colorDialog) {
        colorDialog.classList.remove('show');
    }
    if (event.target == bgDialog) {
        bgDialog.classList.remove('show');
    }
};