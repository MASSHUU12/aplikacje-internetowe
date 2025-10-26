async function checkPermissionStatus(name) {
    if (!navigator.permissions) return { state: 'unknown', supported: false };
    try {
        const status = await navigator.permissions.query({ name });
        return { state: status.state, supported: true };
    } catch (err) {
        return { state: 'unknown', supported: false };
    }
}

function requestGeolocation(options = {}) {
    if (!navigator.geolocation) {
        return Promise.reject(new Error('Geolocation API not supported'));
    }
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            pos => resolve({ granted: true, coords: pos.coords }),
            err => {
                if (err.code === 1) {
                    resolve({ granted: false, reason: 'permission-denied' });
                } else {
                    reject(err);
                }
            },
            options
        );
    });
}

async function ensureGeolocation() {
    const { state, supported } = await checkPermissionStatus('geolocation');
    if (!supported) {
        return requestGeolocation();
    }
    if (state === 'granted' || state === 'prompt') {
        return requestGeolocation();
    }
    return { granted: false, reason: 'denied-by-user' };
}

async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        return { granted: false, permission: 'unsupported' };
    }
    const current = Notification.permission; // 'granted'|'denied'|'default'
    if (current === 'granted') return { granted: true, permission: current };
    if (current === 'denied') return { granted: false, permission: current };
    const permission = await Notification.requestPermission();
    return { granted: permission === 'granted', permission };
}

async function displayUserLocation() {
    try {
        const result = await ensureGeolocation();

        if (result.granted && result.coords) {
            const { latitude, longitude, accuracy } = result.coords;

            map.setView([latitude, longitude], 15);

            const marker = L.marker([latitude, longitude]).addTo(map);
            marker.bindPopup(`
                <b>Your Location</b><br>
                Lat: ${latitude.toFixed(6)}<br>
                Lon: ${longitude.toFixed(6)}<br>
                Accuracy: ${accuracy.toFixed(0)}m
            `).openPopup();

            // L.circle([latitude, longitude], {
            //     radius: accuracy,
            //     color: 'blue',
            //     fillColor: '#3388ff',
            //     fillOpacity: 0.2
            // }).addTo(map);

            console.log(`User location: ${latitude}, ${longitude}`);

            return { latitude, longitude, accuracy };
        } else {
            console.error('Location permission denied:', result.reason);
            alert('Location access denied. Please enable location permissions.');
            return null;
        }
    } catch (error) {
        console.error('Error getting location:', error);
        alert('Error getting location: ' + error.message);
        return null;
    }
}

async function downloadMap() {
    try {
        const mapContainer = document.getElementById('map');

        if (!mapContainer) {
            throw new Error('Map container not found');
        }

        downloadMapBtn.disabled = true;
        downloadMapBtn.textContent = 'Downloading...';

        leafletImage(map, (err, canvas) => {
            if (err) {
                throw err;
            }

            const url = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            link.download = `map-${timestamp}.png`;
            link.href = url;
            link.click();

            console.log('Map downloaded successfully');
        });
    } catch (error) {
        console.error('Error downloading map:', error);
        alert('Error downloading map: ' + error.message);
    } finally {
        // Restore button state
        downloadMapBtn.disabled = false;
        downloadMapBtn.textContent = 'Download Map';
    }
}

const TILE_COUNT = 16;
let correctPlacements = 0;

function startPuzzle() {
    const puzzleContainer = document.getElementById('puzzle-container');
    const mapElement = document.getElementById('map');
    const startPuzzleBtn = document.getElementById('start-puzzle');

    startPuzzleBtn.textContent = 'Restarting Puzzle...';
    startPuzzleBtn.disabled = true;

    leafletImage(map, (err, canvas) => {
        if (err) {
            console.error('Could not capture map for puzzle', err);
            alert('Error starting puzzle. Please try again.');
            startPuzzleBtn.textContent = 'Start Puzzle';
            startPuzzleBtn.disabled = false;
            return;
        }

        const rect = mapElement.getBoundingClientRect();
        puzzleContainer.style.width = `${rect.width}px`;
        puzzleContainer.style.height = `${rect.height}px`;
        puzzleContainer.style.display = 'block';

        setupPuzzle(canvas);

        startPuzzleBtn.textContent = 'Restart Puzzle';
        startPuzzleBtn.disabled = false;
    });
}

function setupPuzzle(mapCanvas) {
    const board = document.getElementById('puzzle-board');
    const stable = document.getElementById('tile-stable');

    board.innerHTML = '';
    stable.innerHTML = '';
    correctPlacements = 0;

    const boardWidth = mapCanvas.width;
    const boardHeight = mapCanvas.height;
    const pieceWidth = boardWidth / 4;
    const pieceHeight = boardHeight / 4;

    board.style.width = `${boardWidth}px`;
    board.style.height = `${boardHeight}px`;

    const tiles = [];

    for (let i = 0; i < TILE_COUNT; i++) {
        const dropZone = document.createElement('div');
        dropZone.className = 'drop-zone';
        dropZone.dataset.index = i;
        dropZone.style.width = `${pieceWidth}px`;
        dropZone.style.height = `${pieceHeight}px`;
        board.appendChild(dropZone);

        const tileCanvas = document.createElement('canvas');
        tileCanvas.width = pieceWidth;
        tileCanvas.height = pieceHeight;
        const ctx = tileCanvas.getContext('2d');

        const sx = (i % 4) * pieceWidth;
        const sy = Math.floor(i / 4) * pieceHeight;

        ctx.drawImage(mapCanvas, sx, sy, pieceWidth, pieceHeight, 0, 0, pieceWidth, pieceHeight);

        const piece = document.createElement('div');
        piece.id = `piece-${i}`;
        piece.className = 'puzzle-piece';
        piece.dataset.correctIndex = i;
        piece.draggable = true;
        piece.style.width = `${pieceWidth}px`;
        piece.style.height = `${pieceHeight}px`;
        piece.style.backgroundImage = `url(${tileCanvas.toDataURL()})`;

        tiles.push(piece);
    }

    tiles.sort(() => Math.random() - 0.5);
    tiles.forEach(tile => stable.appendChild(tile));

    addDragAndDropListeners();
}

function addDragAndDropListeners() {
    const pieces = document.querySelectorAll('.puzzle-piece');
    const dropZones = document.querySelectorAll('.drop-zone');

    pieces.forEach(piece => {
        piece.addEventListener('dragstart', handleDragStart);
    });

    dropZones.forEach(zone => {
        zone.addEventListener('dragover', handleDragOver);
        zone.addEventListener('drop', handleDrop);
    });
}

function handleDragStart(e) {
    e.dataTransfer.setData('text/plain', e.target.id);
}

function handleDragOver(e) {
    e.preventDefault();
}

function handleDrop(e) {
    e.preventDefault();
    const pieceId = e.dataTransfer.getData('text/plain');
    const piece = document.getElementById(pieceId);
    const dropZone = e.target;

    if (dropZone.classList.contains('drop-zone') && !dropZone.hasChildNodes()) {
        if (piece.dataset.correctIndex === dropZone.dataset.index) {
            dropZone.appendChild(piece);
            piece.draggable = false;
            piece.classList.add('piece-in-board');
            correctPlacements++;
            checkWinCondition();
        }
    }
}

function checkWinCondition() {
    if (correctPlacements === TILE_COUNT) {
        alert('Congratulations! You solved the puzzle!');
        document.getElementById('puzzle-board').style.border = '2px solid limegreen';
    }
}

const startPuzzleBtn = document.getElementById("start-puzzle");
startPuzzleBtn.addEventListener("click", startPuzzle);

const myLocationBtn = document.getElementById("my-location");
myLocationBtn.addEventListener("click", displayUserLocation);

const downloadMapBtn = document.getElementById("download-map");
downloadMapBtn.addEventListener("click", downloadMap);

const map = L.map('map', {
    center: [51.505, -0.09],
    zoom: 13
});

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19
}).addTo(map);
