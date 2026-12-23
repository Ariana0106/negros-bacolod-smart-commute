require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Stop = require("./models/Stop");
const Route = require("./models/Route");
const Admin = require("./models/Admin");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  await Stop.deleteMany({});
  await Route.deleteMany({});
  await Admin.deleteMany({});

  const stops = await Stop.insertMany([
    // Bacolod City Stops & Terminals
    { name: "Homesite Stoplight (PHHC)", barangay: "Bacolod - Estefania", lat: 10.6725, lng: 122.9685, boardingNote: "Wait by the stoplight corner facing Burgos Market." },
    { name: "STI West Negros University", barangay: "Bacolod - Burgos", lat: 10.6708, lng: 122.9562, boardingNote: "Stand beside the main gate pedestrian lane along Burgos St." },
    { name: "Central Market (Downtown)", barangay: "Bacolod - Brgy. 12", lat: 10.6684, lng: 122.9478, boardingNote: "Board along Gonzaga or Araneta St. depending on your signboard." },
    { name: "SM City Bacolod", barangay: "Bacolod - Reclamation", lat: 10.6710, lng: 122.9442, boardingNote: "Proceed to the North/South Wing jeepney loading bay." },
    { name: "USLS - La Salle", barangay: "Bacolod - Villamonte", lat: 10.6798, lng: 122.9619, boardingNote: "Wait along La Salle Avenue near the main gate." },
    { name: "Bacolod North Bus Terminal (Ceres)", barangay: "Bacolod - Bata", lat: 10.7061, lng: 122.9602, boardingNote: "Board northbound Ceres Liner buses (Silay, Talisay, Victorias, Cadiz, Sagay, San Carlos) inside the terminal bays." },
    { name: "Bacolod South Bus Terminal (Ceres)", barangay: "Bacolod - Brgy. 35", lat: 10.6542, lng: 122.9445, boardingNote: "Board southbound Ceres Liner buses (Bago, La Carlota, Hinigaran, Kabankalan, Sipalay, Dumaguete) inside the terminal bays." },

    // North Negros Towns / Cities
    { name: "Talisay City Plaza / Highway", barangay: "Talisay City", lat: 10.7372, lng: 122.9669, boardingNote: "Wait along the National Highway bus stop or Talisay public plaza." },
    { name: "Silay City Plaza / Public Market", barangay: "Silay City", lat: 10.7997, lng: 122.9764, boardingNote: "Wait along Rizal St. (National Highway) near Silay Plaza or Ceres stop." },
    { name: "Victorias City Terminal", barangay: "Victorias City", lat: 10.9001, lng: 123.0715, boardingNote: "Board southbound or northbound Ceres buses at Victorias bus stop." },
    { name: "Cadiz City Bus Terminal", barangay: "Cadiz City", lat: 10.9467, lng: 123.2891, boardingNote: "Proceed to Cadiz Ceres Bus Terminal along the highway." },
    { name: "Sagay City Bus Terminal", barangay: "Sagay City", lat: 10.8965, lng: 123.4152, boardingNote: "Board Ceres buses at Sagay City Integrated Bus Terminal." },
    { name: "San Carlos City Ceres Terminal", barangay: "San Carlos City", lat: 10.4836, lng: 123.4194, boardingNote: "Board via Don Salvador Benedicto or Escalante route at San Carlos Terminal." },

    // South Negros & Oriental Towns / Cities
    { name: "Bago City Crossing / Plaza", barangay: "Bago City", lat: 10.5385, lng: 122.8384, boardingNote: "Wait along the National Highway crossing near Bago City Hall." },
    { name: "La Carlota City Terminal", barangay: "La Carlota City", lat: 10.4253, lng: 122.9211, boardingNote: "Board Ceres Liner buses at La Carlota bus terminal." },
    { name: "Hinigaran Public Terminal", barangay: "Hinigaran", lat: 10.2711, lng: 122.8489, boardingNote: "Wait at Hinigaran highway bus stop / terminal." },
    { name: "Kabankalan City Ceres Terminal", barangay: "Kabankalan City", lat: 9.9886, lng: 122.8152, boardingNote: "Board Ceres buses at Kabankalan Integrated Terminal." },
    { name: "Sipalay City Bus Terminal", barangay: "Sipalay City", lat: 9.7519, lng: 122.4042, boardingNote: "Board Ceres Liner buses at Sipalay Public Terminal." },
    { name: "Dumaguete City Ceres Terminal", barangay: "Dumaguete City", lat: 9.3014, lng: 123.3019, boardingNote: "Board long-haul Ceres Liner via Kabankalan/Mabinay at Dumaguete Terminal." }
  ]);

  const byName = Object.fromEntries(stops.map(s => [s.name, s._id]));

  await Route.insertMany([
    // Bacolod Jeepney Routes
    {
      signboard: "HOMESITE - CENTRAL MARKET",
      vehicleType: "Traditional",
      stops: [
        byName["Homesite Stoplight (PHHC)"],
        byName["STI West Negros University"],
        byName["Central Market (Downtown)"],
        byName["SM City Bacolod"]
      ]
    },
    {
      signboard: "MANDALAGAN - LIBERTAD",
      vehicleType: "Traditional",
      stops: [
        byName["USLS - La Salle"],
        byName["STI West Negros University"],
        byName["Central Market (Downtown)"],
        byName["Bacolod South Bus Terminal (Ceres)"]
      ]
    },
    {
      signboard: "BATA - LIBERTAD",
      vehicleType: "Traditional",
      stops: [
        byName["Bacolod North Bus Terminal (Ceres)"],
        byName["USLS - La Salle"],
        byName["Central Market (Downtown)"],
        byName["Bacolod South Bus Terminal (Ceres)"]
      ]
    },

    // Ceres Liner Provincial Routes
    {
      signboard: "CERES LINER: BACOLOD NORTH - SILAY / VICTORIAS / CADIZ / SAGAY / SAN CARLOS",
      vehicleType: "Ceres",
      stops: [
        byName["Bacolod North Bus Terminal (Ceres)"],
        byName["Talisay City Plaza / Highway"],
        byName["Silay City Plaza / Public Market"],
        byName["Victorias City Terminal"],
        byName["Cadiz City Bus Terminal"],
        byName["Sagay City Bus Terminal"],
        byName["San Carlos City Ceres Terminal"]
      ]
    },
    {
      signboard: "CERES LINER: BACOLOD SOUTH - BAGO / HINIGARAN / KABANKALAN / SIPALAY / DUMAGUETE",
      vehicleType: "Ceres",
      stops: [
        byName["Bacolod South Bus Terminal (Ceres)"],
        byName["Bago City Crossing / Plaza"],
        byName["La Carlota City Terminal"],
        byName["Hinigaran Public Terminal"],
        byName["Kabankalan City Ceres Terminal"],
        byName["Sipalay City Bus Terminal"],
        byName["Dumaguete City Ceres Terminal"]
      ]
    }
  ]);

  const passwordHash = await bcrypt.hash("ChangeMe123!", 10);
  await Admin.create({ username: "admin", passwordHash });

  console.log("Seeded Bacolod + Negros stops, Ceres routes, and admin account.");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});