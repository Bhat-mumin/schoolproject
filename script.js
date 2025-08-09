// Teachable Machine model URL (replace with your own if needed)
const tmModelURL = "https://teachablemachine.withgoogle.com/models/1r6QwQw2E/"; // Example public model
let tmModel, tmMaxPredictions;

async function loadTeachableMachineModel() {
    const modelURL = tmModelURL + "model.json";
    const metadataURL = tmModelURL + "metadata.json";
    tmModel = await tmImage.load(modelURL, metadataURL);
    tmMaxPredictions = tmModel.getTotalClasses();
}

// Load model on page load
loadTeachableMachineModel();
const items = [
    // Recyclable - Dry Waste
    { name: "plastic bottle", category: "Recyclable - Dry Waste" },
    { name: "water bottle", category: "Recyclable - Dry Waste" },
    { name: "soda bottle", category: "Recyclable - Dry Waste" },
    { name: "shampoo bottle", category: "Recyclable - Dry Waste" },
    { name: "detergent bottle", category: "Recyclable - Dry Waste" },
    { name: "milk jug", category: "Recyclable - Dry Waste" },
    { name: "plastic container", category: "Recyclable - Dry Waste" },
    { name: "yogurt cup", category: "Recyclable - Dry Waste" },
    { name: "plastic bag", category: "Recyclable - Dry Waste (check local)" },
    { name: "plastic wrap", category: "Recyclable - Dry Waste (check local)" },
    { name: "bubble wrap", category: "Recyclable - Dry Waste (check local)" },
    { name: "cardboard box", category: "Recyclable - Dry Waste" },
    { name: "cereal box", category: "Recyclable - Dry Waste" },
    { name: "paper", category: "Recyclable - Dry Waste" },
    { name: "newspaper", category: "Recyclable - Dry Waste" },
    { name: "magazine", category: "Recyclable - Dry Waste" },
    { name: "junk mail", category: "Recyclable - Dry Waste" },
    { name: "office paper", category: "Recyclable - Dry Waste" },
    { name: "paper bag", category: "Recyclable - Dry Waste" },
    { name: "aluminum can", category: "Recyclable - Dry Waste" },
    { name: "tin can", category: "Recyclable - Dry Waste" },
    { name: "steel can", category: "Recyclable - Dry Waste" },
    { name: "aluminum foil", category: "Recyclable - Dry Waste (clean)" },
    { name: "glass bottle", category: "Recyclable - Dry Waste" },
    { name: "glass jar", category: "Recyclable - Dry Waste" },

    // Recyclable - Wet Waste
    { name: "milk carton", category: "Recyclable - Wet Waste" },
    { name: "juice carton", category: "Recyclable - Wet Waste" },
    { name: "soup carton", category: "Recyclable - Wet Waste" },

    // Compostable
    { name: "pizza box", category: "Compostable (if greasy)" },
    { name: "fruit peels", category: "Compostable" },
    { name: "vegetable scraps", category: "Compostable" },
    { name: "coffee grounds", category: "Compostable" },
    { name: "tea bags", category: "Compostable (if plastic-free)" },
    { name: "eggshells", category: "Compostable" },
    { name: "nutshells", category: "Compostable" },
    { name: "leaves", category: "Compostable" },
    { name: "grass clippings", category: "Compostable" },
    { name: "food scraps", category: "Compostable" },
    { name: "paper towel", category: "Compostable (if not used with chemicals)" },
    { name: "napkin", category: "Compostable (if not used with chemicals)" },

    // Hazardous Waste
    { name: "battery", category: "Hazardous Waste" },
    { name: "light bulb", category: "Hazardous Waste" },
    { name: "paint can", category: "Hazardous Waste" },
    { name: "electronics", category: "Hazardous Waste (E-waste)" },
    { name: "computer", category: "Hazardous Waste (E-waste)" },
    { name: "phone", category: "Hazardous Waste (E-waste)" },
    { name: "printer cartridge", category: "Hazardous Waste" },
    { name: "motor oil", category: "Hazardous Waste" },
    { name: "pesticides", category: "Hazardous Waste" },
    { name: "cleaning chemicals", category: "Hazardous Waste" },
    { name: "medication", category: "Hazardous Waste (do not flush)" },

    // Non-Recyclable / General Waste
    { name: "styrofoam", category: "General Waste" },
    { name: "foam cup", category: "General Waste" },
    { name: "foam container", category: "General Waste" },
    { name: "chip bag", category: "General Waste" },
    { name: "candy wrapper", category: "General Waste" },
    { name: "diapers", category: "General Waste" },
    { name: "ceramics", category: "General Waste" },
    { name: "broken glass", category: "General Waste (wrap carefully)" },
    { name: "plastic utensils", category: "General Waste" },
    { name: "straws", category: "General Waste" }
];

function searchItem() {
    const input = document.getElementById('itemInput').value.toLowerCase();
    const result = items.find(item => item.name === input);
    const resultDiv = document.getElementById('result');
    
    if (result) {
        resultDiv.innerText = `Category: ${result.category}`;
    } else {
        resultDiv.innerText = "Item not found.";
    }
}

let videoStream;

function startCamera() {
    const video = document.getElementById('video');
    video.style.display = 'block';
    // Prefer rear camera, fallback to any camera
    const constraints = {
        video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 }
        }
    };
    navigator.mediaDevices.getUserMedia(constraints)
        .then(stream => {
            videoStream = stream;
            video.srcObject = stream;
            video.play();
        })
        .catch(err => {
            // Fallback: try without facingMode
            navigator.mediaDevices.getUserMedia({ video: true })
                .then(stream => {
                    videoStream = stream;
                    video.srcObject = stream;
                    video.play();
                })
                .catch(err2 => {
                    alert("Camera access failed. Please check permissions and try again.\n" + err2.message);
                    console.error("Error accessing camera: ", err2);
                });
        });
}

async function captureImage() {
    const canvas = document.getElementById('canvas');
    const video = document.getElementById('video');
    const context = canvas.getContext('2d');
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Show the captured image (optional)
    canvas.style.display = 'block';

    // Run Teachable Machine prediction
    if (!tmModel) {
        document.getElementById('imageResult').innerText = "Model not loaded yet. Please wait.";
        return;
    }
    const prediction = await tmModel.predict(canvas);
    // Find the class with the highest probability
    let best = prediction[0];
    for (let i = 1; i < prediction.length; i++) {
        if (prediction[i].probability > best.probability) best = prediction[i];
    }
    document.getElementById('imageResult').innerHTML =
        `<b>Prediction:</b> ${best.className} <br><b>Confidence:</b> ${(best.probability * 100).toFixed(1)}%`;
}


function initMap() {
    const defaultCoords = [51.505, -0.09];
    const map = L.map('map').setView(defaultCoords, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
    }).addTo(map);

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const userCoords = [position.coords.latitude, position.coords.longitude];
                map.setView(userCoords, 14);
                const marker = L.marker(userCoords).addTo(map);
                // Reverse geocode to get address
                fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${userCoords[0]}&lon=${userCoords[1]}`)
                    .then(response => response.json())
                    .then(data => {
                        const address = data.display_name || 'Your Location';
                        marker.bindPopup('Nearest Recycling Center:<br>' + address).openPopup();
                        const locDiv = document.getElementById('userLocation');
                        if (locDiv) {
                            locDiv.innerHTML = `<i class="fas fa-map-pin"></i> Your Location: <span style='color:#222'>${address}</span>`;
                        }
                    })
                    .catch(() => {
                        marker.bindPopup('Nearest Recycling Center (address unavailable)').openPopup();
                        const locDiv = document.getElementById('userLocation');
                        if (locDiv) {
                            locDiv.innerHTML = `<i class="fas fa-map-pin"></i> Your Location: <span style='color:#222'>Unavailable</span>`;
                        }
                    });
            },
            () => {
                // If user denies location, show default
                L.marker(defaultCoords).addTo(map)
                    .bindPopup('Recycling Center (default)').openPopup();
            }
        );
    } else {
        L.marker(defaultCoords).addTo(map)
            .bindPopup('Recycling Center (default)').openPopup();
    }
}

document.addEventListener('DOMContentLoaded', initMap);
