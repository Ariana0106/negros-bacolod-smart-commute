function computeFare(km, vehicleType, passengerType) {
  let raw = 0;
  if (vehicleType === "Ceres_Aircon") {
    // Provincial aircon bus: base ~₱15 for first 5 km + ~₱2.35/km
    raw = km <= 5 ? 15 : 15 + (km - 5) * 2.35;
  } else if (vehicleType === "Ceres_Ordinary") {
    // Provincial ordinary bus: base ~₱13 for first 5 km + ~₱1.90/km
    raw = km <= 5 ? 13 : 13 + (km - 5) * 1.90;
  } else {
    const minFare = vehicleType === "Modern" ? 17 : 14;
    const perKm = vehicleType === "Modern" ? 2.40 : 2.00;
    raw = km <= 4 ? minFare : minFare + Math.ceil(km - 4) * perKm;
  }
  if (passengerType === "discounted") raw *= 0.80;
  return (Math.round(raw * 4) / 4).toFixed(2);
}

function legMode(route, selectedVehicle) {
  if (route.vehicleType === "Ceres") {
    return selectedVehicle.startsWith("Ceres") ? selectedVehicle : "Ceres_Aircon";
  }
  return selectedVehicle.startsWith("Ceres") ? "Traditional" : selectedVehicle;
}

function findRoute() {
  const fromQuery = document.getElementById("originSearch").value;
  const toQuery = document.getElementById("destSearch").value;
  const passenger = document.getElementById("passengerType").value;
  const vehicle = document.getElementById("vehicleType").value;
  const box = document.getElementById("routeResult");
  box.style.display = "block";

  const fromStop = resolveStopByQuery(fromQuery);
  const toStop = resolveStopByQuery(toQuery);

  if (!fromStop || !toStop) {
    box.innerHTML = `
      <strong>Location not in saved stops yet.</strong>
      <p style="margin:6px 0 0;">Pick a city, terminal, or landmark from the suggestions (e.g., <em>Silay City</em>, <em>Talisay</em>, <em>Kabankalan</em>, <em>Bacolod North Bus Terminal</em>, or <em>STI West Negros University</em>), or ask an admin to add new stops in the Admin Console.</p>
    `;
    return;
  }

  document.getElementById("originSearch").value = fromStop.name;
  document.getElementById("destSearch").value = toStop.name;

  const from = fromStop._id;
  const to = toStop._id;

  if (from === to) {
    box.innerHTML = "<strong>Your boarding spot and destination are the same.</strong>";
    return;
  }

  // BFS shortest-transfer path across Jeepney & Ceres routes (up to 3 legs)
  const queue = [[{ stopId: from, route: null }]];
  const visited = new Set([from]);

  while (queue.length > 0) {
    const path = queue.shift();
    const currentStopId = path[path.length - 1].stopId;

    if (currentStopId === to) {
      const legs = [];
      for (let i = 1; i < path.length; i++) {
        const prevStop = getStop(path[i - 1].stopId);
        const nextStop = getStop(path[i].stopId);
        const route = path[i].route;
        const km = calcKm(prevStop, nextStop);
        const fare = parseFloat(computeFare(km, legMode(route, vehicle), passenger));
        legs.push({ prevStop, nextStop, route, km, fare });
      }

      const totalKm = legs.reduce((sum, l) => sum + l.km, 0);
      const totalFare = legs.reduce((sum, l) => sum + l.fare, 0);
      const title = legs.length === 1 ? "Direct Route Found" : `${legs.length - 1}-Transfer Route Found`;

      box.innerHTML = `
        <strong>${title}</strong>
        ${legs.map((l, idx) => `
          <p style="margin:8px 0;">
            <strong>${idx + 1}.</strong> Ride <strong>${l.route.signboard}</strong> from <em>${l.prevStop.name}</em> to <em>${l.nextStop.name}</em> (${l.km.toFixed(1)} km · ₱${l.fare.toFixed(2)})
          </p>
        `).join("")}
        <strong>Total Est. Distance: ${totalKm.toFixed(1)} km | Est. Fare: ₱${totalFare.toFixed(2)}</strong>
      `;
      return;
    }

    if (path.length >= 4) continue;

    for (const r of routes) {
      if (!r.stops.includes(currentStopId)) continue;
      for (const nextStopId of r.stops) {
        if (nextStopId === currentStopId || visited.has(nextStopId)) continue;
        visited.add(nextStopId);
        queue.push([...path, { stopId: nextStopId, route: r }]);
      }
    }
  }

  box.innerHTML = "No route connection found between those stops in the current dataset.";
}