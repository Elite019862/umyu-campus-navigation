
// Initial map view
const map = L.map("campusMap", {
    rotate: true,
    touchRotate: true,
    shiftKeyRotate: true,
    dragRotate: true
}).setView([12.892, 7.584], 16);

// Load satellite map tiles
L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
        attribution: "Tiles &copy; Esri"
    }
).addTo(map);

// Campus destinations
const destinations = [
    { name: "ICT Centre", lat: 12.895958128488058, lng: 7.583089945454527 },
    { name: "Boys Hostel", lat: 12.901579359659168, lng: 7.587193725209161 },
    { name: "Girls Hostel", lat: 12.899696919811914, lng: 7.591155333463376 },
    { name: "Postgraduate Hostel", lat: 12.899289050074092, lng: 7.583173094096503 },
    { name: "Student Centre", lat: 12.897385671806926, lng: 7.587260780506 },
    { name: "Block K", lat: 12.900512642761056, lng: 7.587260780507356 },
    { name: "The CYBER", lat: 12.899079888354326, lng: 7.586080608578106 },
    { name: "UMYU CBT Centre", lat: 12.895147615050496, lng: 7.582400617890039 },
    { name: "UMYUK Auditorium", lat: 12.89495936637783, lng: 7.587507543692981 },
    { name: "FNAs", lat: 12.894195911975936, lng: 7.585233030520241 },
    { name: "Prof. Bello Daura Library", lat: 12.893411538589698, lng: 7.582958517347503 },
    { name: "Faculty of Education", lat: 12.890828318128344, lng: 7.582690296403965 },
    { name: "Faculty of Social and Management Sciences", lat: 12.891455823509627, lng: 7.581209717074541 },
    { name: "Postgraduate School", lat: 12.89126757206039, lng: 7.584857521219499 },
    { name: "Faculty of NAS and Library", lat: 12.895670527278579, lng: 7.580533800445175 },
    { name: "UMYU Agricultural Department", lat: 12.89517898981063, lng: 7.580512342773056 },
    { name: "Shema Research Centre", lat: 12.890232186554698, lng: 7.579664764719943 },
    { name: "University Clinic", lat: 12.889500093196213, lng: 7.585383234195234 },
    { name: "UMYU Mosque", lat: 12.890796942797504, lng: 7.586370287081518 },
    { name: "Convocation Arena", lat: 12.892606245936237, lng: 7.587260780446316 },
    { name: "Entrepreneurship and Innovation Centre", lat: 12.88811956847932, lng: 7.581681785868283 },
    { name: "Faculty of Law", lat: 12.892218543438025, lng: 7.580443695141779 },
    { name: "Faculty of Basic Medical Sciences", lat: 12.895366495475951, lng: 7.58446700866751 },
];
let selectedDestination = null;

// Load actual UMYU campus GeoJSON data
fetch("data/assets/campus-data.geojson")
    .then(response => {
        if (!response.ok) {
            throw new Error("Could not load campus data.");
        }
        return response.json();
    })
    .then(data => {

        const campusLayer = L.geoJSON(data, {

            style: function (feature) {
                const properties = feature.properties || {};

                if (properties.amenity === "university") {
                    return {
                        color: "#166534",
                        weight: 3,
                        fillColor: "#86efac",
                        fillOpacity: 0.15
                    };
                }

                if (properties.building) {
                    return {
                        color: "#92400e",
                        weight: 1,
                        fillColor: "#fbbf24",
                        fillOpacity: 0.7
                    };
                }

                if (properties.highway) {
                    return {
                        color: "#2563eb",
                        weight: 3
                    };
                }

                return {
                    color: "#64748b",
                    weight: 2
                };
            },

            pointToLayer: function (feature, latlng) {
                return L.circleMarker(latlng, {
                    radius: 5,
                    color: "#166534",
                    fillColor: "#22c55e",
                    fillOpacity: 0.8
                });
            },

            onEachFeature: function (feature, layer) {
                const properties = feature.properties || {};

                const name = properties.name || "Campus feature";
                const type = properties.amenity ||
                             properties.building ||
                             properties.highway ||
                             "Map feature";

                layer.bindPopup(
                    "<strong>" + name + "</strong><br>" + type
                );
            }

        }).addTo(map);

        if (campusLayer.getBounds().isValid()) {
            map.fitBounds(campusLayer.getBounds(), {
                padding: [20, 20]
            });
        }

        console.log("UMYU campus data loaded successfully!");

        console.table(
            data.features.map((feature, index) => ({
                number: index + 1,
                name: feature.properties?.name || "Unnamed",
                building: feature.properties?.building || "",
                amenity: feature.properties?.amenity || "",
                highway: feature.properties?.highway || ""
            }))
        );

    })
    .catch(error => {
        console.error(error);
        alert("Campus data could not load. Check the GeoJSON file.");
    });

// Google Maps-style destination markers
const destinationLayer = L.layerGroup().addTo(map);

destinations.forEach(function (place) {

    const placeIcon = L.divIcon({
        className: "campus-place-marker",
        html: `
            <div class="campus-place-label">
                <span class="campus-place-dot"></span>
                <span class="campus-place-name">${place.name}</span>
            </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [6, 6]
    });

    L.marker([place.lat, place.lng], {
        icon: placeIcon
    })
    .bindPopup("<strong>" + place.name + "</strong>")
    .addTo(destinationLayer);

});
// Destination search
const searchInput = document.getElementById("destinationSearch");
const searchResults = document.getElementById("searchResults");

searchInput.addEventListener("input", function () {
    const searchText = searchInput.value.toLowerCase().trim();

    searchResults.innerHTML = "";

    if (searchText === "") {
        return;
    }

    const results = destinations.filter(place =>
        place.name.toLowerCase().includes(searchText)
    );

    results.forEach(function (place) {
        const resultItem = document.createElement("div");

        resultItem.textContent = place.name;
        resultItem.className = "search-result-item";

        resultItem.addEventListener("click", function () {
    selectedDestination = place;

    map.setView([place.lat, place.lng], 18);
    searchInput.value = place.name;
    searchResults.innerHTML = "";
});

        searchResults.appendChild(resultItem);
    });
});
// Show destination names when zoomed in
function updatePlaceLabels() {
    const mapContainer = map.getContainer();

    if (map.getZoom() >= 16) {
        mapContainer.classList.remove("hide-place-labels");
    } else {
        mapContainer.classList.add("hide-place-labels");
    }
}

map.on("zoomend", updatePlaceLabels);
updatePlaceLabels();

// Store user's GPS location and marker
let userMarker = null;
let watchId = null;
let currentLocation = null;

// Navigation tracking
let isNavigating = false;
let routeLayer = null;
let lastRouteLocation = null;
let isCalculatingRoute = false;
let hasArrived = false;
let voiceEnabled = false;
let deviceHeading = 0;
let previousGPSPosition = null;
// Listen for device compass direction
function updateDeviceHeading(event) {
    if (event.webkitCompassHeading !== undefined) {
        deviceHeading = event.webkitCompassHeading;
    } else if (event.alpha !== null) {
        deviceHeading = 360 - event.alpha;
    }

    if (isNavigating) {
        map.setHeading(deviceHeading);
    }

    updateUserArrow();
}

let voiceSteps = [];
let nextVoiceStepIndex = 1;
// Calculate distance between two GPS locations in metres
function getDistance(lat1, lng1, lat2, lng2) {
    return L.latLng(lat1, lng1).distanceTo(L.latLng(lat2, lng2));
}
// Create and update the directional location arrow
function updateUserArrow() {
    if (!userMarker) return;

    const arrowIcon = L.divIcon({
        className: "user-location-marker",
        html: `
            <div class="user-location-arrow"
                 style="transform: rotate(${map.getHeadingUp() ? 0 : deviceHeading}deg)">
                <svg viewBox="0 0 100 100" width="30" height="30">
                    <path
                        d="M 8 50 L 91 5 Q 100 1 96 11 L 58 92 Q 53 101 49 91 L 42 60 L 8 54 Q 0 52 8 50 Z"
                        fill="#1683F8"
                        stroke="white"
                        stroke-width="2"
                        stroke-linejoin="round"
                    />
                </svg>
            </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    });

    userMarker.setIcon(arrowIcon);
}
// Speak navigation instructions
function speakInstruction(message) {
    if (!voiceEnabled || !("speechSynthesis" in window)) {
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);
    speech.lang = "en-US";
    speech.rate = 1;

    window.speechSynthesis.speak(speech);
}
// GPS button
document.getElementById("locationButton").addEventListener("click", function () {
    // Activate device compass
if (typeof DeviceOrientationEvent !== "undefined") {
    if (typeof DeviceOrientationEvent.requestPermission === "function") {
        DeviceOrientationEvent.requestPermission()
            .then(permission => {
                if (permission === "granted") {
                    window.addEventListener("deviceorientation", updateDeviceHeading);
                }
            })
            .catch(console.error);
    } else {
        window.addEventListener("deviceorientation", updateDeviceHeading);
    }
}

    if (!navigator.geolocation) {
        alert("Your browser does not support GPS location.");
        return;
    }

    if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
}

watchId = navigator.geolocation.watchPosition(

    function (position) {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        currentLocation = [latitude, longitude];

       // Calculate direction using GPS movement
if (previousGPSPosition) {
    const distance = getDistance(
        previousGPSPosition.latitude,
        previousGPSPosition.longitude,
        latitude,
        longitude
    );

    if (distance >= 3) {
        const lat1 = previousGPSPosition.latitude * Math.PI / 180;
        const lat2 = latitude * Math.PI / 180;
        const deltaLng = (longitude - previousGPSPosition.longitude) * Math.PI / 180;

        const y = Math.sin(deltaLng) * Math.cos(lat2);
        const x = Math.cos(lat1) * Math.sin(lat2) -
                  Math.sin(lat1) * Math.cos(lat2) * Math.cos(deltaLng);

        const bearing = Math.atan2(y, x) * 180 / Math.PI;

        deviceHeading = (bearing + 360) % 360;

        previousGPSPosition = {
            latitude,
            longitude
        };
    }
} else {
    previousGPSPosition = {
        latitude,
        longitude
    };
}
        // Create or update the directional arrow
        if (!userMarker) {
            const arrowIcon = L.divIcon({
                className: "user-location-marker",
                html: `
                    <div class="user-location-arrow"
                         style="transform: rotate(${deviceHeading}deg)">
                        <svg viewBox="0 0 100 100" width="30" height="30">
                            <path
                                d="M 8 50 L 91 5 Q 100 1 96 11 L 58 92 Q 53 101 49 91 L 42 60 L 8 54 Q 0 52 8 50 Z"
                                fill="#1683F8"
                                stroke="white"
                                stroke-width="2"
                                stroke-linejoin="round"
                            />
                        </svg>
                    </div>
                `,
                iconSize: [30, 30],
                iconAnchor: [15, 15]
            });

            userMarker = L.marker(currentLocation, {
                icon: arrowIcon
            }).addTo(map).bindPopup("You are here!");

        } else {
            userMarker.setLatLng(currentLocation);
            updateUserArrow();
        }

        map.panTo(currentLocation);

        // Speak upcoming turn instructions
        if (voiceEnabled && isNavigating && voiceSteps.length > nextVoiceStepIndex) {
            const nextStep = voiceSteps[nextVoiceStepIndex];
            const maneuverLocation = nextStep.maneuver.location;

            const distanceToTurn = getDistance(
                currentLocation[0],
                currentLocation[1],
                maneuverLocation[1],
                maneuverLocation[0]
            );

            if (distanceToTurn <= 30) {
                speakInstruction(nextStep.maneuver.instruction || "Continue");
                nextVoiceStepIndex++;
            }
        }

        // Check destination arrival
        if (isNavigating && selectedDestination) {
            const distanceToDestination = getDistance(
                currentLocation[0],
                currentLocation[1],
                selectedDestination.lat,
                selectedDestination.lng
            );

            const arrivalMessage = document.getElementById("arrivalMessage");

            if (distanceToDestination <= 15 && !hasArrived) {
                arrivalMessage.textContent = "You've arrived!";
                isNavigating = false;
                document.getElementById("stopNavigationButton").hidden = true;
                hasArrived = true;
                lastRouteLocation = null;

            } else if (distanceToDestination <= 50 && !hasArrived) {
                arrivalMessage.textContent = "You're almost there!";

            } else if (!hasArrived) {
                arrivalMessage.textContent = "";
            }
        }

        // Recalculate route after moving 30 metres
        if (isNavigating && selectedDestination && lastRouteLocation) {
            const movedDistance = getDistance(
                currentLocation[0],
                currentLocation[1],
                lastRouteLocation[0],
                lastRouteLocation[1]
            );

            if (movedDistance >= 30 && !isCalculatingRoute) {
                map.setHeading(deviceHeading);
                calculateRoute();
            }
        }
    },

    function (error) {
        alert("Unable to track your location. Please allow location access.");
        console.log(error.message);
    },

    {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
    }
);
});


// Calculate and display walking route
function calculateRoute() {
    if (!currentLocation || !selectedDestination || isCalculatingRoute) {
        return;
    }

    isCalculatingRoute = true;

    const startLat = currentLocation[0];
    const startLng = currentLocation[1];
    const endLat = selectedDestination.lat;
    const endLng = selectedDestination.lng;

    const routeUrl =
        `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson&steps=true`;

    fetch(routeUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error("Route request failed");
            }
            return response.json();
        })
        .then(data => {
            if (!data.routes || data.routes.length === 0) {
                alert("No walking route found.");
                return;
            }

            const route = data.routes[0];
            // Load voice navigation steps
voiceSteps = route.legs[0].steps;
nextVoiceStepIndex = 1;
            // Update navigation summary
document.getElementById("destinationName").textContent =
    selectedDestination.name;

document.getElementById("remainingDistance").textContent =
    route.distance >= 1000
        ? (route.distance / 1000).toFixed(2) + " km"
        : Math.round(route.distance) + " metres";

document.getElementById("remainingTime").textContent =
    Math.round(route.duration / 60) + " minutes";

            // Remove previous route
            if (routeLayer) {
                map.removeLayer(routeLayer);
            }

            // Draw new route
            routeLayer = L.geoJSON(route.geometry, {
                style: {
                    color: "#2563eb",
                    weight: 6
                }
            }).addTo(map);

            map.setView(currentLocation, 16);

            // Remember location used for this route
            lastRouteLocation = [...currentLocation];

            // Update turn-by-turn directions
            const directionsList = document.getElementById("directionsList");
            directionsList.innerHTML = "";

            route.legs[0].steps.forEach(function (step, index) {
                const instruction = step.maneuver.instruction || "Continue";

                const distance = step.distance >= 1000
                    ? (step.distance / 1000).toFixed(2) + " km"
                    : Math.round(step.distance) + " m";

                const item = document.createElement("div");
                item.className = "direction-step";

                item.innerHTML = `
                    <strong>${index + 1}. ${instruction}</strong>
                    <span>${distance}</span>
                `;

                directionsList.appendChild(item);
            });

            console.log(
                "Distance:", (route.distance / 1000).toFixed(2), "km",
                "| Walking time:", Math.round(route.duration / 60), "minutes"
            );
        })
        .catch(error => {
            console.error(error);
            alert("Could not calculate the route. Please try again.");
        })
        .finally(() => {
            isCalculatingRoute = false;
        });
}

// Navigation button
document.getElementById("navigateButton").addEventListener("click", function () {

    if (!currentLocation) {
        alert("Please click My Location first.");
        return;
    }

    if (!selectedDestination) {
        alert("Please search for and select a destination first.");
        return;
    }

    document.getElementById("stopNavigationButton").hidden = false;

document.getElementById("arrivalMessage").textContent = "";

calculateRoute();
});
// Stop navigation
document.getElementById("stopNavigationButton").addEventListener("click", function () {
    isNavigating = false;
    document.getElementById("stopNavigationButton").hidden = true;
    lastRouteLocation = null;

console.log("Destination reached. Navigation completed.");
    lastRouteLocation = null;

    // Remove route from map
    if (routeLayer) {
        map.removeLayer(routeLayer);
        routeLayer = null;
    }

    // Reset navigation summary
    document.getElementById("destinationName").textContent =
        "No destination selected";

    document.getElementById("remainingDistance").textContent = "--";
    document.getElementById("remainingTime").textContent = "--";
    document.getElementById("arrivalMessage").textContent = "";

    // Reset directions
    document.getElementById("directionsList").innerHTML =
        "<p>Navigation stopped. Search for a destination to begin again.</p>";
});
// Enable or disable voice navigation
document.getElementById("voiceNavigationButton").addEventListener("click", function () {

    if (!("speechSynthesis" in window)) {
        alert("Voice navigation is not supported by this browser.");
        return;
    }

    voiceEnabled = !voiceEnabled;

    if (voiceEnabled) {
        this.textContent = "Disable Voice Navigation";
        speakInstruction("Voice navigation enabled.");
    } else {
        this.textContent = "Enable Voice Navigation";
        window.speechSynthesis.cancel();
    }
});
console.log("UMYU Campus Navigator is running!");
