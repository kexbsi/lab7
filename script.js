
let animInterval = null;
let eventId = 0; 

let red = { x: 0, y: 0, dx: 3, dy: 3, size: 10, el: null };
let green = { x: 0, y: 0, dx: -2, dy: 4, size: 20, el: null };

let fieldW, fieldH;

document.addEventListener("DOMContentLoaded", () => {
    red.el = document.getElementById('sqRed');
    green.el = document.getElementById('sqGreen');
});

function openWork() {
    document.getElementById('block3Content').style.display = 'none';
    document.getElementById('workArea').style.display = 'flex';
 
    localStorage.setItem('local_logs', '');
    fetch('server.php?clear=1'); 
    
    initPositions();
    logEvent("Work Opened");
}

async function closeWork() {
    stopAnim();
    document.getElementById('workArea').style.display = 'none';
    document.getElementById('block3Content').style.display = 'block';
    
    logEvent("Work Closed");
    await showResults();
}

function initPositions() {
    const anim = document.getElementById('anim');
    fieldW = anim.clientWidth;
    fieldH = anim.clientHeight;

    red.x = 0; 
    red.y = fieldH / 2 - 5;
    
    green.x = fieldW / 2 - 10; 
    green.y = 0;
    
    draw();
}

function draw() {
    if(red.el) {
        red.el.style.left = red.x + 'px';
        red.el.style.top = red.y + 'px';
    }
    if(green.el) {
        green.el.style.left = green.x + 'px';
        green.el.style.top = green.y + 'px';
    }
}

function startAnim() {
    document.getElementById('btnStart').style.display = 'none';
    document.getElementById('btnStop').style.display = 'inline';
    document.getElementById('btnReload').style.display = 'none';
    
    logEvent("Start button clicked");

    if (animInterval) clearInterval(animInterval);
    animInterval = setInterval(updateFrame, 20); // 20 мс
}

function stopAnim() {
    if (animInterval) {
        clearInterval(animInterval);
        animInterval = null;
        
        document.getElementById('btnStop').style.display = 'none';
        document.getElementById('btnStart').style.display = 'inline';
        
        logEvent("Stop button clicked");
    }
}

function reloadAnim() {
    initPositions();
    document.getElementById('btnReload').style.display = 'none';
    document.getElementById('btnStart').style.display = 'inline';
    logEvent("Reload clicked");
}

function updateFrame() {
    moveSquare(red, "Red");
    moveSquare(green, "Green");
    draw();
    
    if (checkCollision()) {
        stopAnim();
        document.getElementById('btnStart').style.display = 'none';
        document.getElementById('btnReload').style.display = 'inline';
        logEvent("COLLISION! Animation stopped.");
        alert("Зіткнення! Анімація зупинена.");
    }
}

function moveSquare(sq, name) {
    let nextX = sq.x + sq.dx;
    let nextY = sq.y + sq.dy;
    let hit = false;

    if (nextX <= 0 || nextX + sq.size >= fieldW) {
        sq.dx = -sq.dx;
        hit = true;
        logEvent(name + " hit wall X");
    }
    if (nextY <= 0 || nextY + sq.size >= fieldH) {
        sq.dy = -sq.dy;
        hit = true;
        logEvent(name + " hit wall Y");
    }

    sq.x += sq.dx;
    sq.y += sq.dy;
}

function checkCollision() {
    return !(red.x + red.size < green.x || 
             red.x > green.x + green.size || 
             red.y + red.size < green.y || 
             red.y > green.y + green.size);
}

function logEvent(msg) {
    eventId++;
    document.getElementById('msgBox').innerText = msg;
    
    const now = new Date();
    const timeStr = now.toLocaleTimeString() + "." + now.getMilliseconds();

    let logs = localStorage.getItem('local_logs') || "";
    logs += eventId + "|" + timeStr + "|" + msg + "\n";
    localStorage.setItem('local_logs', logs);

    sendToServer(eventId, msg);
}

function sendToServer(id, msg) {
    fetch('server.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ id: id, msg: msg })
    }).catch(err => console.error("Server error:", err));
}

async function showResults() {
    const div = document.getElementById('logOutput');
    div.innerHTML = "Завантаження...";

    const res = await fetch('server.php');
    const serverLogs = await res.json();
    const localLogs = (localStorage.getItem('local_logs') || "").trim().split('\n');

    let html = `<table id="resultsTable">
                <tr>
                    <th>ID</th><th>Подія</th>
                    <th>Час Local</th><th>Час Server</th>
                </tr>`;
    
    const maxLen = Math.max(serverLogs.length, localLogs.length);

    for (let i = 0; i < maxLen; i++) {
        let locParts = (localLogs[i] || "").split('|');
        let locId = locParts[0] || "-";
        let locTime = locParts[1] || "-";
        let locMsg = locParts[2] || "-";

        let srvParts = (serverLogs[i] || "").split('|');
        let srvTime = srvParts[1] || "Втрачено";

        html += `<tr>
                    <td>${locId}</td>
                    <td>${locMsg}</td>
                    <td class="col-local">${locTime}</td>
                    <td class="col-server">${srvTime}</td>
                 </tr>`;
    }
    html += "</table>";
    div.innerHTML = html;
}